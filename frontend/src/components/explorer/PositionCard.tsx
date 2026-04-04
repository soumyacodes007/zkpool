import { motion } from 'framer-motion';
import { Copy, Check, Shield } from 'lucide-react';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import type { Position } from '@/lib/types';

export const PositionCard = ({ data }: { data: Position }) => {
  const [isCopied, copyToClipboard] = useCopyToClipboard();
  
  // Extract data based on status
  const pos = data.data;
  const isLong = pos.is_long;
  
  // Simplified formatting for Midnight integration
  const formatCurrency = (value: string | number) => `$${Number(value).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
  
  const pnl = 0; // Mock PnL

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4 }}
      className="glass-panel group overflow-hidden border border-white/5 hover:border-primary/20 transition-all duration-300"
    >
      {/* Header */}
      <div className="p-4 border-b border-white/5 bg-white/5 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full animate-pulse ${isLong ? 'bg-success shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-destructive shadow-[0_0_8px_rgba(239,68,68,0.6)]'}`} />
          <span className="font-mono font-bold text-sm tracking-wider uppercase">
             BTC-PERP {isLong ? 'LONG' : 'SHORT'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Shield className="w-3 h-3 text-primary" />
          <span className="text-[10px] uppercase font-bold text-primary tracking-widest">PRIVATE</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase text-muted-foreground font-bold tracking-widest">Size</span>
            <p className="font-mono text-lg font-bold">{formatCurrency(pos.size)}</p>
          </div>
          <div className="space-y-1 text-right">
            <span className="text-[10px] uppercase text-muted-foreground font-bold tracking-widest">Margin</span>
            <p className="font-mono text-lg font-bold">{formatCurrency(pos.margin)}</p>
          </div>
        </div>

        <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

        <div className="grid grid-cols-2 gap-4 pt-1">
          <div className="space-y-1">
            <span className="text-[10px] uppercase text-muted-foreground font-bold tracking-widest">Entry Price</span>
            <p className="font-mono text-sm opacity-80">{formatCurrency(pos.entry_price)}</p>
          </div>
          <div className="space-y-1 text-right">
            <span className="text-[10px] uppercase text-muted-foreground font-bold tracking-widest">Status</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold tracking-wider uppercase ${
              data.status === 'Open' ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'
            }`}>
              {data.status}
            </span>
          </div>
        </div>

        {/* PnL Indicator (Midnight Simulation) */}
        <div className={`mt-4 p-3 rounded-xl border ${pnl >= 0 ? 'bg-success/5 border-success/10' : 'bg-destructive/5 border-destructive/10'}`}>
          <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest mb-1">
            <span className="text-muted-foreground">Est. PnL</span>
            <span className={pnl >= 0 ? 'text-success' : 'text-destructive'}>
              {pnl >= 0 ? '+' : ''}0.00%
            </span>
          </div>
          <div className="flex justify-between items-baseline">
            <span className={`font-mono text-xl font-bold ${pnl >= 0 ? 'text-success' : 'text-destructive'}`}>
              {pnl >= 0 ? '+' : ''}{formatCurrency(0)}
            </span>
            <span className="text-[10px] text-muted-foreground font-mono">SIMULATION</span>
          </div>
        </div>
      </div>

      {/* Footer / ID */}
      <div className="px-4 py-3 bg-black/20 flex justify-between items-center group-hover:bg-primary/5 transition-colors">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-muted-foreground opacity-50">
            ID: {pos.position_id.slice(0, 16)}...
          </span>
          <button 
            onClick={() => copyToClipboard(pos.position_id)}
            className="text-muted-foreground hover:text-white transition-colors"
          >
            {isCopied ? <Check className="w-3 h-3 text-success" /> : <Copy className="w-3 h-3" />}
          </button>
        </div>
        <div className="flex items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
           <div className="w-1.5 h-1.5 rounded-full bg-primary" />
           <span className="text-[9px] font-bold tracking-tighter uppercase">ZK VERIFIED</span>
        </div>
      </div>
    </motion.div>
  );
};