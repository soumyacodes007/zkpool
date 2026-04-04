import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { toast } from "sonner";
import { useMidnight } from "@/contexts/MidnightContext";
import { useAppActions } from "@/store/useAppStore";

export const WithdrawModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void; }) => {
  const [amount, setAmount] = useState("");
  const [recipient, setRecipient] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const { isConnected, providers } = useMidnight();
  const { triggerRefetch } = useAppActions();

  const handleWithdraw = async () => {
    if (!isConnected || !providers) return toast.error("Midnight Context not initialized.");
    
    setIsLoading(true);
    const toastId = toast.loading("Executing Withdraw ZK Circuit...");
    
    try {
      // TODO: Replace with midnight-js contract.callTx(circuit.withdraw(...))
      await new Promise(resolve => setTimeout(resolve, 3500)); // Simulate ZK execution
      
      toast.success("Withdrawal successful! Unspent note decrypted and burned.", { id: toastId });
      triggerRefetch();
      onClose();
    } catch (e: any) {
      toast.error("Withdrawal Failed", { id: toastId, description: e.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Withdraw from Dark Pool</DialogTitle>
          <DialogDescription>
            Burn a private note using a local ZK proof to recover public funds.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="withdraw-amount">Amount Address</Label>
             <Input id="withdraw-amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} disabled={isLoading} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="recipient">Public Receiver (Mocked)</Label>
            <Input id="recipient" value={recipient} onChange={(e) => setRecipient(e.target.value)} disabled={isLoading} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button variant="neon" onClick={handleWithdraw} disabled={isLoading || !amount}>
            {isLoading ? "Generating Proof..." : "Execute Withdraw"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
