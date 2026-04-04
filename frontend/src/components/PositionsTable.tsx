import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useMidnight } from "@/contexts/MidnightContext";
import { useAppStore } from "@/store/useAppStore";
import { RefreshCw } from "lucide-react";

export const PositionsTable = () => {
    const [isLoading, setIsLoading] = useState(false);
    const { tradingMode } = useAppStore();
    const { isConnected } = useMidnight();

    const fetchPositionIds = async () => {
        if (!isConnected) return;
        setIsLoading(true);
        // Simulate fetch
        setTimeout(() => setIsLoading(false), 1000);
    };

    return (
        <div className="glass-panel p-6 space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold ">Open Positions ({tradingMode} Mode)</h3>
                <Button variant="ghost" size="icon" onClick={fetchPositionIds} disabled={isLoading} className="text-muted-foreground hover:text-primary">
                    <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
                </Button>
            </div>
            {isLoading ? (
                <div className="text-center py-12">Loading positions from Private State...</div>
            ) : (
                <div className="text-center py-12 text-muted-foreground">
                    <p>No open positions found in the Midnight Network ledger.</p>
                </div>
            )}
        </div>
    );
};
export default PositionsTable;
