import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LedIndicator } from "./LedIndicator";
import { PortControl } from "./PortControl";
import { ConsoleLog } from "./ConsoleLog";
import { AnimationControl } from "./AnimationControl";
import { TrafficLight } from "./devices/TrafficLight";
import { ButtonInput } from "./devices/ButtonInput";
import { StepperMotor } from "./devices/StepperMotor";
import { LcdDisplay } from "./devices/LcdDisplay";
import { AssemblyEditor } from "./AssemblyEditor";
import { AssemblyLibrary } from "./AssemblyLibrary";
import { PrivilegeLevels } from "./PrivilegeLevels";
import { LptPortComplete } from "./LptPortComplete";
import { PortVisualization } from "./PortVisualization";
import { ProgramManager } from "./ProgramManager";
import { CodeAnalyzer } from "./CodeAnalyzer";
import { InteractiveTutorial } from "./InteractiveTutorial";
import { PerformanceProfiler } from "./PerformanceProfiler";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import { PmioMmioComparison } from "./PmioMmioComparison";
import { IrqDmaVisualization } from "./IrqDmaVisualization";
import { HardwareSchematic } from "./HardwareSchematic";
import { CodeExamplesReal } from "./CodeExamplesReal";
import { Cpu, Zap, Activity } from "lucide-react";

export interface LogEntry {
  timestamp: string;
  operation: "IN" | "OUT";
  port: string;
  value: number;
  binary: string;
}

