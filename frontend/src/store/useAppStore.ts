import { create } from 'zustand';

export type TradingMode = 'Public' | 'Private';

interface AppState {
  tradingMode: TradingMode;
  isLoadingClient: boolean;
  refetchSignal: number;
  actions: {
    setTradingMode: (mode: TradingMode) => void;
    initializeUserClient: (walletAddress: string) => Promise<void>;
    disconnectUserClient: () => void;
    triggerRefetch: () => void;
  };
}

export const useAppStore = create<AppState>((set, get) => ({
  tradingMode: 'Public',
  isLoadingClient: false,
  refetchSignal: 0,
  actions: {
    setTradingMode: (mode) => {
      console.log(`Switching trading mode to: ${mode}`);
      set({ tradingMode: mode });
    },
    initializeUserClient: async (walletAddress) => {
        if (!walletAddress) return;
        
        set({ isLoadingClient: true });
        console.log("Initializing Midnight Private View...");

        try {
            // Private state is managed by levelPrivateStateProvider in MidnightContext
            // We just flip the UI mode representing private access points
            set({ tradingMode: 'Private', isLoadingClient: false });
            console.log("Middleware user client initialized successfully.");
        } catch (error) {
            console.error("Failed to initialize Middleware client:", error);
            set({ isLoadingClient: false, tradingMode: 'Public' });
        }
    },
    disconnectUserClient: () => {
        console.log("Disconnecting client and switching to Public mode.");
        set({ tradingMode: 'Public' });
    },
    triggerRefetch: () => {
      console.log("Global refetch signal triggered.");
      set({ refetchSignal: get().refetchSignal + 1 });
    }
  },
}));

export const useAppActions = () => useAppStore((state) => state.actions);