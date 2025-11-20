import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle2, XCircle, Info, Cpu, MemoryStick } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export const PmioMmioComparison = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">PMIO vs MMIO: Порівняння архітектур</h2>
        <p className="text-muted-foreground">
          Port-Mapped I/O та Memory-Mapped I/O - два підходи до доступу пристроїв введення-виведення
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* PMIO Card */}
        <Card className="border-2 border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="h-5 w-5 text-primary" />
              PMIO (Port-Mapped I/O)
            </CardTitle>
            <CardDescription>Окремий адресний простір для I/O</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted p-4 rounded-lg">
              <div className="font-mono text-sm space-y-2">
                <div className="text-primary font-semibold">Інструкції:</div>
                <div><code>IN AL, 0x378</code> - читання з порту</div>
                <div><code>OUT 0x378, AL</code> - запис у порт</div>
                <div><code>INS/OUTS</code> - блокові операції</div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                Переваги
              </h4>
              <ul className="space-y-1 text-sm">
                <li>• Окремий адресний простір (не конфліктує з RAM)</li>
                <li>• Менший розмір адреси (16 біт = 64K портів)</li>
                <li>• Спеціалізовані інструкції CPU</li>
                <li>• Історична сумісність з x86</li>
                <li>• Захист на рівні кілець привілеїв (IOPL)</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" />
                Недоліки
              </h4>
              <ul className="space-y-1 text-sm">
                <li>• Обмеження 64K портів (фактично 0-3FFh)</li>
                <li>• Не переноситься на інші архітектури</li>
                <li>• Спеціальні інструкції (IN/OUT)</li>
                <li>• Повільніше на сучасному залізі</li>
              </ul>
            </div>

            <Badge className="w-full justify-center">Використовується в x86/x64</Badge>
          </CardContent>
        </Card>

        {/* MMIO Card */}
        <Card className="border-2 border-blue-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MemoryStick className="h-5 w-5 text-blue-500" />
              MMIO (Memory-Mapped I/O)
            </CardTitle>
            <CardDescription>Пристрої відображені в адресний простір пам'яті</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted p-4 rounded-lg">
              <div className="font-mono text-sm space-y-2">
                <div className="text-blue-500 font-semibold">Інструкції:</div>
                <div><code>MOV EAX, [0xFEDC0000]</code> - читання</div>
                <div><code>MOV [0xFEDC0000], EAX</code> - запис</div>
                <div>Звичайні команди роботи з пам'яттю</div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                Переваги
              </h4>
              <ul className="space-y-1 text-sm">
                <li>• Великий адресний простір (4GB/64GB+)</li>
                <li>• Універсальність - працює на всіх архітектурах</li>
                <li>• Звичайні інструкції MOV, AND, OR</li>
                <li>• DMA-friendly</li>
                <li>• Кращий для PCI/PCIe пристроїв</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" />
                Недоліки
              </h4>
              <ul className="space-y-1 text-sm">
                <li>• Займає адресний простір пам'яті</li>
                <li>• Потрібне мапування (ioremap в Linux)</li>
                <li>• Складніше налаштування</li>
                <li>• Можливі конфлікти адрес з RAM</li>
              </ul>
            </div>

            <Badge variant="secondary" className="w-full justify-center bg-blue-500 text-white">ARM, RISC-V, сучасні PCI/PCIe</Badge>
          </CardContent>
        </Card>
      </div>

      {/* Comparison Table */}
      <Card>
        <CardHeader>
          <CardTitle>Порівняльна таблиця</CardTitle>
          <CardDescription>Детальне порівняння характеристик PMIO та MMIO</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2">
                  <th className="text-left p-3 font-semibold">Характеристика</th>
                  <th className="text-left p-3 font-semibold">PMIO</th>
                  <th className="text-left p-3 font-semibold">MMIO</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="p-3 font-medium">Адресний простір</td>
                  <td className="p-3">Окремий (0-FFFFh, 64K)</td>
                  <td className="p-3">Спільний з RAM (4GB-64GB+)</td>
                </tr>
                <tr className="border-b bg-muted/50">
                  <td className="p-3 font-medium">Інструкції CPU</td>
                  <td className="p-3"><code>IN, OUT, INS, OUTS</code></td>
                  <td className="p-3"><code>MOV, AND, OR, XOR</code></td>
                </tr>
                <tr className="border-b">
                  <td className="p-3 font-medium">Архітектури</td>
                  <td className="p-3">x86, x86-64</td>
                  <td className="p-3">Всі (x86, ARM, RISC-V, etc.)</td>
                </tr>
                <tr className="border-b bg-muted/50">
                  <td className="p-3 font-medium">Швидкість</td>
                  <td className="p-3">Повільніше (legacy)</td>
                  <td className="p-3">Швидше (сучасне)</td>
                </tr>
                <tr className="border-b">
                  <td className="p-3 font-medium">Розмір передачі</td>
                  <td className="p-3">8, 16, 32 біт</td>
                  <td className="p-3">8, 16, 32, 64 біт</td>
                </tr>
                <tr className="border-b bg-muted/50">
                  <td className="p-3 font-medium">Захист</td>
                  <td className="p-3">IOPL біти в EFLAGS</td>
                  <td className="p-3">Page-level (MMU)</td>
                </tr>
                <tr className="border-b">
                  <td className="p-3 font-medium">DMA</td>
                  <td className="p-3">Підтримується</td>
                  <td className="p-3">Оптимально</td>
                </tr>
                <tr className="border-b bg-muted/50">
                  <td className="p-3 font-medium">Типові пристрої</td>
                  <td className="p-3">LPT, COM, ISA</td>
                  <td className="p-3">PCI, PCIe, GPU, Network</td>
                </tr>
                <tr className="border-b">
                  <td className="p-3 font-medium">Кешування</td>
                  <td className="p-3">Не кешується</td>
                  <td className="p-3">Керується через MTRRs/PAT</td>
                </tr>
                <tr className="border-b bg-muted/50">
                  <td className="p-3 font-medium">Складність</td>
                  <td className="p-3">Простіше (прямий доступ)</td>
                  <td className="p-3">Потрібне мапування</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Use Cases */}
      <Tabs defaultValue="pmio-cases" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="pmio-cases">Коли використовувати PMIO</TabsTrigger>
          <TabsTrigger value="mmio-cases">Коли використовувати MMIO</TabsTrigger>
        </TabsList>

        <TabsContent value="pmio-cases" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Випадки використання PMIO</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  Ідеально підходить для:
                </h4>
                <ul className="space-y-2 text-sm ml-6">
                  <li>• <strong>Legacy пристрої:</strong> LPT (0x378), COM (0x3F8), PS/2 клавіатура (0x60)</li>
                  <li>• <strong>ISA шина:</strong> Старі звукові карти, мережеві адаптери</li>
                  <li>• <strong>Прості контролери:</strong> PIC 8259, PIT 8254, RTC</li>
                  <li>• <strong>Embedded x86:</strong> Промислові контролери з реальним часом</li>
                  <li>• <strong>Швидкий доступ:</strong> Коли потрібен прямий доступ без трансляції адрес</li>
                </ul>
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>Приклад:</strong> LPT-порт використовує PMIO (0x378-0x37A), оскільки це legacy пристрій 
                  з обмеженою кількістю регістрів (Data, Status, Control). Спеціалізовані інструкції IN/OUT 
                  забезпечують прямий і швидкий доступ.
                </AlertDescription>
              </Alert>

              <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                <div className="text-primary mb-2">Приклад коду (PMIO для LPT):</div>
                <pre>{`; Assembly - PMIO доступ
mov dx, 0x378    ; LPT Data Port
mov al, 0xFF     ; Значення
out dx, al       ; Записати

mov dx, 0x379    ; LPT Status Port  
in al, dx        ; Прочитати`}</pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mmio-cases" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Випадки використання MMIO</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  Ідеально підходить для:
                </h4>
                <ul className="space-y-2 text-sm ml-6">
                  <li>• <strong>PCI/PCIe пристрої:</strong> GPU, мережеві карти, NVMe SSD</li>
                  <li>• <strong>Великі регістрові масиви:</strong> Відеопам'ять, буфери мережі</li>
                  <li>• <strong>ARM/RISC-V:</strong> Єдиний спосіб доступу до периферії</li>
                  <li>• <strong>DMA контролери:</strong> Оптимальний для великих передач</li>
                  <li>• <strong>Сучасні драйвери:</strong> PCIe NVMe, 10GbE адаптери</li>
                </ul>
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>Приклад:</strong> Відеокарта має декілька GB відеопам'яті (VRAM). Використовуючи MMIO, 
                  ця пам'ять відображається у адресний простір (наприклад, 0xE0000000-0xEFFFFFFF), і CPU може 
                  працювати з нею звичайними інструкціями MOV.
                </AlertDescription>
              </Alert>

              <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                <div className="text-blue-500 mb-2">Приклад коду (MMIO для GPU):</div>
                <pre>{`// C - MMIO доступ через покажчик
volatile uint32_t *gpu_reg = 
    (uint32_t*)0xE0000000;

// Запис у регістр GPU
*gpu_reg = 0x12345678;

// Читання статусу
uint32_t status = *(gpu_reg + 1);`}</pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Evolution */}
      <Card>
        <CardHeader>
          <CardTitle>Еволюція підходів I/O</CardTitle>
          <CardDescription>Від PMIO до MMIO у сучасних системах</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="relative pl-8 pb-8 border-l-2 border-primary">
              <div className="absolute -left-3 top-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs">1</div>
              <div>
                <Badge className="mb-2">1980-ті</Badge>
                <h4 className="font-semibold">Епоха PMIO</h4>
                <p className="text-sm text-muted-foreground">
                  ISA шина, LPT, COM порти - все через PMIO. Обмеження 64K портів не було проблемою.
                </p>
              </div>
            </div>

            <div className="relative pl-8 pb-8 border-l-2 border-primary">
              <div className="absolute -left-3 top-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs">2</div>
              <div>
                <Badge className="mb-2">1990-ті</Badge>
                <h4 className="font-semibold">Перехід на PCI</h4>
                <p className="text-sm text-muted-foreground">
                  PCI шина вводить MMIO для великих регістрових просторів. PMIO все ще підтримується для сумісності.
                </p>
              </div>
            </div>

            <div className="relative pl-8 pb-8 border-l-2 border-primary">
              <div className="absolute -left-3 top-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs">3</div>
              <div>
                <Badge className="mb-2">2000-ті</Badge>
                <h4 className="font-semibold">PCIe та 64-біт</h4>
                <p className="text-sm text-muted-foreground">
                  PCIe робить MMIO стандартом. 64-бітна адресація дозволяє гігабайти MMIO простору.
                </p>
              </div>
            </div>

            <div className="relative pl-8 border-l-2 border-blue-500">
              <div className="absolute -left-3 top-0 w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs">4</div>
              <div>
                <Badge variant="secondary" className="mb-2 bg-blue-500">Сьогодні</Badge>
                <h4 className="font-semibold">MMIO домінує</h4>
                <p className="text-sm text-muted-foreground">
                  Сучасні GPU, NVMe, 100GbE - все MMIO. PMIO залишається тільки для legacy сумісності.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};