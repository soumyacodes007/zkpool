import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMidnight } from "@/contexts/MidnightContext";
import { toast } from "sonner";
import { Copy, Plus, Minus } from "lucide-react";
import type { ApiPosition } from "@/lib/types";

type PositionRowProps = {
  position: ApiPosition;
  onAction: () => void; 
  onManageMargin: (type: "add" | "remove", positionId: string) => void;
};

export const PositionRow = ({ position, onAction, onManageMargin }: PositionRowProps) => {
  const { isConnected, providers } = useMidnight();

  const handleClose = async () => {
    if (!isConnected || !providers) return toast.error("No Midnight Context");
    const toastId = toast.loading("Executing ZK Close Position...");
    try {
        await new Promise(r => setTimeout(r, 2000));
        toast.success("Position closed!", { id: toastId });
        onAction();
    } catch(e: any) {
        toast.error("Failed to close", { id: toastId, description: e.message });
    }
  };

  const truncatedId = `${position.position_id.slice(0, 6)}...${position.position_id.slice(-4)}`;

  return (
    <tr className="border-b border-border/50">
      <td className="p-2 font-mono flex items-center gap-2">
        {truncatedId}
        <Copy className="w-3 h-3 cursor-pointer text-muted-foreground" onClick={() => navigator.clipboard.writeText(position.position_id)} />
      </td>
      <td className="p-2">
        <Badge variant={position.is_long ? "long" : "short"}>{position.is_long ? "Long" : "Short"}</Badge>
      </td>
      <td className="p-2 text-right font-mono">{position.size}</td>
      <td className="p-2 text-right font-mono">${position.entry_price}</td>
      <td className="p-2 text-right font-mono">...</td>
      <td className="p-2 text-right font-mono">${position.margin}</td>
      <td className="p-2 text-right font-mono text-success">...</td>
      <td className="p-2 text-right font-mono">...</td>
      <td className="p-2">
        <div className="flex gap-2 justify-center">
          <Button size="sm" variant="outline" onClick={() => onManageMargin("add", position.position_id)}>
            <Plus className="w-3 h-3" />
          </Button>
          <Button size="sm" variant="outline" onClick={() => onManageMargin("remove", position.position_id)}>
            <Minus className="w-3 h-3" />
          </Button>
          <Button size="sm" variant="destructive" onClick={handleClose}>
            Close
          </Button>
        </div>
      </td>
    </tr>
  );
};
