import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Cpu, MemoryStick, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const IoModelsComparison = () => {
  const [pmioDemo, setPmioDemo] = useState<number>(0x00);
  const [mmioDemo, setMmioDemo] = useState<number>(0x00);

  const handlePmioWrite = (value: number) => {
    setPmioDemo(value);
    toast.success(`PMIO: OUT 0x378, ${value.toString(16).toUpperCase()}h`);
  };

  const handleMmioWrite = (value: number) => {
    setMmioDemo(value);
    toast.success(`MMIO: MOV [0xFED00000], ${value.toString(16).toUpperCase()}h`);
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Zap className="w-6 h-6 text-primary" />
            Моделі організації доступу до I/O
          </CardTitle>
          <CardDescription>
            Port-Mapped I/O (PMIO) vs Memory-Mapped I/O (MMIO)
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="comparison" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="comparison">Порівняння</TabsTrigger>
          <TabsTrigger value="pmio">PMIO Практика</TabsTrigger>
          <TabsTrigger value="mmio">MMIO Практика</TabsTrigger>
        </TabsList>

        <TabsContent value="comparison" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* PMIO Card */}
            <Card className="border-primary/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <Cpu className="w-5 h-5" />
                  Port-Mapped I/O (PMIO)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <h4 className="font-semibold text-sm">Характеристики:</h4>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>✓ Окремий адресний простір для I/O</li>
                    <li>✓ Спеціальні інструкції: IN, OUT, INS, OUTS</li>
                    <li>✓ До 65536 портів (16-біт адреса)</li>
                    <li>✓ Порти: 8, 16 або 32 біти</li>
                  </ul>
                </div>

                <div className="bg-background border border-border p-3 rounded font-mono text-xs">
                  <div className="text-primary mb-2">; Приклад Assembly</div>
                  <div className="text-muted-foreground">MOV DX, 0x378</div>
                  <div className="text-muted-foreground">MOV AL, 0xFF</div>
                  <div className="text-foreground">OUT DX, AL</div>
                </div>

                <div className="bg-background border border-border p-3 rounded font-mono text-xs">
                  <div className="text-secondary mb-2">// Приклад C (Linux)</div>
                  <div className="text-muted-foreground">#include &lt;sys/io.h&gt;</div>
                  <div className="text-foreground">outb(0xFF, 0x378);</div>
                </div>

                <Badge variant="outline" className="w-full justify-center">
                  Використовується: LPT, COM, ISA пристрої
                </Badge>
              </CardContent>
            </Card>

            {/* MMIO Card */}
            <Card className="border-secondary/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-secondary">
                  <MemoryStick className="w-5 h-5" />
                  Memory-Mapped I/O (MMIO)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <h4 className="font-semibold text-sm">Характеристики:</h4>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>✓ Регістри у просторі пам'яті</li>
                    <li>✓ Звичайні команди: MOV, AND, OR, XOR</li>
                    <li>✓ Повний простір адресації</li>
                    <li>✓ Швидша робота з даними</li>
                  </ul>
                </div>

                <div className="bg-background border border-border p-3 rounded font-mono text-xs">
                  <div className="text-primary mb-2">; Приклад Assembly</div>
                  <div className="text-muted-foreground">MOV EBX, 0xFED00000</div>
                  <div className="text-muted-foreground">MOV AL, 0xFF</div>
                  <div className="text-foreground">MOV [EBX], AL</div>
                </div>

                <div className="bg-background border border-border p-3 rounded font-mono text-xs">
                  <div className="text-secondary mb-2">// Приклад C</div>
                  <div className="text-muted-foreground">volatile uint8_t *reg;</div>
                  <div className="text-muted-foreground">reg = (uint8_t*)0xFED00000;</div>
                  <div className="text-foreground">*reg = 0xFF;</div>
                </div>

                <Badge variant="outline" className="w-full justify-center">
                  Використовується: PCI-E, NVMe, GPU, мережа
                </Badge>
              </CardContent>
            </Card>
          </div>

          {/* Comparison Table */}
          <Card>
            <CardHeader>
              <CardTitle>Порівняльна таблиця</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3 font-semibold">Критерій</th>
                      <th className="text-left p-3 font-semibold text-primary">PMIO</th>
                      <th className="text-left p-3 font-semibold text-secondary">MMIO</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    <tr className="border-b">
                      <td className="p-3 font-medium">Адресний простір</td>
                      <td className="p-3">Окремий (64K портів)</td>
                      <td className="p-3">Спільний з RAM</td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-3 font-medium">Інструкції</td>
                      <td className="p-3">IN, OUT, INS, OUTS</td>
                      <td className="p-3">MOV, AND, OR, XOR тощо</td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-3 font-medium">Швидкість</td>
                      <td className="p-3">Повільніше</td>
                      <td className="p-3">Швидше</td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-3 font-medium">Кешування</td>
                      <td className="p-3">Не кешується</td>
                      <td className="p-3">Можливе (з обмеженнями)</td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-3 font-medium">DMA доступ</td>
                      <td className="p-3">Складніше</td>
                      <td className="p-3">Простіше</td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-3 font-medium">Сучасні пристрої</td>
                      <td className="p-3">Застарілі порти</td>
                      <td className="p-3">PCI-E, сучасні GPU</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pmio" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-primary">Практика PMIO</CardTitle>
              <CardDescription>Спробуйте команди IN/OUT для роботи з портами</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm">Команди запису (OUT)</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <Button onClick={() => handlePmioWrite(0xFF)} variant="outline" size="sm">
                      OUT 0x378, FFh
                    </Button>
                    <Button onClick={() => handlePmioWrite(0xAA)} variant="outline" size="sm">
                      OUT 0x378, AAh
                    </Button>
                    <Button onClick={() => handlePmioWrite(0x55)} variant="outline" size="sm">
                      OUT 0x378, 55h
                    </Button>
                    <Button onClick={() => handlePmioWrite(0x00)} variant="outline" size="sm">
                      OUT 0x378, 00h
                    </Button>
                  </div>
                </div>

                <div className="bg-muted p-4 rounded-lg">
                  <h4 className="font-semibold text-sm mb-2">Поточний стан порту</h4>
                  <div className="font-mono text-2xl text-center text-primary">
                    0x{pmioDemo.toString(16).toUpperCase().padStart(2, '0')}
                  </div>
                  <div className="font-mono text-xs text-center text-muted-foreground mt-2">
                    {pmioDemo.toString(2).padStart(8, '0')}
                  </div>
                </div>
              </div>

              <div className="bg-background border border-border p-4 rounded">
                <h4 className="font-semibold text-sm mb-3">Візуалізація битів (D0-D7)</h4>
                <div className="grid grid-cols-8 gap-2">
                  {Array.from({ length: 8 }, (_, i) => {
                    const bit = 7 - i;
                    const isSet = (pmioDemo >> bit) & 1;
                    return (
                      <div key={bit} className="text-center">
                        <div
                          className={`w-full aspect-square rounded-lg border-2 transition-all ${
                            isSet
                              ? 'bg-primary border-primary shadow-lg shadow-primary/50'
                              : 'bg-muted border-border'
                          }`}
                        />
                        <div className="text-xs mt-1 text-muted-foreground">D{bit}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-primary/10 border border-primary/20 p-4 rounded">
                <h4 className="font-semibold text-sm mb-2 text-primary">💡 Пояснення</h4>
                <p className="text-sm text-muted-foreground">
                  У PMIO кожен порт має унікальну адресу в окремому просторі. Команда OUT записує значення з регістра (AL/AX/EAX) у порт, адреса якого вказана в DX. Це забезпечує ізоляцію портів від пам'яті.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mmio" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-secondary">Практика MMIO</CardTitle>
              <CardDescription>Спробуйте роботу з пам'яттю для доступу до пристроїв</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm">Запис у пам'ять (MOV)</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <Button onClick={() => handleMmioWrite(0xFF)} variant="outline" size="sm">
                      MOV [addr], FFh
                    </Button>
                    <Button onClick={() => handleMmioWrite(0xAA)} variant="outline" size="sm">
                      MOV [addr], AAh
                    </Button>
                    <Button onClick={() => handleMmioWrite(0x55)} variant="outline" size="sm">
                      MOV [addr], 55h
                    </Button>
                    <Button onClick={() => handleMmioWrite(0x00)} variant="outline" size="sm">
                      MOV [addr], 00h
                    </Button>
                  </div>
                  <div className="space-y-2 mt-4">
                    <h4 className="font-semibold text-sm">Побітові операції</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <Button 
                        onClick={() => handleMmioWrite(mmioDemo | 0x0F)} 
                        variant="outline" 
                        size="sm"
                      >
                        OR [addr], 0Fh
                      </Button>
                      <Button 
                        onClick={() => handleMmioWrite(mmioDemo & 0xF0)} 
                        variant="outline" 
                        size="sm"
                      >
                        AND [addr], F0h
                      </Button>
                      <Button 
                        onClick={() => handleMmioWrite(mmioDemo ^ 0xFF)} 
                        variant="outline" 
                        size="sm"
                      >
                        XOR [addr], FFh
                      </Button>
                      <Button 
                        onClick={() => handleMmioWrite(mmioDemo << 1)} 
                        variant="outline" 
                        size="sm"
                      >
                        SHL [addr], 1
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="bg-muted p-4 rounded-lg">
                  <h4 className="font-semibold text-sm mb-2">Адреса: 0xFED00000</h4>
                  <div className="font-mono text-2xl text-center text-secondary">
                    0x{mmioDemo.toString(16).toUpperCase().padStart(2, '0')}
                  </div>
                  <div className="font-mono text-xs text-center text-muted-foreground mt-2">
                    {mmioDemo.toString(2).padStart(8, '0')}
                  </div>
                </div>
              </div>

              <div className="bg-background border border-border p-4 rounded">
                <h4 className="font-semibold text-sm mb-3">Візуалізація битів</h4>
                <div className="grid grid-cols-8 gap-2">
                  {Array.from({ length: 8 }, (_, i) => {
                    const bit = 7 - i;
                    const isSet = (mmioDemo >> bit) & 1;
                    return (
                      <div key={bit} className="text-center">
                        <div
                          className={`w-full aspect-square rounded-lg border-2 transition-all ${
                            isSet
                              ? 'bg-secondary border-secondary shadow-lg shadow-secondary/50'
                              : 'bg-muted border-border'
                          }`}
                        />
                        <div className="text-xs mt-1 text-muted-foreground">Bit {bit}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-secondary/10 border border-secondary/20 p-4 rounded">
                <h4 className="font-semibold text-sm mb-2 text-secondary">💡 Переваги MMIO</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Memory-Mapped I/O дозволяє використовувати всі інструкції роботи з пам'яттю, включаючи побітові операції (AND, OR, XOR), що неможливо з командами IN/OUT. Це робить код ефективнішим та гнучкішим.
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>Підтримка DMA (прямий доступ до пам'яті)</li>
                  <li>Можливість кешування для швидшого доступу</li>
                  <li>Атомарні операції для багатопоточності</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
