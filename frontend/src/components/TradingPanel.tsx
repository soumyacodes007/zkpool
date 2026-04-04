import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { CollateralModal } from "./CollateralModal";
import { useMidnight } from "@/contexts/MidnightContext";
import { toast } from "sonner";
import { useAppStore } from "@/store/useAppStore";
import { RefreshCw } from "lucide-react";

const TradingPanel = () => {
    const [margin, setMargin] = useState<string>("100");
    const [leverage, setLeverage] = useState<number[]>([10]);
    const [tradeType, setTradeType] = useState<"long" | "short">("long");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState<"deposit" | "withdraw">("deposit");
    const [isExecuting, setIsExecuting] = useState(false);

    const { tradingMode } = useAppStore();
    const { isConnected } = useMidnight();

    const formattedWalletBalance = "$0.00";

    const handleOpenPosition = async () => {
        if (!isConnected) return toast.error("Midnight wallet not connected.");
        setIsExecuting(true);
        const toastId = toast.loading("Executing ZK Smart Contract Circuit...");
        
        try {
            // Mock transaction execution for the UI flow
            await new Promise(r => setTimeout(r, 4000));
            toast.success("Position successfully opened on Midnight Network!", { id: toastId });
        } catch(e: any) {
            toast.error("Execution failed", { id: toastId, description: e.message });
        } finally {
            setIsExecuting(false);
        }
    };

    return (
        <>
            <div className="space-y-6">
                <div className="glass-panel p-6 space-y-4">
                    <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold">{tradingMode} Account</h3>
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
                            <RefreshCw className="w-4 h-4" />
                        </Button>
                    </div>

                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Private Shielded Balance</span>
                            <span className="font-mono text-lg">{formattedWalletBalance}</span>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 pt-2">
                        <Button variant="outline" size="sm" onClick={() => { setModalType("deposit"); setIsModalOpen(true); }}>
                            Deposit
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => { setModalType("withdraw"); setIsModalOpen(true); }}>
                            Withdraw
                        </Button>
                    </div>
                </div>

                <div className="glass-panel p-6 space-y-6">
                    <h3 className="text-lg font-semibold ">Trade Execution ({tradingMode} Mode)</h3>
                    <Tabs value={tradeType} onValueChange={(value) => setTradeType(value as "long" | "short")}>
                        <TabsList className="grid w-full grid-cols-2 bg-card/20">
                            <TabsTrigger value="long" className="data-[state=active]:bg-success/20 data-[state=active]:text-success">Long</TabsTrigger>
                            <TabsTrigger value="short" className="data-[state=active]:bg-destructive/20 data-[state=active]:text-destructive">Short</TabsTrigger>
                        </TabsList>
                        <TabsContent value={tradeType} className="space-y-6 mt-6">
                            <div className="space-y-2">
                                <Label htmlFor="margin">Margin (USDC)</Label>
                                <Input id="margin" type="number" value={margin} onChange={(e) => setMargin(e.target.value)} />
                            </div>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <Label>Leverage</Label>
                                    <span className="text-lg font-mono text-primary">{leverage[0]}x</span>
                                </div>
                                <Slider value={leverage} onValueChange={setLeverage} max={38} min={1} step={1} />
                            </div>
                            <Button
                                onClick={handleOpenPosition}
                                disabled={isExecuting || !isConnected}
                                variant={tradeType === "long" ? "long" : "short"}
                                size="lg"
                                className="w-full"
                            >
                                {isExecuting ? "Executing ZK Circuit..." : `Open ${tradeType}`}
                            </Button>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
            <CollateralModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} type={modalType} onSuccess={() => {}} />
        </>
    );
};
export default TradingPanel;
