import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { toast } from "sonner";
import { useMidnight } from "@/contexts/MidnightContext";
import { useAppActions } from "@/store/useAppStore";

export const DepositModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void; }) => {
  const [amount, setAmount] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const { isConnected, providers } = useMidnight();
  const { triggerRefetch } = useAppActions();

  const handleConfirmAction = async () => {
    if (!isConnected || !providers) return toast.error("Midnight Context not initialized.");
    if (!amount || parseFloat(amount) <= 0) return toast.error("Enter a valid amount.");
    
    setIsLoading(true);
    const toastId = toast.loading("Preparing Midnight ZK Circuit (Deposit)...");
    
    try {
      // TODO: Replace with midnight-js contract.callTx(circuit.deposit(...))
      await new Promise(resolve => setTimeout(resolve, 3000)); // Simulate ZK execution
      
      toast.success("Deposit successful! Private note created via Midnight.", { id: toastId });
      triggerRefetch();
      onClose();
    } catch (e: any) {
      toast.error("Error executing deposit circuit", { id: toastId, description: e.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Deposit to Dark Pool</DialogTitle>
          <DialogDescription>
            This action creates a new shielded note via Midnight's local proof engine.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-2">
          <Label htmlFor="deposit-amount">Amount</Label>
          <Input id="deposit-amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} disabled={isLoading}/>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button variant="neon" onClick={handleConfirmAction} disabled={isLoading || !amount || parseFloat(amount) <= 0}>
            {isLoading ? "Generating Proof..." : "Execute Deposit"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};