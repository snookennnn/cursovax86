import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Hand } from "lucide-react";

interface ButtonInputProps {
  value: number;
  onValueChange: (value: number) => void;
}

export const ButtonInput = ({ value, onValueChange }: ButtonInputProps) => {
  const toggleButton = (bit: number) => {
    const newValue = value ^ (1 << bit);
    onValueChange(newValue);
  };

  const buttons = [
    { bit: 0, label: "BTN1", color: "bg-primary" },
    { bit: 1, label: "BTN2", color: "bg-secondary" },
    { bit: 2, label: "BTN3", color: "bg-accent" },
    { bit: 3, label: "BTN4", color: "bg-primary" },
  ];

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-primary flex items-center gap-2">
            <Hand className="w-5 h-5" />
            Читання кнопок
          </CardTitle>
          <Badge variant="outline">D0-D3</Badge>
        </div>
        <CardDescription>Вхідні сигнали через регістр стану порту</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          {buttons.map(({ bit, label, color }) => {
            const isPressed = ((value >> bit) & 0x01) === 1;
            return (
              <Button
                key={bit}
                onMouseDown={() => toggleButton(bit)}
                onMouseUp={() => toggleButton(bit)}
                onMouseLeave={() => {
                  if (isPressed) toggleButton(bit);
                }}
                className={`h-24 text-lg font-bold transition-all ${
                  isPressed 
                    ? 'scale-95 shadow-inner' 
                    : 'scale-100 hover:scale-105'
                }`}
                variant={isPressed ? "default" : "outline"}
              >
                <div className="flex flex-col items-center gap-2">
                  <span>{label}</span>
                  <span className="text-xs opacity-70">
                    {isPressed ? 'PRESSED' : 'RELEASED'}
                  </span>
                </div>
              </Button>
            );
          })}
        </div>

        <div className="p-4 bg-muted/30 rounded-lg space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold">Стан входів:</span>
            <Badge className="font-mono">
              {value.toString(2).padStart(8, '0')}b
            </Badge>
          </div>
          <div className="flex gap-1">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className={`flex-1 h-2 rounded transition-all ${
                  ((value >> i) & 0x01) === 1
                    ? 'bg-primary shadow-glow'
                    : 'bg-muted'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="p-3 bg-muted/50 rounded-md text-xs space-y-1">
          <p className="font-semibold">Антидребезг (Debouncing):</p>
          <p>Натисніть та утримуйте кнопку для встановлення біта</p>
          <p>Відпустіть для скидання</p>
          <p className="mt-2 text-primary">
            Читання з порту: 0x{value.toString(16).toUpperCase().padStart(2, '0')}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
