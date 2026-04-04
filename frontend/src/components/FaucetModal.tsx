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
    DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useMidnight } from "@/contexts/MidnightContext";

const FaucetModal = () => {
    const [amount, setAmount] = useState<string>("1000");
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const { isConnected, walletAddress } = useMidnight();

    const handleMint = async () => {
        if (!isConnected) return toast.error("Connect to Midnight first.");
        
        setIsLoading(true);
        const toastId = toast.loading("Requesting tNIGHT/tUSDC from Midnight Faucet...");
        
        try {
            // Faucet on Midnight is usually external or via a specific contract
            // For now we'll link to the official faucet and simulate a local mint
            await new Promise(r => setTimeout(r, 2000));
            toast.success("Faucet request submitted!", {
                id: toastId,
                description: `Visit the official Midnight Faucet to complete the request for your address: ${walletAddress?.slice(0, 10)}...`,
                action: {
                    label: "Open Faucet",
                    onClick: () => window.open("https://faucet.preprod.midnight.network/", "_blank")
                }
            });
            setIsOpen(false);
        } catch (e: any) {
            toast.error("Faucet request failed", { id: toastId, description: e.message });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild onClick={() => setIsOpen(true)}>
                <Button variant="neon" size="sm" className="fixed bottom-6 right-6 z-50 cursor-pointer">
                    Midnight Faucet
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-md glass-panel border-primary/30">
                <DialogHeader>
                    <DialogTitle>Midnight Faucet</DialogTitle>
                    <DialogDescription>
                        Request testnet tokens for trading on the Midnight Network.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="faucet-amount">Amount (tUSDC)</Label>
                        <Input
                            id="faucet-amount"
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="Enter amount"
                            className="bg-input/20 border-primary/30 font-mono"
                        />
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsOpen(false)} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button variant="neon" onClick={handleMint} disabled={isLoading || !amount || parseFloat(amount) <= 0}>
                        {isLoading ? "Requesting..." : "Request Tokens"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default FaucetModal;
