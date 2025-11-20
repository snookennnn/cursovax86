import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RotateCw, RotateCcw, Play, Square } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface StepperMotorProps {
  value: number;
  onValueChange: (value: number) => void;
}

export const StepperMotor = ({ value, onValueChange }: StepperMotorProps) => {
  const [isRunning, setIsRunning] = useState(false);
  const [direction, setDirection] = useState<"cw" | "ccw">("cw");
  const [mode, setMode] = useState<"full" | "half">("full");
  const [currentStep, setCurrentStep] = useState(0);
  const [angle, setAngle] = useState(0);

  // Full step sequence (1.8° per step)
  const fullStepSequence = [0x01, 0x02, 0x04, 0x08];
  
  // Half step sequence (0.9° per step)
  const halfStepSequence = [0x01, 0x03, 0x02, 0x06, 0x04, 0x0C, 0x08, 0x09];

  const sequence = mode === "full" ? fullStepSequence : halfStepSequence;
  const degreesPerStep = mode === "full" ? 1.8 : 0.9;

  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      const nextStep = direction === "cw" 
        ? (currentStep + 1) % sequence.length
        : (currentStep - 1 + sequence.length) % sequence.length;
      
      setCurrentStep(nextStep);
      onValueChange(sequence[nextStep]);
      
      setAngle(prev => {
        const newAngle = direction === "cw" 
          ? prev + degreesPerStep 
          : prev - degreesPerStep;
        return newAngle % 360;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [isRunning, direction, currentStep, sequence, onValueChange, degreesPerStep]);

  const stepManual = (dir: "cw" | "ccw") => {
    if (isRunning) return;
    
    const nextStep = dir === "cw"
      ? (currentStep + 1) % sequence.length
      : (currentStep - 1 + sequence.length) % sequence.length;
    
    setCurrentStep(nextStep);
    onValueChange(sequence[nextStep]);
    setAngle(prev => prev + (dir === "cw" ? degreesPerStep : -degreesPerStep));
  };

  const toggleRun = () => {
    if (isRunning) {
      setIsRunning(false);
      onValueChange(0x00);
    } else {
      setIsRunning(true);
      onValueChange(sequence[currentStep]);
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-primary">⚙️ Кроковий двигун</CardTitle>
          <Badge variant="outline">D0-D3</Badge>
        </div>
        <CardDescription>Емуляція біполярного крокового двигуна</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Motor visualization */}
        <div className="flex justify-center p-6 bg-muted/30 rounded-lg">
          <div className="relative w-32 h-32">
            {/* Stator coils */}
            <div className="absolute inset-0 flex items-center justify-center">
              {[0, 1, 2, 3].map((coil) => {
                const isActive = ((value >> coil) & 0x01) === 1;
                const rotation = coil * 90;
                return (
                  <div
                    key={coil}
                    className="absolute w-6 h-12 rounded transition-all duration-200"
                    style={{
                      backgroundColor: isActive ? 'hsl(var(--secondary))' : 'hsl(var(--muted))',
                      transform: `rotate(${rotation}deg) translateY(-50px)`,
                      boxShadow: isActive ? '0 0 20px hsl(var(--secondary))' : 'none',
                    }}
                  />
                );
              })}
            </div>
            
            {/* Rotor */}
            <div
              className="absolute inset-0 m-auto w-16 h-16 bg-primary rounded-full transition-transform duration-200 flex items-center justify-center"
              style={{ transform: `rotate(${angle}deg)` }}
            >
              <div className="w-1 h-12 bg-primary-foreground rounded-full" />
            </div>
          </div>
        </div>

        {/* Coil status */}
        <div className="grid grid-cols-4 gap-2">
          {[0, 1, 2, 3].map((coil) => {
            const isActive = ((value >> coil) & 0x01) === 1;
            return (
              <div
                key={coil}
                className={`p-2 rounded text-center transition-all ${
                  isActive ? 'bg-secondary text-secondary-foreground' : 'bg-muted'
                }`}
              >
                <div className="text-xs font-bold">A{coil + 1}</div>
                <div className="text-xs">{isActive ? 'ON' : 'OFF'}</div>
              </div>
            );
          })}
        </div>

        {/* Controls */}
        <div className="space-y-2">
          <div className="flex gap-2">
            <Select value={mode} onValueChange={(v) => setMode(v as "full" | "half")}>
              <SelectTrigger className="flex-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="full">Повний крок (1.8°)</SelectItem>
                <SelectItem value="half">Півкрок (0.9°)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2">
            <Button 
              onClick={() => stepManual("ccw")} 
              disabled={isRunning}
              variant="outline"
              className="flex-1"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Крок ←
            </Button>
            <Button 
              onClick={() => stepManual("cw")} 
              disabled={isRunning}
              variant="outline"
              className="flex-1"
            >
              <RotateCw className="w-4 h-4 mr-2" />
              Крок →
            </Button>
          </div>

          <Button onClick={toggleRun} className="w-full" variant={isRunning ? "destructive" : "default"}>
            {isRunning ? (
              <>
                <Square className="w-4 h-4 mr-2" />
                Зупинити
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Запустити {direction === "cw" ? "→" : "←"}
              </>
            )}
          </Button>

          <div className="flex gap-2">
            <Button
              onClick={() => setDirection("cw")}
              variant={direction === "cw" ? "default" : "outline"}
              className="flex-1"
              disabled={isRunning}
            >
              За годинниковою
            </Button>
            <Button
              onClick={() => setDirection("ccw")}
              variant={direction === "ccw" ? "default" : "outline"}
              className="flex-1"
              disabled={isRunning}
            >
              Проти годинникової
            </Button>
          </div>
        </div>

        <div className="p-3 bg-muted/50 rounded-md text-xs space-y-1">
          <p className="font-semibold">Параметри:</p>
          <p>• Режим: {mode === "full" ? "Повний крок" : "Півкрок"}</p>
          <p>• Кут повороту: {angle.toFixed(1)}°</p>
          <p>• Послідовність: 0x{value.toString(16).toUpperCase().padStart(2, '0')}</p>
          <p>• Крок: {currentStep + 1}/{sequence.length}</p>
        </div>
      </CardContent>
    </Card>
  );
};
