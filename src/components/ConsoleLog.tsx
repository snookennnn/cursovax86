import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trash2, Terminal, Download } from "lucide-react";
import { LogEntry } from "./PortSimulator";

interface ConsoleLogProps {
  logs: LogEntry[];
  onClear: () => void;
  onExport?: () => void;
}

export const ConsoleLog = ({ logs, onClear, onExport }: ConsoleLogProps) => {
  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-primary" />
            <CardTitle className="text-primary">Консоль операцій</CardTitle>
          </div>
          <div className="flex gap-2">
            {onExport && (
              <Button onClick={onExport} variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Експорт
              </Button>
            )}
            <Button onClick={onClear} variant="outline" size="sm">
              <Trash2 className="w-4 h-4 mr-2" />
              Очистити
            </Button>
          </div>
        </div>
        <CardDescription>Історія операцій IN/OUT з портами</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] w-full rounded-md border border-border bg-muted/30 p-4">
          <div className="space-y-2 font-mono text-sm">
            {logs.length === 0 ? (
              <div className="text-muted-foreground text-center py-8">
                Очікування операцій...
              </div>
            ) : (
              logs.map((log, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-2 rounded bg-background/50 hover:bg-background/80 transition-colors"
                >
                  <span className="text-muted-foreground text-xs w-24">{log.timestamp}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-bold w-12 text-center ${
                      log.operation === "OUT"
                        ? "bg-primary/20 text-primary"
                        : "bg-secondary/20 text-secondary"
                    }`}
                  >
                    {log.operation}
                  </span>
                  <span className="text-foreground flex-1">{log.port}</span>
                  <span className="text-primary font-bold">
                    0x{log.value.toString(16).toUpperCase().padStart(2, "0")}
                  </span>
                  <span className="text-muted-foreground font-mono text-xs">{log.binary}b</span>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
