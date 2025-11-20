import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity } from "lucide-react";

interface PortVisualizationProps {
  dataPort: number;
  statusPort: number;
  controlPort: number;
}

export const PortVisualization = ({ dataPort, statusPort, controlPort }: PortVisualizationProps) => {
  const formatBinary = (value: number) => {
    return value.toString(2).padStart(8, '0').split('').map((bit, i) => (
      <span
        key={i}
        className={`inline-block w-6 h-6 text-center leading-6 mx-0.5 rounded ${
          bit === '1' 
            ? 'bg-primary text-primary-foreground font-bold' 
            : 'bg-muted text-muted-foreground'
        }`}
      >
        {bit}
      </span>
    ));
  };

  const formatHex = (value: number) => {
    return `0x${value.toString(16).toUpperCase().padStart(2, '0')}`;
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-primary flex items-center gap-2">
          <Activity className="w-5 h-5 animate-pulse-glow" />
          Візуалізація стану портів
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Data Port */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Data Port (0x378)</span>
            <div className="flex gap-2">
              <Badge variant="outline">{formatHex(dataPort)}</Badge>
              <Badge variant="outline">{dataPort}</Badge>
            </div>
          </div>
          <div className="flex items-center justify-center p-2 bg-muted/30 rounded">
            <div className="flex gap-1">
              <span className="text-xs text-muted-foreground mr-2">D7-D0:</span>
              {formatBinary(dataPort)}
            </div>
          </div>
        </div>

        {/* Status Port */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Status Port (0x379)</span>
            <div className="flex gap-2">
              <Badge variant="outline">{formatHex(statusPort)}</Badge>
              <Badge variant="outline">{statusPort}</Badge>
            </div>
          </div>
          <div className="flex items-center justify-center p-2 bg-muted/30 rounded">
            <div className="flex gap-1">
              <span className="text-xs text-muted-foreground mr-2">S7-S3:</span>
              {formatBinary(statusPort)}
            </div>
          </div>
          <div className="grid grid-cols-5 gap-1 text-xs">
            <div className={`p-1 rounded text-center ${statusPort & 0x08 ? 'bg-primary/20' : 'bg-muted'}`}>
              ERROR
            </div>
            <div className={`p-1 rounded text-center ${statusPort & 0x10 ? 'bg-primary/20' : 'bg-muted'}`}>
              SLCT
            </div>
            <div className={`p-1 rounded text-center ${statusPort & 0x20 ? 'bg-primary/20' : 'bg-muted'}`}>
              PE
            </div>
            <div className={`p-1 rounded text-center ${statusPort & 0x40 ? 'bg-primary/20' : 'bg-muted'}`}>
              ACK
            </div>
            <div className={`p-1 rounded text-center ${statusPort & 0x80 ? 'bg-primary/20' : 'bg-muted'}`}>
              BUSY
            </div>
          </div>
        </div>

        {/* Control Port */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Control Port (0x37A)</span>
            <div className="flex gap-2">
              <Badge variant="outline">{formatHex(controlPort)}</Badge>
              <Badge variant="outline">{controlPort}</Badge>
            </div>
          </div>
          <div className="flex items-center justify-center p-2 bg-muted/30 rounded">
            <div className="flex gap-1">
              <span className="text-xs text-muted-foreground mr-2">C3-C0:</span>
              {formatBinary(controlPort)}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-1 text-xs">
            <div className={`p-1 rounded text-center ${controlPort & 0x01 ? 'bg-primary/20' : 'bg-muted'}`}>
              STROBE
            </div>
            <div className={`p-1 rounded text-center ${controlPort & 0x02 ? 'bg-primary/20' : 'bg-muted'}`}>
              AUTO_FD
            </div>
            <div className={`p-1 rounded text-center ${controlPort & 0x04 ? 'bg-primary/20' : 'bg-muted'}`}>
              INIT
            </div>
            <div className={`p-1 rounded text-center ${controlPort & 0x08 ? 'bg-primary/20' : 'bg-muted'}`}>
              SLCT_IN
            </div>
          </div>
        </div>

        {/* Pin Mapping */}
        <div className="border-t pt-4">
          <p className="text-xs text-muted-foreground mb-2">DB-25 Pin Mapping:</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-muted/30 p-2 rounded">
              <div className="font-semibold mb-1">Data (Pins 2-9)</div>
              <div className="text-muted-foreground">D0-D7 → 8 біт даних</div>
            </div>
            <div className="bg-muted/30 p-2 rounded">
              <div className="font-semibold mb-1">Status (Pins 10-13,15)</div>
              <div className="text-muted-foreground">5 біт статусу</div>
            </div>
            <div className="bg-muted/30 p-2 rounded">
              <div className="font-semibold mb-1">Control (Pins 1,14,16,17)</div>
              <div className="text-muted-foreground">4 біт керування</div>
            </div>
            <div className="bg-muted/30 p-2 rounded">
              <div className="font-semibold mb-1">Ground (Pins 18-25)</div>
              <div className="text-muted-foreground">8 ліній землі</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
