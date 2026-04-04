import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useMidnight } from "@/contexts/MidnightContext";
import { useAppStore } from "@/store/useAppStore";

type ModalProps = {
    positionId: string | null;
    onClose: () => void;
    onSuccess: () => void;
    type: "add" | "remove";
};

export const ManageMarginModal = ({ positionId, onClose, onSuccess, type }: ModalProps) => {
    const [amount, setAmount] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    
    const { tradingMode } = useAppStore();
    const { isConnected } = useMidnight();

    const handleSubmit = async () => {
        if (!positionId) return toast.error("No position selected.");
        if (!isConnected) return toast.error("Midnight wallet not connected.");
        
        setIsLoading(true);
        const toastId = toast.loading("Preparing ZK transaction...");
        
        try {
            // Mock Midnight transaction
            await new Promise(r => setTimeout(r, 2000));
            toast.success(`Margin ${type}ed successfully!`, { id: toastId });
            onSuccess();
            onClose();
        } catch(e: any) {
            toast.error("Transaction Failed", { id: toastId, description: e.message });
        } finally {
            setIsLoading(false);
        }
    };

    const title = type === "add" ? "Add Margin" : "Remove Margin";
    const description = `Modify the margin on your open position (${positionId?.slice(0, 10)}...). Mode: ${tradingMode}`;

    return (
        <Dialog open={!!positionId} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md glass-panel border border-white/10">
                <DialogHeader>
                    <DialogTitle className="">{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-2">
                    <Label htmlFor="margin-amount">Amount (USDC)</Label>
                    <Input id="margin-amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" disabled={isLoading} className="bg-card/20 border-white/10" />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isLoading} className="border-white/10 hover:bg-white/5">Cancel</Button>
                    <Button variant="neon" onClick={handleSubmit} disabled={isLoading || !amount || parseFloat(amount) <= 0}>
                        {isLoading ? "Executing Circuit..." : `Confirm ${title}`}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
