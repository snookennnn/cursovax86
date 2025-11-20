import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Square } from "lucide-react";

interface TrafficLightProps {
  value: number;
  onValueChange: (value: number) => void;
}

export const TrafficLight = ({ value, onValueChange }: TrafficLightProps) => {
  const [autoMode, setAutoMode] = useState(false);
  const [currentState, setCurrentState] = useState(0);

  const redLight = (value & 0x01) !== 0;
  const yellowLight = (value & 0x02) !== 0;
  const greenLight = (value & 0x04) !== 0;

  useEffect(() => {
    if (!autoMode) return;

    const states = [
      { value: 0x04, duration: 3000 }, // Green
      { value: 0x02, duration: 1000 }, // Yellow
      { value: 0x01, duration: 3000 }, // Red
      { value: 0x03, duration: 500 },  // Red + Yellow
    ];

    const timer = setTimeout(() => {
      const nextState = (currentState + 1) % states.length;
      setCurrentState(nextState);
      onValueChange(states[nextState].value);
    }, states[currentState].duration);

    return () => clearTimeout(timer);
  }, [autoMode, currentState, onValueChange]);

  const toggleLight = (bit: number) => {
    if (!autoMode) {
      onValueChange(value ^ (1 << bit));
    }
  };

  const startAuto = () => {
    setAutoMode(true);
    setCurrentState(0);
    onValueChange(0x04); // Start with green
  };

  const stopAuto = () => {
    setAutoMode(false);
    onValueChange(0x00);
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-primary">🚦 Світлофор</CardTitle>
          <Badge variant="outline">D0-D2</Badge>
        </div>
        <CardDescription>Керування світлофором через LPT порт</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-6 justify-center p-6 bg-muted/30 rounded-lg">
          {[
            { bit: 0, color: "red", label: "Червоний", active: redLight },
            { bit: 1, color: "yellow", label: "Жовтий", active: yellowLight },
            { bit: 2, color: "green", label: "Зелений", active: greenLight }
          ].map(({ bit, color, label, active }) => (
            <button
              key={bit}
              onClick={() => toggleLight(bit)}
              disabled={autoMode}
              className="flex flex-col items-center gap-2 group"
            >
              <div className={`
                w-16 h-16 rounded-full border-2 transition-all duration-300
                ${active 
                  ? `bg-${color}-500 shadow-[0_0_30px_rgba(var(--${color}-rgb),0.8)] border-${color}-400 scale-110` 
                  : `bg-${color}-950/30 border-${color}-950/50 hover:border-${color}-800`
                }
                ${!autoMode && 'cursor-pointer hover:scale-105'}
              `} style={{
                backgroundColor: active 
                  ? color === 'red' ? '#ef4444' 
                  : color === 'yellow' ? '#facc15'
                  : '#22c55e'
                  : color === 'red' ? 'rgba(127, 29, 29, 0.3)'
                  : color === 'yellow' ? 'rgba(66, 32, 6, 0.3)'
                  : 'rgba(20, 83, 45, 0.3)',
                boxShadow: active
                  ? color === 'red' ? '0 0 30px rgba(239, 68, 68, 0.8)'
                  : color === 'yellow' ? '0 0 30px rgba(250, 204, 21, 0.8)'
                  : '0 0 30px rgba(34, 197, 94, 0.8)'
                  : 'none'
              }} />
              <span className="text-xs font-medium">{label}</span>
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {!autoMode ? (
            <Button onClick={startAuto} className="flex-1" variant="default">
              <Play className="w-4 h-4 mr-2" />
              Автоматичний режим
            </Button>
          ) : (
            <Button onClick={stopAuto} className="flex-1" variant="destructive">
              <Square className="w-4 h-4 mr-2" />
              Зупинити
            </Button>
          )}
        </div>

        <div className="p-3 bg-muted/50 rounded-md text-xs space-y-1">
          <p className="font-semibold">Режими роботи:</p>
          <p>• D0 (червоний) - біт 0</p>
          <p>• D1 (жовтий) - біт 1</p>
          <p>• D2 (зелений) - біт 2</p>
          <p className="mt-2 text-primary">
            Поточне значення: 0x{value.toString(16).toUpperCase().padStart(2, '0')}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
