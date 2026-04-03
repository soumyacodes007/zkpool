# Nox → Midnight: Full Implementation Plan

**Project Codename: Nox on Midnight**
**Target Chain:** Midnight Network (Testnet / DevNet)
**Goal:** Migrate the `nox` perpetuals dark pool to Midnight, adding a privacy-native **Copy Trading** layer and a **Private Referral Rebate** system.

---

## Environment Setup (Confirmed Working)

- **OS:** Windows 11 + WSL2 (Ubuntu)
- **WSL Version:** 2.6.3.0 / Kernel 6.6.87.2
- **Compiler:** `compactc 0.30.0` — installed via alias in `~/.bashrc`
- **Wallet & Deploy Tool:** `nightforge` (NOT Lace — broken as of April 2026)
- **Proof Server:** Docker (local) — remote preprod is unreliable
- **Node:** v24.14.1 via `nvm` (WSL-native, not Windows node)
- **Project location:** `~/projects/zk-darkpool` (Linux home, not `/mnt/c/`)

```bash
# compactc alias in ~/.bashrc
alias compactc='~/.compact/versions/0.30.0/x86_64-unknown-linux-musl/compactc.bin'
```

---

## Architecture: Old vs New

### Old `nox` Stack
```
┌─────────────────────────────────────────────────────────────┐
│  FRONTEND (React + Ethers.js + Wagmi)                       │
└───────────────────────┬─────────────────────────────────────┘
                        │
┌───────────────────────▼─────────────────────────────────────┐
│  SMART CONTRACTS (Solidity on EVM)                          │
│  - TokenPool.sol (Poseidon commitments, Noir verifier)      │
│  - PrivacyProxy.sol (ECDSA-based position proxy)            │
│  - ClearingHouseV2.sol (Perpetuals engine)                  │
└───────────────────────┬─────────────────────────────────────┘
                        │
┌──────────┬────────────▼──────────────┐
│  CIRCUITS │  BACKEND                 │
│  (Noir)   │  - Axum Indexer (Rust)   │
│           │  - Oracle Bot (Pyth→EVM) │
└──────────┴───────────────────────────┘
```

### New `nox` Midnight Stack
```
┌──────────────────────────────────────────────────────────────────────┐
│  FRONTEND (React + midnight-js)                                      │
│  - /trade       → TradingPanel (migrated)                            │
│  - /copy        → GhostLeaderboard + SubscriptionVault               │
│  - /explorer    → ExplorerPage (uses GraphQL Indexer)                │
└─────────────────────────────┬────────────────────────────────────────┘
          midnight-js SDK      │
          (PrivateStateProvider, ProofProvider, WalletProvider)
                               │
┌──────────────────────────────────────────────────────────────────────┐
│  COMPACT CONTRACTS (compactc 0.30.0)                                 │
│                                                                       │
│  ┌──────────────────┐  ┌────────────────┐  ┌─────────────────────┐  │
│  │ dark_pool.compact│  │ perp.compact   │  │ copy_trade.compact  │  │
│  │ - deposit()      │  │ - openPosition │  │ - subscribe()       │  │
│  │ - withdraw()     │  │ - closePosition│  │ - publishAction()   │  │
│  │ - transfer()     │  │ - liquidate()  │  │ - proveROI()        │  │
│  └──────────────────┘  └────────────────┘  └─────────────────────┘  │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐    │
│  │  referral.compact                                            │    │
│  │  - registerReferrer() / claimRebate()                        │    │
│  └──────────────────────────────────────────────────────────────┘    │
└──────────────────────┬───────────────────────────────────────────────┘
                       │
        ┌──────────────▼──────────┐
        │  MIDNIGHT NODE +        │
        │  OFFICIAL INDEXER       │
        │  - GraphQL API (v3)     │
        │  - Replaces Axum indexer│
        └─────────────────────────┘
                       │
        ┌──────────────▼──────────┐
        │  PROOF SERVER (Docker)  │
        │  - Runs locally only    │
        │  - Handles ZK generation│
        │  - Replaces Noir prover │
        └─────────────────────────┘
```

> **What gets deleted:** `backend/indexer/` (Axum + Sled), `backend/oracle/` (Pyth bot),
> all `.sol` files, all `.nr` (Noir) files. Replaced by Compact contracts + official Midnight Indexer.

> **No Lighthouse / IPFS.** Private state lives in `levelPrivateStateProvider` (local device).
> Encrypted trade signals are published directly on-chain as encrypted bytes.

