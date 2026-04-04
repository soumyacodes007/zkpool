import { CustomConnectButton } from "./CustomConnectButton";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAppStore, useAppActions, type TradingMode } from "@/store/useAppStore";
import { useMidnight } from "@/contexts/MidnightContext";
import { Link } from "react-router-dom";

const Header = () => {
    const { tradingMode, isLoadingClient } = useAppStore();
    const { initializeUserClient, setTradingMode } = useAppActions();
    const { isConnected, walletAddress } = useMidnight();

    const handleModeChange = (isPrivate: boolean) => {
        const newMode: TradingMode = isPrivate ? "Private" : "Public";
        if (newMode === "Private" && isConnected && walletAddress) {
            initializeUserClient(walletAddress);
        } else {
            setTradingMode(newMode);
        }
    };

    return (
        <header className="flex items-center justify-between p-6 border-b border-primary/20">
            <div className="flex items-center gap-8">
                <span className="h-1 text-3xl font-bold">Liquinox</span>
                <nav className="hidden md:flex gap-4">
                    <Link to="/" className="text-muted-foreground hover:text-primary transition-colors font-mono hover:bg-white/5 px-2 py-1 rounded">Trade</Link>
                    <Link to="/copy" className="text-muted-foreground hover:text-primary transition-colors font-mono hover:bg-white/5 px-2 py-1 rounded">Copy Trading</Link>
                    <Link to="/explorer" className="text-muted-foreground hover:text-primary transition-colors font-mono hover:bg-white/5 px-2 py-1 rounded">Explorer</Link>
                </nav>
            </div>

            <div className="flex items-center gap-6">
                {!isConnected ? (
                    <CustomConnectButton />
                ) : (
                    <div className="flex items-center gap-4">
                        <div className="flex items-center space-x-2">
                            <Label
                                htmlFor="trading-mode"
                                className="text-muted-foreground"
                            >
                                Public
                            </Label>
                            <Switch
                                id="trading-mode"
                                checked={tradingMode === "Private"}
                                onCheckedChange={handleModeChange}
                                disabled={isLoadingClient}
                                className="data-[state=checked]:bg-primary"
                            />
                            <Label
                                htmlFor="trading-mode"
                                className="text-primary font-bold"
                            >
                                Private
                            </Label>
                        </div>

                        <CustomConnectButton />
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;
