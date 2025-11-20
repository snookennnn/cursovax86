import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Cpu } from "lucide-react";

export const ArchitectureDiagram = () => {
  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-primary flex items-center gap-2">
          <Cpu className="w-6 h-6" />
          Архітектурні діаграми
        </CardTitle>
        <CardDescription>
          Візуальне представлення архітектури вводу-виводу x86
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="io-space" className="w-full">
          <TabsList className="grid grid-cols-2 lg:grid-cols-4 w-full">
            <TabsTrigger value="io-space">I/O адреси</TabsTrigger>
            <TabsTrigger value="lpt-structure">Структура LPT</TabsTrigger>
            <TabsTrigger value="pmio-mmio">PMIO vs MMIO</TabsTrigger>
            <TabsTrigger value="privilege">Привілеї</TabsTrigger>
          </TabsList>

          <TabsContent value="io-space" className="mt-4">
            <div className="bg-muted/30 p-4 rounded-lg">
              <pre className="text-xs overflow-x-auto">
{`
┌─────────────────────────────────────────────────────────┐
│           x86 I/O Address Space (64KB)                  │
│                                                         │
│  0x0000 ┌─────────────────────────────────────┐        │
│         │  DMA Controller                      │        │
│  0x0020 ├─────────────────────────────────────┤        │
│         │  Interrupt Controllers (8259)        │        │
│  0x0040 ├─────────────────────────────────────┤        │
│         │  Timer (8253/8254)                   │        │
│  0x0060 ├─────────────────────────────────────┤        │
│         │  Keyboard Controller                 │        │
│  0x0070 ├─────────────────────────────────────┤        │
│         │  Real Time Clock (RTC)               │        │
│  0x0080 ├─────────────────────────────────────┤        │
│         │  DMA Page Registers                  │        │
│  0x00A0 ├─────────────────────────────────────┤        │
│         │  Interrupt Controller (Slave)        │        │
│  0x00C0 ├─────────────────────────────────────┤        │
│         │  DMA Controller (2)                  │        │
│  0x0170 ├─────────────────────────────────────┤        │
│         │  IDE Secondary                       │        │
│  0x01F0 ├─────────────────────────────────────┤        │
│         │  IDE Primary                         │        │
│  0x0278 ├─────────────────────────────────────┤        │
│         │  LPT2 (Parallel Port 2)              │        │
│  0x02F8 ├─────────────────────────────────────┤        │
│         │  COM2 (Serial Port 2)                │        │
│  0x0378 ├─────────────────────────────────────┤ ◄────  │
│         │  LPT1 (Parallel Port 1)    ← Target │        │
│  0x03BC ├─────────────────────────────────────┤        │
│         │  LPT3 (Monochrome Card)              │        │
│  0x03D0 ├─────────────────────────────────────┤        │
│         │  VGA/Graphics Controller             │        │
│  0x03F8 ├─────────────────────────────────────┤        │
│         │  COM1 (Serial Port 1)                │        │
│         │                                      │        │
│  0xFFFF └─────────────────────────────────────┘        │
└─────────────────────────────────────────────────────────┘
`}
              </pre>
            </div>
          </TabsContent>

          <TabsContent value="lpt-structure" className="mt-4">
            <div className="bg-muted/30 p-4 rounded-lg">
              <pre className="text-xs overflow-x-auto">
{`
┌──────────────────────────────────────────────────────────┐
│                LPT Port Structure                        │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Data Port    │  │ Status Port  │  │ Control Port │  │
│  │   0x378      │  │   0x379      │  │   0x37A      │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│         │                  │                  │         │
│         │                  │                  │         │
│         ▼                  ▼                  ▼         │
│   ┌──────────┐      ┌──────────┐      ┌──────────┐    │
│   │  D7-D0   │      │  S7-S3   │      │  C3-C0   │    │
│   │ 8 bits   │      │ 5 bits   │      │ 4 bits   │    │
│   │ R/W      │      │ R/O      │      │ R/W      │    │
│   └──────────┘      └──────────┘      └──────────┘    │
│         │                  │                  │         │
│         │                  │                  │         │
│         ▼                  ▼                  ▼         │
│   ┌──────────────────────────────────────────────────┐ │
│   │          DB-25 Connector (Pins)                  │ │
│   ├──────────────────────────────────────────────────┤ │
│   │ Data:    Pins 2-9    (D0-D7)                     │ │
│   │ Status:  Pins 10-13,15 (S3-S7)                   │ │
│   │ Control: Pins 1,14,16,17 (C0-C3)                 │ │
│   │ Ground:  Pins 18-25                              │ │
│   └──────────────────────────────────────────────────┘ │
│                                                          │
│  Data Flow:                                              │
│  CPU ─[OUT]→ Data Port ──→ Hardware Device              │
│  CPU ←[IN]─ Status Port ←─ Hardware Device              │
│  CPU ─[OUT]→ Control Port ─→ Hardware Device            │
│                                                          │
└──────────────────────────────────────────────────────────┘
`}
              </pre>
            </div>
          </TabsContent>

          <TabsContent value="pmio-mmio" className="mt-4">
            <div className="bg-muted/30 p-4 rounded-lg">
              <pre className="text-xs overflow-x-auto">
{`
┌────────────────────────────────────────────────────────────┐
│        Port-Mapped I/O (PMIO) vs Memory-Mapped I/O (MMIO) │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  PMIO (x86 Parallel Port):                                │
│  ┌──────────┐                                             │
│  │   CPU    │                                             │
│  └────┬─────┘                                             │
│       │                                                   │
│       │ IN/OUT                                            │
│       │ інструкції                                        │
│       ▼                                                   │
│  ┌────────────────┐      64KB I/O                        │
│  │  I/O Address   │◄──── простір                         │
│  │  Space (64KB)  │      (0x0000-0xFFFF)                 │
│  └───────┬────────┘                                       │
│          │                                                │
│          ▼                                                │
│     ┌─────────┐                                           │
│     │ LPT Port│                                           │
│     │ 0x378   │                                           │
│     └─────────┘                                           │
│                                                            │
│  Переваги PMIO:                                           │
│  • Окремий адресний простір                              │
│  • Спеціальні інструкції (IN/OUT)                        │
│  • Не конфліктує з пам'яттю                              │
│  • Швидкий доступ                                         │
│                                                            │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  MMIO (Modern Devices):                                   │
│  ┌──────────┐                                             │
│  │   CPU    │                                             │
│  └────┬─────┘                                             │
│       │                                                   │
│       │ MOV/LEA                                           │
│       │ інструкції                                        │
│       ▼                                                   │
│  ┌────────────────┐      Physical                        │
│  │ Memory Address │◄──── Memory                          │
│  │  Space (4GB+)  │                                       │
│  └───────┬────────┘                                       │
│          │                                                │
│          ▼                                                │
│   ┌─────────────┐                                         │
│   │   Device    │                                         │
│   │   Registers │                                         │
│   └─────────────┘                                         │
│                                                            │
│  Переваги MMIO:                                           │
│  • Єдиний адресний простір                               │
│  • Звичайні інструкції доступу до пам'яті                │
│  • Підтримка кешування                                   │
│  • Більший адресний простір                              │
│                                                            │
└────────────────────────────────────────────────────────────┘
`}
              </pre>
            </div>
          </TabsContent>

          <TabsContent value="privilege" className="mt-4">
            <div className="bg-muted/30 p-4 rounded-lg">
              <pre className="text-xs overflow-x-auto">
{`
┌──────────────────────────────────────────────────────┐
│         x86 Protection Rings & I/O Access            │
├──────────────────────────────────────────────────────┤
│                                                      │
│                  ┌──────────┐                        │
│                  │  Ring 0  │ ◄─ Kernel Mode         │
│                  │  Kernel  │    IOPL = 0            │
│                  └─────┬────┘    Full I/O Access     │
│                        │                             │
│              ┌─────────┴─────────┐                   │
│              │      Ring 1       │ ◄─ Device Drivers │
│              │   Device Drivers  │    IOPL = 1       │
│              └─────────┬─────────┘                   │
│                        │                             │
│              ┌─────────┴─────────┐                   │
│              │      Ring 2       │ ◄─ Services       │
│              │     Services      │    IOPL = 2       │
│              └─────────┬─────────┘                   │
│                        │                             │
│              ┌─────────┴─────────┐                   │
│              │      Ring 3       │ ◄─ User Mode      │
│              │   Applications    │    IOPL = 3       │
│              └───────────────────┘    Limited Access │
│                                                      │
├──────────────────────────────────────────────────────┤
│                                                      │
│  I/O Permission Levels (IOPL):                      │
│                                                      │
│  Ring 0 (Kernel):                                   │
│    ✓ Прямий доступ до портів (IN/OUT)              │
│    ✓ Зміна IOPL                                     │
│    ✓ Виконання привілейованих інструкцій           │
│                                                      │
│  Ring 3 (User):                                     │
│    ✗ Заборонені IN/OUT без дозволу                 │
│    ✓ Системні виклики (syscall)                    │
│    ✓ Доступ через драйвери                         │
│                                                      │
│  Обхід обмежень:                                    │
│  ┌────────────┐        ┌────────────┐              │
│  │  User App  │─syscall→│   Kernel   │              │
│  │  (Ring 3)  │◄───────│  (Ring 0)  │              │
│  └────────────┘  return └──────┬─────┘              │
│                                 │                    │
│                                 ▼                    │
│                          ┌──────────┐               │
│                          │ Hardware │               │
│                          └──────────┘               │
│                                                      │
│  Linux: ioperm(), iopl() syscalls                   │
│  Windows: Kernel drivers only                       │
│  DOS: Direct access (Ring 0 == Ring 3)              │
│                                                      │
└──────────────────────────────────────────────────────┘
`}
              </pre>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
