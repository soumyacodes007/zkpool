import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MidnightProvider } from "./contexts/MidnightContext.tsx";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
    <MidnightProvider>
        <QueryClientProvider client={queryClient}>
            <App />
        </QueryClientProvider>
    </MidnightProvider>
);
