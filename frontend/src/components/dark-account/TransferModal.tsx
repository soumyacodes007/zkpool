import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { toast } from "sonner";
import { useMidnight } from "@/contexts/MidnightContext";
import { useAppActions } from "@/store/useAppStore";

export const TransferModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const [amount, setAmount] = useState('');
  const [receiverHash, setReceiverHash] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { isConnected, providers } = useMidnight();
  const { triggerRefetch } = useAppActions();

  const handleTransfer = async () => {
    if (!isConnected || !providers) return toast.error("Midnight context missing.");
    
    setIsLoading(true);
    const toastId = toast.loading("Executing Transfer ZK Circuit...");
    
    try {
      // TODO: Call transfer circuit
      await new Promise(resolve => setTimeout(resolve, 3000)); 
      toast.success("Private transfer successful!", { id: toastId });
      triggerRefetch();
      onClose();
    } catch (error: any) {
      toast.error("Transfer Failed", { id: toastId, description: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Transfer Privately</DialogTitle>
          <DialogDescription>Send funds from your private balance to another user's public key internally.</DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="transfer-amount">Amount</Label>
            <Input id="transfer-amount" type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" disabled={isLoading} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="receiver-hash">Recipient's Public Key</Label>
            <Input id="receiver-hash" value={receiverHash} onChange={e => setReceiverHash(e.target.value)} placeholder="..." disabled={isLoading} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button variant="neon" onClick={handleTransfer} disabled={isLoading || !amount || !receiverHash}>
            {isLoading ? "Generating Proof..." : "Generate Proof & Transfer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};