export const PortSimulator = () => {
  const [lptPort, setLptPort] = useState<number>(0x00);
  const [lptStatusPort, setLptStatusPort] = useState<number>(0xD8); // Default status
  const [lptControlPort, setLptControlPort] = useState<number>(0x0C); // Default control
  const [comPort, setComPort] = useState<number>(0x00);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [activePort, setActivePort] = useState<"LPT" | "COM">("LPT");
  const [isAnimating, setIsAnimating] = useState(false);
  const animationRef = useRef<number | null>(null);

  const addLog = (operation: "IN" | "OUT", port: string, value: number) => {
    const now = new Date();
    const timestamp = now.toLocaleTimeString("uk-UA", { 
      hour12: false, 
      hour: "2-digit", 
      minute: "2-digit", 
      second: "2-digit"
    }) + `.${now.getMilliseconds().toString().padStart(3, "0")}`;
    const binary = value.toString(2).padStart(8, "0");
    
    setLogs(prev => [
      { timestamp, operation, port, value, binary },
      ...prev.slice(0, 49)
    ]);
  };

  const writePort = (portType: "LPT" | "COM", value: number) => {
    if (portType === "LPT") {
      setLptPort(value);
      addLog("OUT", "0x378 (LPT1)", value);
    } else {
      setComPort(value);
      addLog("OUT", "0x3F8 (COM1)", value);
    }
  };

  const readPort = (portType: "LPT" | "COM") => {
    const value = portType === "LPT" ? lptPort : comPort;
    const port = portType === "LPT" ? "0x378 (LPT1)" : "0x3F8 (COM1)";
    addLog("IN", port, value);
    return value;
  };

  const toggleBit = (portType: "LPT" | "COM", bit: number) => {
    if (portType === "LPT") {
      const newValue = lptPort ^ (1 << bit);
      writePort("LPT", newValue);
    } else {
      const newValue = comPort ^ (1 << bit);
      writePort("COM", newValue);
    }
  };

  const startAnimation = (pattern: string) => {
    stopAnimation();
    setIsAnimating(true);
    
    const patterns: { [key: string]: number[] } = {
      running: [0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80],
      bounce: [0x01, 0x02, 0x04, 0x08, 0x10, 0x20, 0x40, 0x80, 0x40, 0x20, 0x10, 0x08, 0x04, 0x02],
      blink: [0xFF, 0x00],
      knight: [0x18, 0x3C, 0x7E, 0xFF, 0x7E, 0x3C, 0x18],
      traffic: [0x01, 0x03, 0x04],
      binary: Array.from({ length: 256 }, (_, i) => i),
      alternate: [0xAA, 0x55],
      wave: [0x01, 0x03, 0x07, 0x0F, 0x1F, 0x3F, 0x7F, 0xFF, 0xFE, 0xFC, 0xF8, 0xF0, 0xE0, 0xC0, 0x80]
    };

    const sequence = patterns[pattern] || patterns.running;
    let index = 0;

    const animate = () => {
      writePort(activePort, sequence[index]);
      index = (index + 1) % sequence.length;
      animationRef.current = window.setTimeout(animate, 200);
    };

    animate();
  };

  const stopAnimation = () => {
    if (animationRef.current) {
      clearTimeout(animationRef.current);
      animationRef.current = null;
    }
    setIsAnimating(false);
  };

  const exportLogs = () => {
    const logsText = logs.map(log => 
      `${log.timestamp} | ${log.operation} | ${log.port} | 0x${log.value.toString(16).padStart(2, '0').toUpperCase()} | ${log.binary}`
    ).join('\n');
    
    const blob = new Blob([logsText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `port-logs-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    addLog("IN", "System initialized", 0);
    return () => stopAnimation();
  }, []);

  return (
    <div className="min-h-screen p-6 scanline">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-primary mb-2 flex items-center gap-3">
              <Cpu className="w-10 h-10" />
              x86 I/O Port Simulator
            </h1>
            <p className="text-muted-foreground">
              Симуляція програмування портів введення-виведення (LPT/COM)
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="text-primary border-primary">
              <Activity className="w-4 h-4 mr-2 animate-pulse-glow" />
              System Active
            </Badge>
          </div>
        </div>

        <Tabs defaultValue="lpt" className="w-full" onValueChange={(v) => setActivePort(v as "LPT" | "COM")}>
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="lpt" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Zap className="w-4 h-4 mr-2" />
              Паралельний порт (LPT)
            </TabsTrigger>
            <TabsTrigger value="com" className="data-[state=active]:bg-secondary data-[state=active]:text-primary-foreground">
              <Activity className="w-4 h-4 mr-2" />
              Послідовний порт (COM)
            </TabsTrigger>
          </TabsList>

          <TabsContent value="lpt" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-primary">LED Індикатори (D0-D7)</CardTitle>
                  <CardDescription>Порт 0x378 (LPT1 Data Port)</CardDescription>
                </CardHeader>
                <CardContent>
                  <LedIndicator value={lptPort} onToggleBit={(bit) => toggleBit("LPT", bit)} />
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-primary">Керування портом</CardTitle>
                  <CardDescription>IN/OUT операції</CardDescription>
                </CardHeader>
                <CardContent>
                  <PortControl
                    currentValue={lptPort}
                    onWrite={(val) => writePort("LPT", val)}
                    onRead={() => readPort("LPT")}
                    portName="LPT1"
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="com" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-secondary">LED Індикатори (D0-D7)</CardTitle>
                  <CardDescription>Порт 0x3F8 (COM1 Data Port)</CardDescription>
                </CardHeader>
                <CardContent>
                  <LedIndicator value={comPort} onToggleBit={(bit) => toggleBit("COM", bit)} color="secondary" />
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-secondary">Керування портом</CardTitle>
                  <CardDescription>IN/OUT операції</CardDescription>
                </CardHeader>
                <CardContent>
                  <PortControl
                    currentValue={comPort}
                    onWrite={(val) => writePort("COM", val)}
                    onRead={() => readPort("COM")}
                    portName="COM1"
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PortVisualization 
            dataPort={lptPort}
            statusPort={lptStatusPort}
            controlPort={lptControlPort}
          />
          <AnimationControl 
            isAnimating={isAnimating}
            onStart={startAnimation}
            onStop={stopAnimation}
          />
        </div>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-primary flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Віртуальні пристрої
            </CardTitle>
            <CardDescription>
              Повний ланцюжок: від інструкцій IN/OUT до реальної реакції пристроїв
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="leds" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="leds">💡 Біжучий вогник</TabsTrigger>
                <TabsTrigger value="traffic">🚦 Світлофор</TabsTrigger>
                <TabsTrigger value="buttons">🔘 Кнопки</TabsTrigger>
                <TabsTrigger value="stepper">⚙️ Двигун</TabsTrigger>
                <TabsTrigger value="lcd">📟 LCD</TabsTrigger>
              </TabsList>

              <TabsContent value="leds" className="space-y-4">
                <div className="p-4 bg-muted/30 rounded-lg space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Біжучий вогник (LED Running)</h3>
                    <Badge variant="outline">D0-D7</Badge>
                  </div>
                  <LedIndicator value={lptPort} onToggleBit={(bit) => toggleBit("LPT", bit)} />
                  <div className="grid grid-cols-2 gap-2">
                    <Button onClick={() => writePort("LPT", 0x01)} variant="outline" size="sm">
                      Біт 0 (0x01)
                    </Button>
                    <Button onClick={() => writePort("LPT", 0x80)} variant="outline" size="sm">
                      Біт 7 (0x80)
                    </Button>
                    <Button onClick={() => writePort("LPT", 0xFF)} variant="outline" size="sm">
                      Всі ON (0xFF)
                    </Button>
                    <Button onClick={() => writePort("LPT", 0x00)} variant="outline" size="sm">
                      Всі OFF (0x00)
                    </Button>
                  </div>
                  <AnimationControl 
                    isAnimating={isAnimating}
                    onStart={startAnimation}
                    onStop={stopAnimation}
                  />
                </div>
              </TabsContent>

              <TabsContent value="traffic" className="space-y-4">
                <TrafficLight 
                  value={lptPort & 0x07}
                  onValueChange={(val) => writePort("LPT", (lptPort & 0xF8) | val)}
                />
              </TabsContent>

              <TabsContent value="buttons" className="space-y-4">
                <ButtonInput
                  value={lptStatusPort & 0x0F}
                  onValueChange={(val) => {
                    const newStatus = (lptStatusPort & 0xF0) | (val & 0x0F);
                    setLptStatusPort(newStatus);
                    addLog("IN", "0x379 (LPT Status)", newStatus);
                  }}
                />
              </TabsContent>

              <TabsContent value="stepper" className="space-y-4">
                <StepperMotor
                  value={lptPort & 0x0F}
                  onValueChange={(val) => writePort("LPT", (lptPort & 0xF0) | val)}
                />
              </TabsContent>

              <TabsContent value="lcd" className="space-y-4">
                <LcdDisplay
                  value={lptPort}
                  onValueChange={(val) => writePort("LPT", val)}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6">
          <ConsoleLog logs={logs} onClear={() => setLogs([])} onExport={exportLogs} />
        </div>

        <Tabs defaultValue="assembly" className="w-full">
          <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8 text-xs">
            <TabsTrigger value="assembly">⚡ Assembly</TabsTrigger>
            <TabsTrigger value="architecture">🏗️ Архітектура</TabsTrigger>
            <TabsTrigger value="lpt-full">📟 LPT Повний</TabsTrigger>
            <TabsTrigger value="pmio-mmio">🔄 PMIO/MMIO</TabsTrigger>
            <TabsTrigger value="privileges">🛡️ Привілеї</TabsTrigger>
            <TabsTrigger value="irq-dma">⚡ IRQ/DMA</TabsTrigger>
            <TabsTrigger value="hardware">🔌 Схеми</TabsTrigger>
            <TabsTrigger value="code">💻 Реальний код</TabsTrigger>
          </TabsList>

          <TabsContent value="assembly" className="space-y-6">
            <Tabs defaultValue="editor" className="w-full">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="editor" className="gap-2">
                  <Cpu className="w-4 h-4" />
                  Редактор
                </TabsTrigger>
                <TabsTrigger value="library" className="gap-2 text-xs">
                  📚 Бібліотека
                </TabsTrigger>
                <TabsTrigger value="tutorial" className="gap-2 text-xs">
                  🎓 Туторіали
                </TabsTrigger>
                <TabsTrigger value="manager" className="gap-2 text-xs">
                  💾 Менеджер
                </TabsTrigger>
                <TabsTrigger value="analyzer" className="gap-2 text-xs">
                  ✓ Аналізатор
                </TabsTrigger>
                <TabsTrigger value="profiler" className="gap-2 text-xs">
                  📊 Профіль
                </TabsTrigger>
              </TabsList>

              <TabsContent value="editor" className="space-y-4 mt-4">
                <AssemblyEditor
                  onPortWrite={(port, val) => {
                    if (port === 0x378) {
                      writePort("LPT", val);
                    } else if (port === 0x37A) {
                      setLptControlPort(val);
                      addLog("OUT", "0x37A (LPT Control)", val);
                    } else if (port === 0x3F8) {
                      writePort("COM", val);
                    }
                  }}
                  onPortRead={(port) => {
                    if (port === 0x378) {
                      return readPort("LPT");
                    } else if (port === 0x379) {
                      addLog("IN", "0x379 (LPT Status)", lptStatusPort);
                      return lptStatusPort;
                    } else if (port === 0x37A) {
                      return lptControlPort;
                    } else if (port === 0x3F8) {
                      return readPort("COM");
                    }
                    return 0;
                  }}
                />
              </TabsContent>

              <TabsContent value="library" className="space-y-4 mt-4">
                <AssemblyLibrary onLoadProgram={(code) => {}} />
              </TabsContent>

              <TabsContent value="tutorial" className="space-y-4 mt-4">
                <InteractiveTutorial onLoadCode={(code) => {}} />
              </TabsContent>

              <TabsContent value="manager" className="space-y-4 mt-4">
                <ProgramManager
                  currentCode=""
                  onLoadProgram={(code) => {}}
                />
              </TabsContent>

              <TabsContent value="analyzer" className="space-y-4 mt-4">
                <CodeAnalyzer code="" />
              </TabsContent>

              <TabsContent value="profiler" className="space-y-4 mt-4">
                <PerformanceProfiler
                  executionHistory={[]}
                  state={null}
                />
              </TabsContent>
            </Tabs>
          </TabsContent>

          <TabsContent value="architecture" className="space-y-6">
            <ArchitectureDiagram />
          </TabsContent>

          <TabsContent value="lpt-full" className="space-y-6">
            <LptPortComplete
              dataPort={lptPort}
              statusPort={lptStatusPort}
              controlPort={lptControlPort}
              onDataWrite={(val) => writePort("LPT", val)}
              onControlWrite={(val) => {
                setLptControlPort(val);
                addLog("OUT", "0x37A (LPT Control)", val);
              }}
            />
          </TabsContent>

          <TabsContent value="pmio-mmio" className="space-y-6">
            <PmioMmioComparison />
          </TabsContent>

          <TabsContent value="privileges" className="space-y-6">
            <PrivilegeLevels />
          </TabsContent>

          <TabsContent value="irq-dma" className="space-y-6">
            <IrqDmaVisualization />
          </TabsContent>

          <TabsContent value="hardware" className="space-y-6">
            <HardwareSchematic />
          </TabsContent>

          <TabsContent value="code" className="space-y-6">
            <CodeExamplesReal />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
