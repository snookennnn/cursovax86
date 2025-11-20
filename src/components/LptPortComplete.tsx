import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Info } from "lucide-react";
import { toast } from "sonner";

interface LptPortCompleteProps {
  dataPort: number;
  statusPort: number;
  controlPort: number;
  onDataWrite: (value: number) => void;
  onControlWrite: (value: number) => void;
}

export const LptPortComplete = ({
  dataPort,
  statusPort,
  controlPort,
  onDataWrite,
  onControlWrite
}: LptPortCompleteProps) => {
  
  const toggleDataBit = (bit: number) => {
    const newValue = dataPort ^ (1 << bit);
    onDataWrite(newValue);
    toast.success(`D${bit}: ${(newValue >> bit) & 1 ? 'ON' : 'OFF'}`);
  };

  const toggleControlBit = (bit: number) => {
    const newValue = controlPort ^ (1 << bit);
    onControlWrite(newValue);
    
    const signalNames = ['STROBE', 'AUTOFD', 'INIT', 'SELECTIN'];
    toast.success(`${signalNames[bit]}: ${(newValue >> bit) & 1 ? 'HIGH' : 'LOW'}`);
  };

  return (
    <div className="space-y-6">
      {/* Data Register 0x378 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-primary flex items-center gap-2">
                Data Register
                <Badge variant="outline">0x378</Badge>
              </CardTitle>
              <CardDescription>8-біт регістр даних (D0-D7) - READ/WRITE</CardDescription>
            </div>
            <div className="font-mono text-2xl text-primary">
              0x{dataPort.toString(16).toUpperCase().padStart(2, '0')}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-8 gap-2">
            {Array.from({ length: 8 }, (_, i) => {
              const bit = i;
              const isSet = (dataPort >> bit) & 1;
              return (
                <button
                  key={bit}
                  onClick={() => toggleDataBit(bit)}
                  className="group flex flex-col items-center gap-2 p-3 rounded-lg bg-muted hover:bg-muted/80 transition-all"
                >
                  <div
                    className={cn(
                      "w-12 h-12 rounded-full transition-all duration-300 relative",
                      isSet
                        ? "bg-primary led-glow animate-pulse-glow"
                        : "bg-[hsl(var(--led-off))]"
                    )}
                  >
                    {isSet && (
                      <div className="absolute inset-0 rounded-full blur-xl opacity-60 bg-primary" />
                    )}
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-bold text-muted-foreground">D{bit}</div>
                    <div className={cn(
                      "text-sm font-mono font-bold",
                      isSet ? "text-primary" : "text-muted-foreground"
                    )}>
                      {isSet ? '1' : '0'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-muted p-3 rounded">
              <div className="text-xs text-muted-foreground mb-1">Binary</div>
              <div className="font-mono text-sm font-bold">
                {dataPort.toString(2).padStart(8, '0')}
              </div>
            </div>
            <div className="bg-muted p-3 rounded">
              <div className="text-xs text-muted-foreground mb-1">Decimal</div>
              <div className="font-mono text-sm font-bold">{dataPort}</div>
            </div>
          </div>

          <div className="bg-primary/10 border border-primary/20 p-3 rounded flex items-start gap-2">
            <Info className="w-4 h-4 text-primary mt-0.5" />
            <p className="text-xs text-muted-foreground">
              Регістр даних використовується для запису байтів на зовнішні пристрої (LED, реле, дисплеї). Всі 8 бітів доступні для читання та запису.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Status Register 0x379 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-secondary flex items-center gap-2">
                Status Register
                <Badge variant="outline">0x379</Badge>
              </CardTitle>
              <CardDescription>5-біт регістр стану - READ ONLY</CardDescription>
            </div>
            <div className="font-mono text-2xl text-secondary">
              0x{statusPort.toString(16).toUpperCase().padStart(2, '0')}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-5 gap-3">
            {[
              { bit: 7, name: 'BUSY', desc: 'Принтер зайнятий', inverted: true },
              { bit: 6, name: 'ACK', desc: 'Підтвердження' },
              { bit: 5, name: 'PE', desc: 'Немає паперу' },
              { bit: 4, name: 'SLCT', desc: 'Принтер в мережі' },
              { bit: 3, name: 'ERROR', desc: 'Помилка', inverted: true }
            ].map((signal) => {
              const isSet = (statusPort >> signal.bit) & 1;
              const actualState = signal.inverted ? !isSet : isSet;
              
              return (
                <div
                  key={signal.bit}
                  className="flex flex-col items-center gap-2 p-3 rounded-lg bg-muted"
                >
                  <div
                    className={cn(
                      "w-10 h-10 rounded-full transition-all duration-300 relative",
                      actualState
                        ? "bg-secondary led-glow"
                        : "bg-[hsl(var(--led-off))]"
                    )}
                  >
                    {actualState && (
                      <div className="absolute inset-0 rounded-full blur-lg opacity-60 bg-secondary" />
                    )}
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-bold text-foreground">{signal.name}</div>
                    <div className="text-[10px] text-muted-foreground">S{signal.bit}</div>
                    <Badge variant="outline" className="text-[10px] mt-1">
                      {actualState ? 'HIGH' : 'LOW'}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-muted p-3 rounded space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Біти 7-3:</span>
              <span className="font-mono font-bold">
                {((statusPort >> 3) & 0x1F).toString(2).padStart(5, '0')}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Повне значення:</span>
              <span className="font-mono font-bold">
                {statusPort.toString(2).padStart(8, '0')}
              </span>
            </div>
          </div>

          <div className="bg-secondary/10 border border-secondary/20 p-3 rounded flex items-start gap-2">
            <Info className="w-4 h-4 text-secondary mt-0.5" />
            <p className="text-xs text-muted-foreground">
              Регістр стану призначений тільки для читання. Використовується для отримання сигналів від зовнішніх пристроїв (кнопки, датчики). Деякі біти інвертовані апаратно.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Control Register 0x37A */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-orange-500 flex items-center gap-2">
                Control Register
                <Badge variant="outline">0x37A</Badge>
              </CardTitle>
              <CardDescription>4-біт регістр керування - WRITE</CardDescription>
            </div>
            <div className="font-mono text-2xl text-orange-500">
              0x{controlPort.toString(16).toUpperCase().padStart(2, '0')}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-4 gap-3">
            {[
              { bit: 0, name: 'STROBE', desc: 'Імпульс запису', inverted: true },
              { bit: 1, name: 'AUTOFD', desc: 'Автоподача', inverted: true },
              { bit: 2, name: 'INIT', desc: 'Скидання' },
              { bit: 3, name: 'SELECTIN', desc: 'Вибір принтера', inverted: true }
            ].map((signal) => {
              const isSet = (controlPort >> signal.bit) & 1;
              const actualState = signal.inverted ? !isSet : isSet;
              
              return (
                <button
                  key={signal.bit}
                  onClick={() => toggleControlBit(signal.bit)}
                  className="flex flex-col items-center gap-2 p-3 rounded-lg bg-muted hover:bg-muted/80 transition-all"
                >
                  <div
                    className={cn(
                      "w-12 h-12 rounded-full transition-all duration-300 relative",
                      actualState
                        ? "bg-orange-500 led-glow"
                        : "bg-[hsl(var(--led-off))]"
                    )}
                  >
                    {actualState && (
                      <div className="absolute inset-0 rounded-full blur-lg opacity-60 bg-orange-500" />
                    )}
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-bold text-foreground">{signal.name}</div>
                    <div className="text-[10px] text-muted-foreground">C{signal.bit}</div>
                    <Badge variant="outline" className="text-[10px] mt-1">
                      {actualState ? 'HIGH' : 'LOW'}
                    </Badge>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bg-muted p-3 rounded">
            <div className="flex justify-between text-xs mb-2">
              <span className="text-muted-foreground">Біти 3-0:</span>
              <span className="font-mono font-bold">
                {(controlPort & 0x0F).toString(2).padStart(4, '0')}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <Button
                onClick={() => onControlWrite(0x0F)}
                variant="outline"
                size="sm"
              >
                Всі HIGH
              </Button>
              <Button
                onClick={() => onControlWrite(0x00)}
                variant="outline"
                size="sm"
              >
                Всі LOW
              </Button>
            </div>
          </div>

          <div className="bg-orange-500/10 border border-orange-500/20 p-3 rounded flex items-start gap-2">
            <Info className="w-4 h-4 text-orange-500 mt-0.5" />
            <p className="text-xs text-muted-foreground">
              Регістр керування використовується для управління зовнішніми сигналами. Типово: STROBE генерує імпульс для запису даних, INIT скидає пристрій. Деякі біти інвертовані.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Code Examples */}
      <Card>
        <CardHeader>
          <CardTitle>Приклади коду роботи з LPT</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-background border border-border p-4 rounded space-y-2">
              <Badge variant="outline" className="mb-2">Assembly x86</Badge>
              <pre className="text-xs font-mono text-muted-foreground">
{`; Запис у Data Register
MOV DX, 0x378
MOV AL, 0xFF
OUT DX, AL

; Читання Status Register  
MOV DX, 0x379
IN  AL, DX

; Запис у Control Register
MOV DX, 0x37A
MOV AL, 0x0C
OUT DX, AL`}
              </pre>
            </div>

            <div className="bg-background border border-border p-4 rounded space-y-2">
              <Badge variant="outline" className="mb-2">C (Linux)</Badge>
              <pre className="text-xs font-mono text-muted-foreground">
{`#include <sys/io.h>

#define LPT_DATA 0x378
#define LPT_STAT 0x379
#define LPT_CTRL 0x37A

// Дозвіл доступу
ioperm(LPT_DATA, 3, 1);

// Запис даних
outb(0xFF, LPT_DATA);

// Читання статусу
uint8_t status = inb(LPT_STAT);

// Керування
outb(0x0C, LPT_CTRL);`}
              </pre>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
