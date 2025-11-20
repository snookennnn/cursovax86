import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Zap, Database, Info, Play, Pause, RotateCcw } from "lucide-react";

export const IrqDmaVisualization = () => {
  const [irqActive, setIrqActive] = useState(false);
  const [irqNumber, setIrqNumber] = useState(7);
  const [dmaActive, setDmaActive] = useState(false);
  const [dmaProgress, setDmaProgress] = useState(0);
  const [cpuState, setCpuState] = useState<"normal" | "interrupt" | "isr">("normal");
  const [timeline, setTimeline] = useState<string[]>([]);

  // Симуляція IRQ
  const triggerIRQ = (irq: number) => {
    setIrqNumber(irq);
    setIrqActive(true);
    setCpuState("interrupt");
    setTimeline(prev => [...prev, `⚡ IRQ ${irq} triggered`]);

    setTimeout(() => {
      setCpuState("isr");
      setTimeline(prev => [...prev, `🔧 Entering ISR for IRQ ${irq}`]);
    }, 500);

    setTimeout(() => {
      setCpuState("normal");
      setIrqActive(false);
      setTimeline(prev => [...prev, `✓ ISR completed, return to normal`]);
    }, 2000);
  };

  // Симуляція DMA
  const triggerDMA = () => {
    setDmaActive(true);
    setDmaProgress(0);
    setTimeline(prev => [...prev, `🚀 DMA transfer started`]);

    const interval = setInterval(() => {
      setDmaProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setDmaActive(false);
          setTimeline(prevTime => [...prevTime, `✓ DMA transfer complete (1024 bytes)`]);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const resetSimulation = () => {
    setIrqActive(false);
    setDmaActive(false);
    setDmaProgress(0);
    setCpuState("normal");
    setTimeline([]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">IRQ та DMA: Інтерактивна візуалізація</h2>
        <p className="text-muted-foreground">
          Розуміння механізмів переривань (IRQ) та прямого доступу до пам'яті (DMA)
        </p>
      </div>

      <Tabs defaultValue="irq" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="irq">IRQ (Переривання)</TabsTrigger>
          <TabsTrigger value="dma">DMA (Прямий доступ)</TabsTrigger>
        </TabsList>

        {/* IRQ Tab */}
        <TabsContent value="irq" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  Симуляція IRQ
                </CardTitle>
                <CardDescription>Натисніть на пристрій для генерації переривання</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Button
                    onClick={() => triggerIRQ(7)}
                    disabled={irqActive}
                    className="w-full"
                    variant="outline"
                  >
                    IRQ 7 - LPT1 (0x378)
                  </Button>
                  <Button
                    onClick={() => triggerIRQ(5)}
                    disabled={irqActive}
                    className="w-full"
                    variant="outline"
                  >
                    IRQ 5 - LPT2 (0x278)
                  </Button>
                  <Button
                    onClick={() => triggerIRQ(4)}
                    disabled={irqActive}
                    className="w-full"
                    variant="outline"
                  >
                    IRQ 4 - COM1 (0x3F8)
                  </Button>
                  <Button
                    onClick={() => triggerIRQ(3)}
                    disabled={irqActive}
                    className="w-full"
                    variant="outline"
                  >
                    IRQ 3 - COM2 (0x2F8)
                  </Button>
                </div>

                <Button onClick={resetSimulation} variant="secondary" className="w-full">
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Скинути
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Стан процесора</CardTitle>
                <CardDescription>Поточний режим виконання CPU</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-center h-32 bg-muted rounded-lg relative overflow-hidden">
                  {cpuState === "normal" && (
                    <div className="text-center">
                      <div className="text-4xl mb-2">⚙️</div>
                      <Badge variant="secondary">Normal Execution</Badge>
                      <p className="text-sm text-muted-foreground mt-2">Виконується код програми</p>
                    </div>
                  )}
                  {cpuState === "interrupt" && (
                    <div className="text-center animate-pulse">
                      <div className="text-4xl mb-2">⚡</div>
                      <Badge className="bg-yellow-500">IRQ Detected!</Badge>
                      <p className="text-sm text-muted-foreground mt-2">Збереження контексту...</p>
                    </div>
                  )}
                  {cpuState === "isr" && (
                    <div className="text-center">
                      <div className="text-4xl mb-2">🔧</div>
                      <Badge className="bg-blue-500">In ISR</Badge>
                      <p className="text-sm text-muted-foreground mt-2">Обробка переривання</p>
                    </div>
                  )}
                </div>

                {irqActive && (
                  <Alert>
                    <Zap className="h-4 w-4" />
                    <AlertDescription>
                      IRQ {irqNumber} активне - CPU обробляє переривання
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Таблиця векторів переривань (IVT/IDT)</CardTitle>
              <CardDescription>IRQ маршрутизація для LPT та COM портів</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">IRQ</th>
                      <th className="text-left p-2">Пристрій</th>
                      <th className="text-left p-2">Адреса порту</th>
                      <th className="text-left p-2">Вектор</th>
                      <th className="text-left p-2">Пріоритет</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className={`border-b ${irqNumber === 3 && irqActive ? 'bg-yellow-100 dark:bg-yellow-900/20' : ''}`}>
                      <td className="p-2"><Badge variant="outline">IRQ 3</Badge></td>
                      <td className="p-2">COM2 (Serial)</td>
                      <td className="p-2"><code>0x2F8-0x2FF</code></td>
                      <td className="p-2"><code>0x0B</code></td>
                      <td className="p-2">Середній</td>
                    </tr>
                    <tr className={`border-b ${irqNumber === 4 && irqActive ? 'bg-yellow-100 dark:bg-yellow-900/20' : ''}`}>
                      <td className="p-2"><Badge variant="outline">IRQ 4</Badge></td>
                      <td className="p-2">COM1 (Serial)</td>
                      <td className="p-2"><code>0x3F8-0x3FF</code></td>
                      <td className="p-2"><code>0x0C</code></td>
                      <td className="p-2">Середній</td>
                    </tr>
                    <tr className={`border-b ${irqNumber === 5 && irqActive ? 'bg-yellow-100 dark:bg-yellow-900/20' : ''}`}>
                      <td className="p-2"><Badge variant="outline">IRQ 5</Badge></td>
                      <td className="p-2">LPT2 (Parallel)</td>
                      <td className="p-2"><code>0x278-0x27A</code></td>
                      <td className="p-2"><code>0x0D</code></td>
                      <td className="p-2">Низький</td>
                    </tr>
                    <tr className={`border-b ${irqNumber === 7 && irqActive ? 'bg-yellow-100 dark:bg-yellow-900/20' : ''}`}>
                      <td className="p-2"><Badge variant="outline">IRQ 7</Badge></td>
                      <td className="p-2">LPT1 (Parallel)</td>
                      <td className="p-2"><code>0x378-0x37A</code></td>
                      <td className="p-2"><code>0x0F</code></td>
                      <td className="p-2">Низький</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <Alert className="mt-4">
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>Як це працює:</strong> Коли пристрій (LPT/COM) потребує уваги, він активує свою IRQ-лінію. 
                  Контролер переривань (8259 PIC або APIC) сигналізує CPU, який зберігає контекст та викликає ISR 
                  (Interrupt Service Routine) за відповідним вектором.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Послідовність обробки IRQ</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 font-mono text-sm bg-muted p-4 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs">1</div>
                  <span>Пристрій активує IRQ-лінію (наприклад, LPT1 → IRQ 7)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs">2</div>
                  <span>Контролер переривань (PIC/APIC) отримує сигнал</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs">3</div>
                  <span>CPU завершує поточну інструкцію</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs">4</div>
                  <span>Збереження EFLAGS, CS, EIP у стек</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs">5</div>
                  <span>Перехід до ISR за вектором (IDT[0x0F] для IRQ 7)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs">6</div>
                  <span>Виконання коду ISR (обробка даних, скидання IRQ)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs">7</div>
                  <span>EOI (End Of Interrupt) → PIC/APIC</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs">8</div>
                  <span>IRET - відновлення контексту, продовження програми</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* DMA Tab */}
        <TabsContent value="dma" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-blue-500" />
                  Симуляція DMA
                </CardTitle>
                <CardDescription>Передача даних без участі CPU</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  onClick={triggerDMA}
                  disabled={dmaActive}
                  className="w-full"
                  size="lg"
                >
                  {dmaActive ? (
                    <>
                      <Pause className="mr-2 h-4 w-4" />
                      Передача...
                    </>
                  ) : (
                    <>
                      <Play className="mr-2 h-4 w-4" />
                      Запустити DMA
                    </>
                  )}
                </Button>

                {dmaActive && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Прогрес передачі</span>
                      <span>{dmaProgress}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-4 overflow-hidden">
                      <div
                        className="bg-blue-500 h-full transition-all duration-200 flex items-center justify-center text-xs text-white"
                        style={{ width: `${dmaProgress}%` }}
                      >
                        {dmaProgress > 10 && `${dmaProgress}%`}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Передано: {Math.floor(dmaProgress * 10.24)} / 1024 байт
                    </p>
                  </div>
                )}

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    DMA контролер виконує передачу даних напряму між пристроєм та пам'яттю, 
                    звільняючи CPU для інших завдань
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>DMA Канали</CardTitle>
                <CardDescription>8-бітні та 16-бітні канали</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">8-біт DMA (Контролер 1)</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between p-2 bg-muted rounded">
                        <span>DMA 0</span>
                        <Badge variant="outline">Зарезервовано</Badge>
                      </div>
                      <div className="flex justify-between p-2 bg-muted rounded">
                        <span>DMA 1</span>
                        <Badge variant="secondary">Доступно</Badge>
                      </div>
                      <div className="flex justify-between p-2 bg-muted rounded">
                        <span>DMA 2</span>
                        <Badge variant="secondary">Floppy</Badge>
                      </div>
                      <div className="flex justify-between p-2 bg-muted rounded">
                        <span>DMA 3</span>
                        <Badge className={dmaActive ? "bg-blue-500" : ""}>
                          {dmaActive ? "LPT (активний)" : "LPT"}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">16-біт DMA (Контролер 2)</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between p-2 bg-muted rounded">
                        <span>DMA 4</span>
                        <Badge variant="outline">Каскад</Badge>
                      </div>
                      <div className="flex justify-between p-2 bg-muted rounded">
                        <span>DMA 5</span>
                        <Badge variant="secondary">Доступно</Badge>
                      </div>
                      <div className="flex justify-between p-2 bg-muted rounded">
                        <span>DMA 6</span>
                        <Badge variant="secondary">Доступно</Badge>
                      </div>
                      <div className="flex justify-between p-2 bg-muted rounded">
                        <span>DMA 7</span>
                        <Badge variant="secondary">Доступно</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Архітектура DMA</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-muted p-6 rounded-lg">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="text-center p-4 bg-background rounded border-2 border-primary">
                    <div className="text-2xl mb-2">💾</div>
                    <div className="font-semibold">Пристрій I/O</div>
                    <div className="text-xs text-muted-foreground">LPT / COM</div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="h-0.5 w-16 bg-primary"></div>
                    <div className="text-xs">DMA Request</div>
                    <div className="h-0.5 w-16 bg-primary"></div>
                  </div>

                  <div className="text-center p-4 bg-background rounded border-2 border-blue-500">
                    <div className="text-2xl mb-2">🎛️</div>
                    <div className="font-semibold">DMA Контролер</div>
                    <div className="text-xs text-muted-foreground">8237 / DMAC</div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="h-0.5 w-16 bg-blue-500"></div>
                    <div className="text-xs">Прямий доступ</div>
                    <div className="h-0.5 w-16 bg-blue-500"></div>
                  </div>

                  <div className="text-center p-4 bg-background rounded border-2 border-green-500">
                    <div className="text-2xl mb-2">🧠</div>
                    <div className="font-semibold">Пам'ять RAM</div>
                    <div className="text-xs text-muted-foreground">Буфер даних</div>
                  </div>
                </div>

                <div className="mt-6 text-center text-sm text-muted-foreground">
                  CPU звільнений для інших завдань під час передачі ⚡
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Переваги DMA</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div>✓ CPU не займається передачею</div>
                    <div>✓ Висока швидкість передачі</div>
                    <div>✓ Зменшення навантаження на CPU</div>
                    <div>✓ Ефективність для великих обсягів</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Обмеження DMA</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div>✗ Обмеження 16 МБ (ISA DMA)</div>
                    <div>✗ Потрібна ініціалізація каналу</div>
                    <div>✗ Конфлікти каналів</div>
                    <div>✗ Складність налаштування</div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Timeline */}
      {timeline.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Таймлайн подій</CardTitle>
            <CardDescription>Хронологія операцій IRQ та DMA</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 font-mono text-sm max-h-64 overflow-y-auto bg-muted p-4 rounded-lg">
              {timeline.map((event, idx) => (
                <div key={idx} className="text-muted-foreground">
                  <span className="text-primary">[{idx}]</span> {event}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};