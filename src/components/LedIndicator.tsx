import { cn } from "@/lib/utils";

interface LedIndicatorProps {
  value: number;
  onToggleBit: (bit: number) => void;
  color?: "primary" | "secondary";
}

export const LedIndicator = ({ value, onToggleBit, color = "primary" }: LedIndicatorProps) => {
  const bits = Array.from({ length: 8 }, (_, i) => (value >> i) & 1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        {bits.map((bit, index) => (
          <button
            key={index}
            onClick={() => onToggleBit(index)}
            className="group relative flex flex-col items-center gap-3 p-4 rounded-lg bg-muted hover:bg-muted/80 transition-all"
          >
            <div
              className={cn(
                "w-16 h-16 rounded-full transition-all duration-300 relative",
                bit === 1
                  ? color === "primary"
                    ? "bg-primary led-glow animate-pulse-glow"
                    : "bg-secondary led-glow animate-pulse-glow"
                  : "bg-[hsl(var(--led-off))]"
              )}
            >
              {bit === 1 && (
                <div
                  className={cn(
                    "absolute inset-0 rounded-full blur-xl opacity-60",
                    color === "primary" ? "bg-primary" : "bg-secondary"
                  )}
                />
              )}
            </div>
            <div className="text-center">
              <div className="text-xs font-bold text-muted-foreground">D{index}</div>
              <div className={cn(
                "text-sm font-mono font-bold",
                bit === 1 ? (color === "primary" ? "text-primary" : "text-secondary") : "text-muted-foreground"
              )}>
                {bit}
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
        <div>
          <div className="text-xs text-muted-foreground mb-1">Двійкове</div>
          <div className="font-mono text-lg font-bold text-foreground">
            {value.toString(2).padStart(8, "0")}
          </div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground mb-1">Шістнадцяткове</div>
          <div className="font-mono text-lg font-bold text-foreground">
            0x{value.toString(16).toUpperCase().padStart(2, "0")}
          </div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground mb-1">Десяткове</div>
          <div className="font-mono text-lg font-bold text-foreground">{value}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground mb-1">Вісімкове</div>
          <div className="font-mono text-lg font-bold text-foreground">
            0{value.toString(8).padStart(3, "0")}
          </div>
        </div>
      </div>
    </div>
  );
};
