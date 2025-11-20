import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Cpu } from "lucide-react";

interface DeviceEmulatorProps {
  currentValue: number;
  portType: "LPT" | "COM";
}

export const DeviceEmulator = ({ currentValue, portType }: DeviceEmulatorProps) => {
  // Traffic light logic (bits 0, 1, 2)
  const redLight = (currentValue & 0x01) !== 0;
  const yellowLight = (currentValue & 0x02) !== 0;
  const greenLight = (currentValue & 0x04) !== 0;

  // 7-segment display logic (bits 0-6)
  const segments = {
    a: (currentValue & 0x01) !== 0,
    b: (currentValue & 0x02) !== 0,
    c: (currentValue & 0x04) !== 0,
    d: (currentValue & 0x08) !== 0,
    e: (currentValue & 0x10) !== 0,
    f: (currentValue & 0x20) !== 0,
    g: (currentValue & 0x40) !== 0,
  };

  // Stepper motor visualization (bits 0-3)
  const stepperPhase = currentValue & 0x0F;
  const stepperSteps = [
    [true, false, false, false],  // 0001
    [true, true, false, false],   // 0011
    [false, true, false, false],  // 0010
    [false, true, true, false],   // 0110
    [false, false, true, false],  // 0100
    [false, false, true, true],   // 1100
    [false, false, false, true],  // 1000
    [true, false, false, true],   // 1001
  ];

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-primary flex items-center gap-2">
          <Cpu className="w-5 h-5" />
          Емуляція пристроїв
        </CardTitle>
        <CardDescription>Віртуальні пристрої, підключені до порту</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Traffic Light */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Світлофор (D0-D2)</span>
            <Badge variant="outline" className="text-xs">
              0x{currentValue.toString(16).padStart(2, '0').toUpperCase()}
            </Badge>
          </div>
          <div className="flex gap-4 justify-center p-4 bg-muted/30 rounded-lg">
            <div className="flex flex-col items-center gap-2">
              <div className={`w-12 h-12 rounded-full border-2 transition-all ${
                redLight 
                  ? 'bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.8)] border-red-400' 
                  : 'bg-red-950/30 border-red-950/50'
              }`} />
              <span className="text-xs">Червоний</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className={`w-12 h-12 rounded-full border-2 transition-all ${
                yellowLight 
                  ? 'bg-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.8)] border-yellow-300' 
                  : 'bg-yellow-950/30 border-yellow-950/50'
              }`} />
              <span className="text-xs">Жовтий</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className={`w-12 h-12 rounded-full border-2 transition-all ${
                greenLight 
                  ? 'bg-green-500 shadow-[0_0_20px_rgba(34,197,94,0.8)] border-green-400' 
                  : 'bg-green-950/30 border-green-950/50'
              }`} />
              <span className="text-xs">Зелений</span>
            </div>
          </div>
        </div>

        {/* 7-Segment Display */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">7-сегментний індикатор (D0-D6)</span>
          </div>
          <div className="flex justify-center p-6 bg-muted/30 rounded-lg">
            <div className="relative w-24 h-32">
              {/* Segment A (top) */}
              <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-16 h-3 clip-segment transition-all ${
                segments.a ? 'bg-primary shadow-glow' : 'bg-muted/50'
              }`} />
              {/* Segment B (top-right) */}
              <div className={`absolute top-2 right-0 w-3 h-14 clip-segment transition-all ${
                segments.b ? 'bg-primary shadow-glow' : 'bg-muted/50'
              }`} />
              {/* Segment C (bottom-right) */}
              <div className={`absolute bottom-2 right-0 w-3 h-14 clip-segment transition-all ${
                segments.c ? 'bg-primary shadow-glow' : 'bg-muted/50'
              }`} />
              {/* Segment D (bottom) */}
              <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-3 clip-segment transition-all ${
                segments.d ? 'bg-primary shadow-glow' : 'bg-muted/50'
              }`} />
              {/* Segment E (bottom-left) */}
              <div className={`absolute bottom-2 left-0 w-3 h-14 clip-segment transition-all ${
                segments.e ? 'bg-primary shadow-glow' : 'bg-muted/50'
              }`} />
              {/* Segment F (top-left) */}
              <div className={`absolute top-2 left-0 w-3 h-14 clip-segment transition-all ${
                segments.f ? 'bg-primary shadow-glow' : 'bg-muted/50'
              }`} />
              {/* Segment G (middle) */}
              <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-3 clip-segment transition-all ${
                segments.g ? 'bg-primary shadow-glow' : 'bg-muted/50'
              }`} />
            </div>
          </div>
        </div>

        {/* Stepper Motor */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Кроковий двигун (D0-D3)</span>
            <Badge variant="outline" className="text-xs">
              Фаза: {stepperPhase}
            </Badge>
          </div>
          <div className="flex justify-center gap-2 p-4 bg-muted/30 rounded-lg">
            {[0, 1, 2, 3].map((coil) => (
              <div key={coil} className="flex flex-col items-center gap-2">
                <div className={`w-8 h-8 rounded-full border-2 transition-all ${
                  ((currentValue >> coil) & 0x01)
                    ? 'bg-secondary shadow-glow border-secondary' 
                    : 'bg-muted/50 border-muted'
                }`} />
                <span className="text-xs">A{coil + 1}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