---

## Private State Strategy

No external storage (no Lighthouse, no IPFS). Everything uses Midnight's native approach:

| Data | Storage |
|---|---|
| User private notes / balances | `levelPrivateStateProvider` (local device) |
| Encrypted trade signals | On-chain as `Bytes<256>` payload |
| Subscription keys | `levelPrivateStateProvider` (local device) |
| Referral secrets | `levelPrivateStateProvider` (local device) |

**Recovery:** If a user loses their device, they restore from their wallet seed phrase.
The `levelPrivateStateProvider` rebuilds private state from on-chain history.

---

## Phase 1: Compact Smart Contract Layer

Build order (MVP priority):

```
1. dark_pool.compact     ← Foundation, everything depends on this
2. copy_trade.compact    ← Core differentiator
3. referral.compact      ← Simple, add-on
4. perp.compact          ← Hardest, build last
```

---

### 1.1 — `dark_pool.compact`

Replaces: `TokenPool.sol` + all Noir circuits.

```compact
pragma language_version >= 0.14.0;

export ledger root: Bytes<32>;
export ledger totalCollateral: Uint<64>;
export ledger nullifiers: Set<Bytes<32>>;

struct Note {
  amount: Uint<64>;
  secret: Bytes<32>;
  nullifier: Bytes<32>;
}

// ZK circuit — auto-generated by compactc
// On-chain: sees only the commitment hash, never the amount or secret
export circuit deposit(amount: Uint<64>, secret: Bytes<32>): [] {
  // note constructed in private state
  ledger.totalCollateral = ledger.totalCollateral + amount;
}

// Replaces withdraw circuit (Noir) + withdraw() (Solidity)
export circuit withdraw(noteIndex: Uint<32>): [] {
  // Proves note is unspent using nullifier set
  // Removes note from private state
  // Updates totalCollateral
}
```

---

### 1.2 — `copy_trade.compact`

**New feature. No equivalent in old stack.**

#### Feature A: Ghost Leaderboard (ZK ROI Proof)

```compact
pragma language_version >= 0.14.0;

struct TraderStats {
  winRate: Uint<32>;
  subscriberCount: Uint<32>;
  subscriptionFee: Uint<64>;
}

export ledger leaderboard: Map<Bytes<32>, TraderStats>;

// Published trade actions stored directly on-chain (no IPFS)
struct EncryptedAction {
  leader: Bytes<32>;
  encryptedPayload: Bytes<256>;  // Encrypted with subscriber key
  timestamp: Uint<64>;
}

export ledger publishedActions: Vector<EncryptedAction>;

// Lead Trader registers — ZK proves their PnL > 0 without revealing balance
export circuit registerAsLeader(subscriptionFee: Uint<64>): [] {
  // Private PnL check runs locally
  // Blockchain only sees the proof, never actual PnL
  ledger.leaderboard.insert(own_public_key, {
    winRate: 0,
    subscriberCount: 0,
    subscriptionFee: subscriptionFee
  });
}
```

#### Feature B: Encrypted Action Streams

```compact
// Follower pays fee and stores subscription key in LOCAL private state
// (levelPrivateStateProvider — no Lighthouse, no IPFS)
export circuit subscribe(
  leaderPubKey: Bytes<32>,
  subscriptionKey: Bytes<32>   // Private witness — never hits chain
): [] {
  const fee = ledger.leaderboard[leaderPubKey].subscriptionFee;
  // Deduct fee from private note balance
  // Store subscriptionKey in own private state (local device only)
  ledger.leaderboard[leaderPubKey].subscriberCount += 1;
}

// Lead Trader publishes encrypted signal directly on-chain
// No CID, no IPFS — payload is the encrypted bytes directly
export circuit publishTradeAction(encryptedPayload: Bytes<256>): [] {
  ledger.publishedActions.push({
    leader: own_public_key,
    encryptedPayload: encryptedPayload,
    timestamp: ledger.blockTimestamp
  });
}
```

> **How the subscriber reads the trade:**
> Frontend polls the Midnight Indexer GraphQL for new `publishedActions`.
> Fetches the on-chain encrypted payload, decrypts it using the local
> `subscriptionKey` from `levelPrivateStateProvider`, parses the trade action.

---

### 1.3 — `referral.compact`

New feature. Referrer identity is never revealed on-chain.

