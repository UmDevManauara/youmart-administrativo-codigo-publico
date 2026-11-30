import { useSector } from "@/lib/sector";
import { sectorLabel, type Sector } from "@/lib/types";
import { Plug, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

const items: { key: Sector; icon: typeof Plug }[] = [
  { key: "instalacao", icon: Wrench },
  { key: "eletrica", icon: Plug },
];

export function SectorToggle() {
  const { sector, setSector, podeTrocar } = useSector();
  return (
    <div className={cn("flex rounded-full bg-elevated p-1", !podeTrocar && "opacity-70")}>
      {items.map(({ key, icon: Icon }) => {
        if (!podeTrocar && key !== sector) return null;
        return (
          <button
            key={key}
            type="button"
            disabled={!podeTrocar}
            onClick={() => setSector(key)}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
              sector === key
                ? "bg-sector text-sector-foreground"
                : "text-muted-foreground hover:text-foreground",
              !podeTrocar && "cursor-default",
            )}
          >
            <Icon className="size-3.5" />
            {sectorLabel[key]}
          </button>
        );
      })}
    </div>
  );
}
