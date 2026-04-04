// Midnight Network Configuration for Nox Darkpool
export const midnightPreprod = {
  id: 0, // Placeholder for network ID if needed by UI
  name: 'Midnight Preprod',
  testnet: true,
  rpcUrls: {
    default: {
      http: ['http://127.0.0.1:9944'],
    },
  },
  blockExplorers: {
    default: {
      name: 'Midnight Explorer',
      url: 'https://explorer.preprod.midnight.network',
    },
  },
};