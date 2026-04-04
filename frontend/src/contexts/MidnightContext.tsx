import { type ReactNode, createContext, useContext, useState, useEffect } from 'react';
import { levelPrivateStateProvider } from '@midnight-ntwrk/midnight-js-level-private-state-provider';
import { indexerPublicDataProvider } from '@midnight-ntwrk/midnight-js-indexer-public-data-provider';
import { httpClientProofProvider } from '@midnight-ntwrk/midnight-js-http-client-proof-provider';

// Define the context state
interface MidnightContextType {
  isConnected: boolean;
  walletAddress: string | null;
  connectWallet: () => Promise<void>;
  providers: any | null;
}

const MidnightContext = createContext<MidnightContextType | undefined>(undefined);

export const MidnightProvider = ({ children }: { children: ReactNode }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [providers, setProviders] = useState<any | null>(null);

  const connectWallet = async () => {
    try {
      // Configuration for Local Dev Network as instructed
      const INDEXER_URL = 'http://127.0.0.1:8088/api/v3/graphql';
      const INDEXER_WS_URL = 'ws://127.0.0.1:8088/api/v3/graphql/ws';
      const PROOF_SERVER_URL = 'http://127.0.0.1:6300';
      
      console.log('Connecting to Midnight Network Providers...');
      
      const publicDataProvider = indexerPublicDataProvider(INDEXER_URL, INDEXER_WS_URL);
      const proofProvider = httpClientProofProvider(PROOF_SERVER_URL, {
        getZKConfig: async (key: string) => {
          console.log('Mock ZK Config Provider for:', key);
          return { wasm: new Uint8Array(), zkey: new Uint8Array() } as any;
        }
      } as any);
      
      // Temporary wallet configuration until Lace connection is fully built out
      // Hardcoded stub for local wallet address to allow private state provider initialization
      const mockWalletAddress = '0x123localdev';
      
      const privateStateProvider = levelPrivateStateProvider({
        privateStoragePasswordProvider: async () => 'nox-local-dev-secret',
        accountId: mockWalletAddress
      });

      setProviders({
        publicDataProvider,
        proofProvider,
        privateStateProvider,
      });
      
      setWalletAddress(mockWalletAddress);
      setIsConnected(true);
      console.log('Midnight Web3 Context Initialized Successfully.');

    } catch (error) {
      console.error('Failed to initialize Midnight context', error);
      setIsConnected(false);
    }
  };

  useEffect(() => {
    // Attempt auto-connect on load
    connectWallet();
  }, []);

  return (
    <MidnightContext.Provider value={{ isConnected, walletAddress, connectWallet, providers }}>
      {children}
    </MidnightContext.Provider>
  );
};

export const useMidnight = () => {
  const context = useContext(MidnightContext);
  if (!context) {
    throw new Error('useMidnight must be used within a MidnightProvider');
  }
  return context;
};
