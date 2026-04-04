import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { toast } from "sonner";
import { useAppStore } from "@/store/useAppStore";
import { useMidnight } from "@/contexts/MidnightContext";

type ModalProps = {
    isOpen: boolean;
    onClose: () => void;
    type: "deposit" | "withdraw";
    onSuccess: () => void;
};

type DepositSource = "wallet" | "darkPool";

export const CollateralModal = ({
    isOpen,
    onClose,
    type,
    onSuccess,
}: ModalProps) => {
    const [amount, setAmount] = useState("");
    const [source, setSource] = useState<DepositSource>("wallet");
    const [isLoading, setIsLoading] = useState(false);

    const { tradingMode } = useAppStore();
    const { isConnected, providers } = useMidnight();

    const handleConfirm = async () => {
        if (!isConnected || !providers) return toast.error("Midnight Context missing.");
        
        setIsLoading(true);
        const toastId = toast.loading(`Executing ZK ${type}...`);
        
        try {
            // Mock transaction execution
            await new Promise(r => setTimeout(r, 3000));
            toast.success(`${type === "deposit" ? "Deposit" : "Withdrawal"} successful!`, { id: toastId });
            onSuccess();
            onClose();
        } catch (error: any) {
            toast.error("Operation Failed", { id: toastId, description: error.message });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md glass-panel">
                <DialogHeader>
                    <DialogTitle>
                        {type === "deposit" ? "Deposit" : "Withdraw"} Collateral
                    </DialogTitle>
                    <DialogDescription>
                        Mode: {tradingMode}
                    </DialogDescription>
                </DialogHeader>

                {type === "deposit" && (
                    <div className="py-2">
                        <Label>Source</Label>
                        <ToggleGroup
                            type="single"
                            value={source}
                            onValueChange={(value: DepositSource) =>
                                value && setSource(value)
                            }
                            className="grid grid-cols-2 mt-2"
                        >
                            <ToggleGroupItem value="wallet">
                                From Wallet
                            </ToggleGroupItem>
                            <ToggleGroupItem value="darkPool">
                                From Private Balance
                            </ToggleGroupItem>
                        </ToggleGroup>
                    </div>
                )}

                <div className="space-y-2">
                    <Label htmlFor="collateral-amount">Amount (USDC)</Label>
                    <Input
                        id="collateral-amount"
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        disabled={isLoading}
                    />
                </div>

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={onClose}
                        disabled={isLoading}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="neon"
                        onClick={handleConfirm}
                        disabled={isLoading || !amount || parseFloat(amount) <= 0}
                    >
                        {isLoading ? "Executing Circuit..." : `Confirm ${type.charAt(0).toUpperCase() + type.slice(1)}`}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
