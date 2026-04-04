import { useState, useEffect, useCallback } from "react";
import { useMidnight } from "@/contexts/MidnightContext";
import { useAppStore } from "@/store/useAppStore";
import type { HistoricalPosition } from "@/lib/types";

export const HistoryTable = () => {
    const [history, setHistory] = useState<HistoricalPosition[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const { tradingMode, refetchSignal } = useAppStore();
    const { isConnected } = useMidnight();

    const fetchHistory = useCallback(async () => {
        if (!isConnected) {
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        // Stub for ZK History fetch
        setTimeout(() => {
            setHistory([]);
            setIsLoading(false);
        }, 1000);
    }, [isConnected, tradingMode]);

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory, refetchSignal]);

    return (
        <div className="p-6 space-y-4">
            <h3 className="text-lg font-semibold ">Trade History</h3>
            {isLoading ? (
                <div className="text-center py-12 text-muted-foreground">Loading history...</div>
            ) : history.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                    <p>No trade history</p>
                    <p className="text-sm">Your closed and liquidated positions will appear here once you trade on Midnight.</p>
                </div>
            ) : (
                <div className="text-center py-12 text-muted-foreground">
                    <p>Displaying {history.length} historical records.</p>
                </div>
            )}
        </div>
    );
};
