import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { toast } from "sonner";
import { useMidnight } from "@/contexts/MidnightContext";
import { useAppActions } from "@/store/useAppStore";

export const TopupModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { isConnected, providers } = useMidnight();
  const { triggerRefetch } = useAppActions();

  const handleTopup = async () => {
    if (!isConnected || !providers) return toast.error("Client not ready.");
    
    setIsLoading(true);
    const toastId = toast.loading("Executing Top Up...");
    
    try {
      // TODO: execution logic
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast.success("Top-up successful! New private note created.", { id: toastId });
      triggerRefetch();
      onClose();
    } catch (e: any) {
      toast.error("Top-up failed", { id: toastId, description: e.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Top Up Balance</DialogTitle>
          <DialogDescription>
            Moves funds directly into the Dark Pool as a new, unspent note for yourself.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-2">
          <Label htmlFor="topup-amount">Amount</Label>
          <Input id="topup-amount" type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" disabled={isLoading} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button variant="neon" onClick={handleTopup} disabled={isLoading || !amount}>
            {isLoading ? "Processing..." : "Confirm Top Up"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};