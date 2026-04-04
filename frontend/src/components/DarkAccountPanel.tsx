import { useState, useEffect } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMidnight } from "@/contexts/MidnightContext";
import { useAppStore } from "@/store/useAppStore";
import {
    RefreshCw,
    ArrowDownLeft,
    Send,
    PlusCircle,
} from "lucide-react";
import type { ApiNote } from "@/lib/types";
import { ClaimModal } from "./dark-account/ClaimModel";
import { toast } from "sonner";

export const DarkAccountPanel = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [noteToClaim, setNoteToClaim] = useState<ApiNote | null>(null);

    const { refetchSignal } = useAppStore();
    const { isConnected } = useMidnight();

    const [unspentNotes, setUnspentNotes] = useState<ApiNote[]>([]);

    const fetchData = async () => {
        if (!isConnected) return;
        try {
            // Simulated Midnight note fetch
            setUnspentNotes([]);
        } catch (e) {
            console.error("Failed to fetch Midnight notes", e);
        }
    };

    useEffect(() => {
        if (isOpen && isConnected) {
            fetchData();
        }
    }, [isOpen, isConnected, refetchSignal]);

    return (
        <>
            <Card className="glass-panel border-none">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div className="space-y-1">
                        <CardTitle className="text-2xl font-bold tracking-tight">Midnight Dark Account</CardTitle>
                        <CardDescription>Securely manage your private shielded assets</CardDescription>
                    </div>
                    <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                        Private State
                    </Badge>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-6">
                        <div className="flex items-center justify-between p-4 rounded-xl bg-card/40 border border-border/50">
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-muted-foreground">Total Shielded Value</p>
                                <p className="text-3xl font-mono font-bold">$0.00</p>
                            </div>
                            <Button size="icon" variant="ghost" onClick={fetchData} className="hover:bg-primary/20">
                                <RefreshCw className="w-5 h-5" />
                            </Button>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <Button className="h-12 bg-primary hover:bg-primary/90 text-primary-foreground group" onClick={() => toast.info("Direct Midnight Deposit coming soon")}>
                                <PlusCircle className="mr-2 w-5 h-5 group-hover:scale-110 transition-transform" />
                                Deposit
                            </Button>
                            <Button variant="outline" className="h-12 border-primary/20 hover:bg-primary/10 group" onClick={() => setIsOpen(true)}>
                                <Send className="mr-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                Transfer
                            </Button>
                        </div>

                        <div className="space-y-4">
                            <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground px-1">Unspent Midnight Notes</h4>
                            {unspentNotes.length === 0 ? (
                                <div className="text-center py-10 rounded-xl border border-dashed border-border/50 bg-muted/20">
                                    <p className="text-sm text-muted-foreground">No unspent notes found on Midnight Network</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {unspentNotes.map((note) => (
                                        <div key={note.note_id} className="flex items-center justify-between p-4 rounded-xl bg-card border border-border/40 hover:border-primary/50 transition-colors group">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
                                                    <ArrowDownLeft className="w-5 h-5 text-success" />
                                                </div>
                                                <div>
                                                    <p className="font-mono font-medium">${note.value}</p>
                                                    <p className="text-xs text-muted-foreground opacity-60">ID: {note.note_id.slice(0, 12)}...</p>
                                                </div>
                                            </div>
                                            <Button size="sm" variant="secondary" onClick={() => setNoteToClaim(note)}>Claim</Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>

            <ClaimModal
                isOpen={!!noteToClaim}
                onClose={() => setNoteToClaim(null)}
                note={noteToClaim!}
                onSuccess={fetchData}
            />
        </>
    );
};
