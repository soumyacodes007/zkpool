import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { useMidnight } from "@/contexts/MidnightContext";
import { useAppActions } from "@/store/useAppStore";
import type { ApiNote } from "@/lib/types";

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  note: ApiNote;
  onSuccess?: () => void;
};

export const ClaimModal = ({ isOpen, onClose, note, onSuccess }: ModalProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const { isConnected } = useMidnight();
  const { triggerRefetch } = useAppActions();

  const handleClaim = async () => {
    if (!isConnected) return toast.error("Client not ready.");
    if (!note) return toast.error("No note selected.");

    setIsLoading(true);
    const toastId = toast.loading("Executing Claim ZK Circuit...");
    
    try {
      // Mock Midnight contract execution
      await new Promise(resolve => setTimeout(resolve, 3500)); 
      
      toast.success("Note successfully claimed and merged!", { id: toastId });
      triggerRefetch();
      if (onSuccess) onSuccess();
      onClose();
    } catch (error: any) {
      toast.error("Claim Failed", { id: toastId, description: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const noteValue = note ? (parseFloat(note.value) / 1e18).toFixed(4) : "0";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Claim Unspent Note</DialogTitle>
          <DialogDescription>
            This will merge the value of this note into your main private balance using ZK.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-2">
          <div className="flex justify-between items-center p-4 bg-card/20 rounded-lg">
              <span className="text-muted-foreground">Note Value:</span>
              <span className="font-mono text-lg text-primary">{noteValue}</span>
          </div>
          <p className="text-xs text-muted-foreground text-center pt-2">A local SNARK will be generated to privately execute this claim.</p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button variant="neon" onClick={handleClaim} disabled={isLoading}>
            {isLoading ? "Generating Proof..." : "Generate Proof & Claim"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};