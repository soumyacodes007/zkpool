import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

import { useEffect } from "react";
import { useMidnight } from "./contexts/MidnightContext";
import { useAppActions } from "./store/useAppStore";
import ExplorerPage from "./pages/ExplorerPage";


const App = () => {
  const { walletAddress } = useMidnight();
  const { disconnectUserClient } = useAppActions();

  useEffect(() => {
    disconnectUserClient();
  }, [walletAddress, disconnectUserClient]);

  return (
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/explorer" element={<ExplorerPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  );
};

export default App;