```compact
pragma language_version >= 0.14.0;

export ledger referrals: Map<Bytes<32>, Bytes<32>>;
export ledger totalFeesCollected: Uint<64>;

// Rebate balance stored locally in private state — no public trace
// Referrer sees their income; nobody else does

export circuit claimReferral(
  referrerCommitment: Bytes<32>,
  traderSecret: Bytes<32>        // Private — proves the relationship
): [] {
  // Circuit checks commitment locally
  // On-chain only sees the commitment hash
  ledger.referrals.insert(own_public_key, referrerCommitment);
}

// Referrer claims rebate into their PRIVATE balance
// 5% of referred trader fees auto-attributed silently
export circuit claimRebate(): [] {
  // Reads accumulatedRebate from private state
  // Resets it to 0
  // Adds to private note balance — no public trace
}
```

---

### 1.4 — `perp.compact`

Replaces: `ClearingHouseV2.sol`. **Build last — most complex.**

Key circuits:
- `openPosition(market, size, leverage, oracleWitness)`
- `closePosition(positionId, oracleWitness)`
- `liquidate(targetAddress, oracleWitness)`

> **Oracle approach:** No oracle bot. Price fetched JIT by the frontend
> from Pyth and passed as a signed `witness` into the circuit.
> The circuit verifies the Pyth signature locally before accepting the price.

---

## Phase 2: Infrastructure

### 2.1 — Wallet & Deployment (nightforge)

Lace wallet is broken. Use nightforge for all dev work.

```bash
# Create wallet
npx nightforge wallet

# Init project
npx nightforge init

# Compile
compactc contracts/dark_pool.compact

# Deploy
npx nightforge deploy contracts/dark_pool.compact
```

### 2.2 — Proof Server (Docker, Local Only)

Remote preprod proof server is unreliable. Always run locally.

```bash
# From your project root
npm run standalone       # spins up local node + proof server via Docker

# Or start proof server only
npm run preprod-ps
```

### 2.3 — Midnight Official Indexer

Replaces the Axum + Sled backend entirely.

```graphql
# Watch for new trade signals from a subscribed leader
subscription WatchLeaderActions($leaderPubKey: String!) {
  contractActions(where: {
    contractAddress: { eq: $COPY_TRADE_CONTRACT },
    argument: { contains: $leaderPubKey }
  }) {
    txHash
    timestamp
    argument  # Contains the encrypted payload bytes
  }
}

# Leaderboard query
query GetLeaderboard {
  contractState(address: $COPY_TRADE_CONTRACT) {
    leaderboard {
      publicKey
      winRate
      subscriberCount
      subscriptionFee
    }
  }
}
```

### 2.4 — JIT Oracle (Replaces `backend/oracle/`)

No oracle bot. Frontend fetches price at trade time and passes as witness.

```typescript
// frontend/src/services/oracle.ts
import { PriceServiceConnection } from "@pythnetwork/price-service-client";

export async function getSignedPriceUpdate(assetId: string) {
  const connection = new PriceServiceConnection("https://hermes.pyth.network");
  const priceUpdate = await connection.getLatestVaas([assetId]);
  return priceUpdate[0]; // Passed as witness to the Compact circuit
}
```

---

## Phase 3: Frontend Migration

Existing React frontend is ~90% reusable. Design system, components, and pages are preserved.

### 3.1 — Replace Wagmi/Ethers with `midnight-js`

| Remove | Add |
|---|---|
| `WagmiProvider`, `RainbowKitProvider` | `MidnightProvider` (midnight-js) |
| `useAccount()` from wagmi | `useMidnightWallet()` |
| `useSignMessage()` from wagmi | `useMidnightSign()` |
| `initializeUserClient()` action | `levelPrivateStateProvider` (auto-manages private state) |
| `ethers.Provider` | `indexerPublicDataProvider(graphqlUrl)` |

```typescript
// main.tsx
const providers = {
  privateStateProvider: levelPrivateStateProvider({
    accountId: walletAddress,
    passwordProvider: async () => await wallet.getSecurePassword(),
  }),
  publicDataProvider: indexerPublicDataProvider(
    "https://indexer.testnet.midnight.network/graphql",
    "wss://indexer.testnet.midnight.network/graphql"
  ),
  proofProvider: httpClientProofProvider("http://localhost:6300"), // Docker local
  walletProvider: nightforgeWalletProvider(), // nightforge, NOT Lace
};
```

### 3.2 — Component Changes

