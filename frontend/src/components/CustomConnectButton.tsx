import { Button } from '@/components/ui/button';
import { Wallet } from 'lucide-react';
import { useMidnight } from '@/contexts/MidnightContext';

export const CustomConnectButton = () => {
  const { isConnected, walletAddress, connectWallet } = useMidnight();

  if (!isConnected) {
    return (
      <Button onClick={connectWallet} variant="neon" className="gap-2">
        <Wallet className="w-4 h-4" />
        Connect Midnight
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="glass-panel px-3 py-2 text-sm font-mono neon-border hover:bg-primary/10 transition-colors flex items-center gap-2">
        <div style={{ background: '#1c1c1c', borderRadius: 999, overflow: 'hidden', height: 18, width: 18 }} />
        Midnight Testnet
      </div>
      <div className="flex items-center gap-3 glass-panel px-4 py-2 neon-border hover:bg-primary/10 transition-colors">
        <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
        <span className="text-sm font-mono">{walletAddress?.slice(0, 10)}...</span>
      </div>
    </div>
  );
};