| Component | Change |
|---|---|
| `Header.tsx` | Add "Copy Trading" nav. Replace `CustomConnectButton` with nightforge wallet button. |
| `TradingPanel.tsx` | Replace `useContractWrite` (ethers) with `contract.callTx(circuit.openPosition(...))`. UI stays identical. |
| `DarkAccountPanel.tsx` | Replace custom ECDSA secret flow with `levelPrivateStateProvider`. Panel stays the same. |
| `ExplorerPage.tsx` | Replace Axum API calls with GraphQL queries to Midnight Indexer. |
| `ProofGenerationLoader.tsx` | No changes needed — triggers on Compact circuit execution automatically. |

### 3.3 — New Pages & Components

#### `pages/CopyTradingPage.tsx`
- **Left (7/10):** `GhostLeaderboard` + `LiveTradeFeed`
- **Right (3/10):** `SubscriptionPanel`

#### `components/GhostLeaderboard.tsx`
```
┌─────────────────────────────────────────────────────┐
│  👻 GHOST LEADERBOARD            [Verified ZK Stats]│
├────────┬─────────┬──────────┬──────────┬────────────┤
│ Trader │  ROI    │ Win Rate │ Followers│ Action     │
├────────┼─────────┼──────────┼──────────┼────────────┤
│ 0x1a2..│ ⬆ 142% │   73%    │   1,204  │ [Subscribe]│
│ 0x3b4..│ ⬆  89% │   81%    │     443  │ [Subscribe]│
│ 0x9c0..│ ⬆  61% │   65%    │     127  │ [Subscribe]│
└────────┴─────────┴──────────┴──────────┴────────────┘
  Stats are ZK-verified. Trader identities intentionally hidden.
```

#### `components/LiveTradeFeed.tsx`
```
┌─────────────────────────────────────────────────────┐
│  🔴 LIVE FEED — Subscribed to 2 Leaders             │
├─────────────────────────────────────────────────────┤
│  [02:43:11] 🔒 Decrypting signal from 0x1a2...      │
│  [02:43:12] ✅ BTC-PERP LONG | 10x | $500 Margin   │
│              [Copy This Trade] [Ignore]              │
├─────────────────────────────────────────────────────┤
│  [02:41:09] ✅ ETH-PERP SHORT | 5x | $200 Margin   │
│              [Copied] ✓                              │
└─────────────────────────────────────────────────────┘
```
Decryption uses the local `subscriptionKey` from `levelPrivateStateProvider`.
No network call needed — key is already on device.

#### `components/ReferralPanel.tsx`
Added as a tab in existing `TabsSection.tsx`:
- "Your Referral Link" (commitment-based URL, no identity leak)
- "Referred Volume" (ZK-private — only shows the user their own stats)
- "Claimable Rebate" → calls `claimRebate()` circuit

---

## Phase 4: Execution Timeline

| Phase | Task | Est. Time |
|---|---|---|
| **Week 1** | Write + compile `dark_pool.compact`. Docker proof server running. Deploy via nightforge. | 3-5 days |
| **Week 2** | Write `copy_trade.compact` (subscribe + publishAction + proveROI). On-chain encrypted payloads. | 3-4 days |
| **Week 3** | Write `referral.compact`. Private rebate flow. | 2-3 days |
| **Week 4** | Frontend migration: Replace Wagmi/Ethers with `midnight-js`. Wire up nightforge wallet. | 3-4 days |
| **Week 5** | Build new pages: `CopyTradingPage`, `GhostLeaderboard`, `LiveTradeFeed`, `ReferralPanel`. | 4-5 days |
| **Week 6** | Write `perp.compact`. JIT oracle witness integration. | 4-5 days |
| **Week 7** | End-to-end testing on local Docker stack. | 3-5 days |

---

## Open Questions

> **Copy Action: Automatic vs. Manual?**
> When a follower detects a new trade signal:
> - **Option A:** Auto-sign + submit (requires pre-authorized spending limit)
> - **Option B:** Show "Copy This Trade" button (~10-15s latency, safer)
>
> Recommendation: **Option B first**, upgradeable to A via "Auto-Copy" toggle.

> **perp.compact Liquidation:**
> Liquidations need a reliable price feed at the exact liquidation moment.
> The JIT oracle approach works for user-initiated trades but liquidation
> bots need a different trigger. Consider a keeper bot that passes
> the signed Pyth price as a witness when calling `liquidate()`.