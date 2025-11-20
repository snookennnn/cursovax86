import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info, ShieldAlert } from "lucide-react";
import { InteractiveQuiz } from "@/components/InteractiveQuiz";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";

export const Theory = () => {
  return (
    <div className="min-h-screen p-6 scanline">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-primary mb-2">
            РОЗДІЛ 1. ФУНДАМЕНТАЛЬНІ ОСНОВИ АРХІТЕКТУРИ ВВОДУ-ВИВОДУ X86
          </h1>
          <p className="text-muted-foreground text-lg">
            Теоретичні основи програмування портів введення-виведення
          </p>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            У сучасну епоху високорівневих мов програмування може скластися враження, що знання низькорівневого 
            програмування втратило актуальність. Проте саме розуміння того, як програмний код "розмовляє" з 
            апаратною частиною комп'ютера, залишається ключовим чинником професійної компетентності інженера-програміста.
          </AlertDescription>
        </Alert>

        <Accordion type="single" collapsible className="space-y-4">
          {/* 1.1 Простір вводу-виводу */}
          <AccordionItem value="1.1">
            <Card>
              <AccordionTrigger className="px-6 hover:no-underline">
                <CardTitle className="text-primary">1.1. Простір вводу-виводу та його організація</CardTitle>
              </AccordionTrigger>
              <AccordionContent>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-semibold text-xl mb-3 text-primary">1.1.1. Ізольований простір I/O (PMIO)</h4>
                    <p className="text-muted-foreground mb-4">
                      Архітектура x86 підтримує окремий 16-бітний адресний простір для портів вводу-виводу (Port-Mapped I/O, PMIO), 
                      що дозволяє адресувати до 65536 портів (0x0000-0xFFFF). Цей підхід базується на виділеному окремому адресному 
                      просторі для пристроїв введення-виведення.
                    </p>
                    <Alert>
                      <Info className="h-4 w-4" />
                      <AlertDescription>
                        <strong className="text-primary">Ключові особливості PMIO:</strong>
                        <ul className="list-disc ml-6 mt-2 space-y-1">
                          <li>Окремий адресний простір, незалежний від пам'яті (64KB портів)</li>
                          <li>Використання спеціальних інструкцій IN, OUT, INS, OUTS</li>
                          <li>Швидкий доступ завдяки відсутності конфліктів з RAM</li>
                          <li>Підтримка 8, 16, 32-бітних операцій</li>
                          <li>Прямий контроль на рівні процесора</li>
                        </ul>
                      </AlertDescription>
                    </Alert>
                  </div>

                  <div>
                    <h4 className="font-semibold text-xl mb-3 text-primary">1.1.2. Відображення портів у простір пам'яті (MMIO)</h4>
                    <p className="text-muted-foreground mb-4">
                      Memory-Mapped I/O (MMIO) – це метод, при якому регістри пристроїв відображаються у загальний простір 
                      адресації пам'яті. Це дозволяє використовувати всі звичайні команди роботи з пам'яттю, включаючи побітові 
                      логічні операції. MMIO особливо популярний у сучасних системах з шинами PCI/PCI Express, а також для 
                      швидкісних пристроїв (NVMe-накопичувачі, відеокарти, мережеві адаптери).
                    </p>
                    <div className="bg-muted/30 p-4 rounded-lg">
                      <pre className="text-xs text-primary">
{`Приклад адресації MMIO:
0x000A0000-0x000BFFFF: VGA Video Memory (128 KB)
0xFE000000-0xFEFFFFFF: PCI Configuration Space
0xFED00000-0xFED003FF: HPET Timer
0xFEDC0000-0xFEDFFFFF: IOAPIC Registers`}
                      </pre>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-xl mb-3 text-primary">1.1.3. Порівняльний аналіз PMIO vs MMIO</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm border-collapse">
                        <thead className="bg-muted">
                          <tr>
                            <th className="p-3 text-left border">Характеристика</th>
                            <th className="p-3 text-left border">PMIO (Port-Mapped)</th>
                            <th className="p-3 text-left border">MMIO (Memory-Mapped)</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="p-3 border font-semibold">Адресний простір</td>
                            <td className="p-3 border">Окремий (64KB)</td>
                            <td className="p-3 border">Частина RAM адресного простору (до 4GB+)</td>
                          </tr>
                          <tr>
                            <td className="p-3 border font-semibold">Інструкції доступу</td>
                            <td className="p-3 border">IN, OUT, INS, OUTS</td>
                            <td className="p-3 border">MOV, AND, OR, XOR та інші</td>
                          </tr>
                          <tr>
                            <td className="p-3 border font-semibold">Складність</td>
                            <td className="p-3 border">Простіший у реалізації</td>
                            <td className="p-3 border">Більш гнучкий, складніший</td>
                          </tr>
                          <tr>
                            <td className="p-3 border font-semibold">Швидкодія</td>
                            <td className="p-3 border">Повільніше (спеціальні шинні цикли)</td>
                            <td className="p-3 border">Вища (кешування, оптимізація)</td>
                          </tr>
                          <tr>
                            <td className="p-3 border font-semibold">Типові пристрої</td>
                            <td className="p-3 border">LPT, COM, PS/2, BIOS-контролери</td>
                            <td className="p-3 border">PCI Express, GPU, NVMe, мережеві адаптери</td>
                          </tr>
                          <tr>
                            <td className="p-3 border font-semibold">Сучасність</td>
                            <td className="p-3 border">Legacy-пристрої</td>
                            <td className="p-3 border">Стандарт для сучасних систем</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <Alert className="bg-primary/5 border-primary">
                    <ShieldAlert className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Висновок:</strong> PMIO залишається важливим для сумісності зі старими пристроями та у початкових 
                      етапах завантаження системи (BIOS), де потрібен мінімалістичний доступ. MMIO став стандартом для 
                      високошвидкісних компонентів завдяки ефективності та уніфікованому доступу.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </AccordionContent>
            </Card>
          </AccordionItem>

        {/* 1.3 Регістрова модель */}
        <AccordionItem value="1.3">
          <Card>
            <AccordionTrigger className="px-6 hover:no-underline">
              <CardTitle className="text-primary">1.3. Регістрова модель стандартних портів</CardTitle>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-lg mb-2">1.3.1. Паралельний порт (LPT)</h4>
                  <div className="space-y-3">
                    <div className="bg-muted/30 p-4 rounded-lg">
                      <h5 className="font-semibold text-primary mb-2">Data Register (Base + 0x0, 0x378)</h5>
                      <table className="w-full text-xs">
                        <thead className="bg-muted">
                          <tr>
                            <th className="p-2">Біт</th>
                            <th className="p-2">7</th>
                            <th className="p-2">6</th>
                            <th className="p-2">5</th>
                            <th className="p-2">4</th>
                            <th className="p-2">3</th>
                            <th className="p-2">2</th>
                            <th className="p-2">1</th>
                            <th className="p-2">0</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="p-2 font-semibold">Сигнал</td>
                            <td className="p-2">D7</td>
                            <td className="p-2">D6</td>
                            <td className="p-2">D5</td>
                            <td className="p-2">D4</td>
                            <td className="p-2">D3</td>
                            <td className="p-2">D2</td>
                            <td className="p-2">D1</td>
                            <td className="p-2">D0</td>
                          </tr>
                          <tr>
                            <td className="p-2 font-semibold">Доступ</td>
                            <td colSpan={8} className="p-2 text-center">R/W (Читання/Запис)</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="bg-muted/30 p-4 rounded-lg">
                      <h5 className="font-semibold text-primary mb-2">Status Register (Base + 0x1, 0x379)</h5>
                      <table className="w-full text-xs">
                        <thead className="bg-muted">
                          <tr>
                            <th className="p-2">Біт</th>
                            <th className="p-2">Назва</th>
                            <th className="p-2">Опис</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          <tr>
                            <td className="p-2">7</td>
                            <td className="p-2">~BUSY</td>
                            <td className="p-2">Інверсний сигнал зайнятості (0=зайнято)</td>
                          </tr>
                          <tr>
                            <td className="p-2">6</td>
                            <td className="p-2">~ACK</td>
                            <td className="p-2">Підтвердження прийому даних</td>
                          </tr>
                          <tr>
                            <td className="p-2">5</td>
                            <td className="p-2">PAPER OUT</td>
                            <td className="p-2">Відсутність паперу</td>
                          </tr>
                          <tr>
                            <td className="p-2">4</td>
                            <td className="p-2">SELECT IN</td>
                            <td className="p-2">Пристрій обрано</td>
                          </tr>
                          <tr>
                            <td className="p-2">3</td>
                            <td className="p-2">~ERROR</td>
                            <td className="p-2">Інверсний сигнал помилки</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="bg-muted/30 p-4 rounded-lg">
                      <h5 className="font-semibold text-primary mb-2">Control Register (Base + 0x2, 0x37A)</h5>
                      <table className="w-full text-xs">
                        <thead className="bg-muted">
                          <tr>
                            <th className="p-2">Біт</th>
                            <th className="p-2">Назва</th>
                            <th className="p-2">Опис</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          <tr>
                            <td className="p-2">5</td>
                            <td className="p-2">BI-DIR</td>
                            <td className="p-2">Двонаправлений режим</td>
                          </tr>
                          <tr>
                            <td className="p-2">4</td>
                            <td className="p-2">~IRQ EN</td>
                            <td className="p-2">Дозвіл переривань (0=дозволено)</td>
                          </tr>
                          <tr>
                            <td className="p-2">3</td>
                            <td className="p-2">~SELECT</td>
                            <td className="p-2">Вибір пристрою</td>
                          </tr>
                          <tr>
                            <td className="p-2">2</td>
                            <td className="p-2">~INIT</td>
                            <td className="p-2">Ініціалізація пристрою</td>
                          </tr>
                          <tr>
                            <td className="p-2">1</td>
                            <td className="p-2">~AUTO LF</td>
                            <td className="p-2">Автоматичний перевід рядка</td>
                          </tr>
                          <tr>
                            <td className="p-2">0</td>
                            <td className="p-2">~STROBE</td>
                            <td className="p-2">Стробуючий імпульс</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-lg mb-2">1.3.2. Послідовний порт (COM) - UART 16550</h4>
                  <div className="bg-muted/30 p-4 rounded-lg mb-3">
                    <pre className="text-xs">
{`Базові адреси:
COM1: 0x3F8-0x3FF
COM2: 0x2F8-0x2FF
COM3: 0x3E8-0x3EF
COM4: 0x2E8-0x2EF
`}
                    </pre>
                  </div>
                  <table className="w-full text-xs">
                    <thead className="bg-muted">
                      <tr>
                        <th className="p-2">Offset</th>
                        <th className="p-2">DLAB=0</th>
                        <th className="p-2">DLAB=1</th>
                        <th className="p-2">Доступ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      <tr>
                        <td className="p-2">+0</td>
                        <td className="p-2">RBR/THR (Data)</td>
                        <td className="p-2">DLL (Divisor Low)</td>
                        <td className="p-2">R/W</td>
                      </tr>
                      <tr>
                        <td className="p-2">+1</td>
                        <td className="p-2">IER (Int Enable)</td>
                        <td className="p-2">DLH (Divisor High)</td>
                        <td className="p-2">R/W</td>
                      </tr>
                      <tr>
                        <td className="p-2">+2</td>
                        <td className="p-2" colSpan={2}>IIR/FCR (Int ID/FIFO)</td>
                        <td className="p-2">R/W</td>
                      </tr>
                      <tr>
                        <td className="p-2">+3</td>
                        <td className="p-2" colSpan={2}>LCR (Line Control)</td>
                        <td className="p-2">R/W</td>
                      </tr>
                      <tr>
                        <td className="p-2">+4</td>
                        <td className="p-2" colSpan={2}>MCR (Modem Control)</td>
                        <td className="p-2">R/W</td>
                      </tr>
                      <tr>
                        <td className="p-2">+5</td>
                        <td className="p-2" colSpan={2}>LSR (Line Status)</td>
                        <td className="p-2">R</td>
                      </tr>
                      <tr>
                        <td className="p-2">+6</td>
                        <td className="p-2" colSpan={2}>MSR (Modem Status)</td>
                        <td className="p-2">R</td>
                      </tr>
                      <tr>
                        <td className="p-2">+7</td>
                        <td className="p-2" colSpan={2}>SCR (Scratch)</td>
                        <td className="p-2">R/W</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>

        {/* 1.4 Механізми захисту */}
        <AccordionItem value="1.4">
          <Card>
            <AccordionTrigger className="px-6 hover:no-underline">
              <CardTitle className="text-primary">1.4. Механізми захисту та рівні привілеїв</CardTitle>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent className="space-y-4">
                <Alert className="border-destructive">
                  <ShieldAlert className="h-4 w-4" />
                  <AlertDescription>
                    <strong>ВАЖЛИВО:</strong> Інструкції IN/OUT є привілейованими і можуть виконуватися 
                    тільки в режимі ядра (Ring 0) або з відповідними дозволами через IOPL/IOPB.
                  </AlertDescription>
                </Alert>

                <div>
                  <h4 className="font-semibold text-lg mb-2">1.4.1. Кільця захисту (Protection Rings)</h4>
                  <div className="bg-muted/30 p-4 rounded-lg mb-4">
                    <pre className="text-xs font-mono">
{`                    ┌─────────────┐
                    │   Ring 0    │  ← Режим ядра (Kernel Mode)
                    │   (Kernel)  │     Повний доступ до апаратури
                    ├─────────────┤
                    │   Ring 1    │  ← Драйвери пристроїв (рідко використ.)
                    ├─────────────┤
                    │   Ring 2    │  ← Системні сервіси (рідко використ.)
                    ├─────────────┤
                    │   Ring 3    │  ← Режим користувача (User Mode)
                    │ (User Apps) │     Обмежений доступ
                    └─────────────┘
`}
                    </pre>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-muted/30 p-4 rounded-lg">
                      <h5 className="font-semibold text-primary mb-2">Ring 0 (Kernel Mode)</h5>
                      <ul className="text-xs space-y-1 list-disc ml-4">
                        <li>Повний доступ до всіх інструкцій</li>
                        <li>Прямий доступ до портів IN/OUT</li>
                        <li>Керування сторінковою пам'яттю</li>
                        <li>Обробка переривань</li>
                        <li>Контроль над апаратурою</li>
                      </ul>
                    </div>
                    <div className="bg-muted/30 p-4 rounded-lg">
                      <h5 className="font-semibold text-secondary mb-2">Ring 3 (User Mode)</h5>
                      <ul className="text-xs space-y-1 list-disc ml-4">
                        <li>Обмежений набір інструкцій</li>
                        <li>Заборона прямого доступу до портів</li>
                        <li>Використання системних викликів</li>
                        <li>Ізоляція процесів</li>
                        <li>Захист пам'яті</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-lg mb-2">1.4.2. IOPL (I/O Privilege Level)</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    IOPL - це 2-бітне поле в регістрі EFLAGS, що визначає мінімальний рівень привілеїв (CPL), 
                    необхідний для виконання інструкцій IN/OUT.
                  </p>
                  <div className="bg-muted/30 p-4 rounded-lg">
                    <pre className="text-xs">
{`EFLAGS Register (біти 12-13):
┌──────────────────────────────────┐
│ ... IOPL[1:0] ... │
└──────────────────────────────────┘
     ↑↑
     ││
     │└─ Біт 12
     └── Біт 13

Значення IOPL:
0 (00b) - Найвищий рівень захисту (тільки Ring 0)
1 (01b) - Ring 0-1
2 (10b) - Ring 0-2
3 (11b) - Всі рівні (Ring 0-3)

Встановлення IOPL (Ring 0):
  pushf                ; Зберегти EFLAGS
  pop eax
  or eax, 0x3000       ; Встановити IOPL=3
  push eax
  popf                 ; Відновити EFLAGS
`}
                    </pre>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-lg mb-2">Діаграма 1.2: Перехід між режимами</h4>
                  <div className="bg-card p-4 rounded-lg border border-border">
                    <pre className="text-xs font-mono text-primary">
{`User Mode (Ring 3)                    Kernel Mode (Ring 0)
─────────────────                      ────────────────────
   Application                            Kernel/Driver
       │                                       │
       │  System Call (int 0x80/syscall)      │
       ├──────────────────────────────────────>│
       │                                       │
       │       Permission Check               │
       │       (IOPL, IOPB, etc.)              │
       │                                       │
       │  <──────────────────────────────────┤│
       │       Execute IN/OUT                  │
       │       Access Hardware                 │
       │                                      ││
       │  Return to User Space               ││
       │<─────────────────────────────────────┘│
       │                                       │
       ▼                                       ▼

Методи доступу з Ring 3:
1. iopl(3) - підняти IOPL (потрібен root)
2. ioperm(port, num, 1) - дозвіл на порти через IOPB
3. /dev/port - файловий доступ
4. Kernel module - повний контроль
`}
                    </pre>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-lg mb-2">1.4.3. I/O Permission Bitmap (IOPB)</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    IOPB - це структура в TSS (Task State Segment), що містить карту дозволів для кожного 
                    з 65536 портів (8192 байти, кожен біт відповідає одному порту).
                  </p>
                  <div className="bg-muted/30 p-4 rounded-lg">
                    <pre className="text-xs">
{`IOPB структура:
┌────────────────────────────────────┐
│ Bit 0: Port 0x0000 Permission     │
│ Bit 1: Port 0x0001 Permission     │
│ ...                                │
│ Bit 65535: Port 0xFFFF Permission │
└────────────────────────────────────┘

0 = Дозволено (Allowed)
1 = Заборонено (Denied)

Використання ioperm() в Linux:
  // Дозволити доступ до портів 0x378-0x37A
  if (ioperm(0x378, 3, 1) != 0) {
      perror("ioperm");
      exit(1);
  }
  
  // Тепер можна використовувати IN/OUT
  outb(0xFF, 0x378);
`}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>

        {/* 1.5 IRQ та DMA */}
        <AccordionItem value="1.5">
          <Card>
            <AccordionTrigger className="px-6 hover:no-underline">
              <CardTitle className="text-primary">1.5. Апаратні переривання (IRQ) та DMA</CardTitle>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-lg mb-2">1.5.1. Апаратні переривання (IRQ)</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    IRQ (Interrupt Request) - механізм асинхронного повідомлення процесора про події від пристроїв.
                  </p>
                  <div className="bg-muted/30 p-4 rounded-lg mb-4">
                    <h5 className="font-semibold mb-2">Стандартне призначення IRQ</h5>
                    <table className="w-full text-xs">
                      <thead className="bg-muted">
                        <tr>
                          <th className="p-2">IRQ</th>
                          <th className="p-2">Призначення</th>
                          <th className="p-2">Вектор</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        <tr><td className="p-2">0</td><td className="p-2">System Timer</td><td className="p-2">0x08</td></tr>
                        <tr><td className="p-2">1</td><td className="p-2">Keyboard</td><td className="p-2">0x09</td></tr>
                        <tr><td className="p-2">2</td><td className="p-2">Cascade (IRQ 8-15)</td><td className="p-2">0x0A</td></tr>
                        <tr><td className="p-2">3</td><td className="p-2">COM2/COM4</td><td className="p-2">0x0B</td></tr>
                        <tr><td className="p-2">4</td><td className="p-2">COM1/COM3</td><td className="p-2">0x0C</td></tr>
                        <tr><td className="p-2">5</td><td className="p-2">LPT2</td><td className="p-2">0x0D</td></tr>
                        <tr><td className="p-2">6</td><td className="p-2">Floppy Disk</td><td className="p-2">0x0E</td></tr>
                        <tr><td className="p-2">7</td><td className="p-2">LPT1</td><td className="p-2">0x0F</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="bg-muted/30 p-4 rounded-lg">
                    <h5 className="font-semibold mb-2">Обробка переривання</h5>
                    <pre className="text-xs">
{`; Приклад обробника переривання IRQ7 (LPT1)
irq7_handler:
    push eax
    push ebx
    
    ; Читання статусу порту
    mov dx, 0x379        ; Status register
    in al, dx
    
    ; Обробка даних
    ; ...
    
    ; Відправка EOI (End of Interrupt) в PIC
    mov al, 0x20
    out 0x20, al         ; Master PIC
    
    pop ebx
    pop eax
    iret                 ; Повернення з переривання
`}
                    </pre>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-lg mb-2">1.5.2. Прямий доступ до пам'яті (DMA)</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    DMA дозволяє пристроям передавати дані напряму в пам'ять без участі процесора.
                  </p>
                  <Alert className="mb-4">
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Переваги DMA:</strong>
                      <ul className="list-disc ml-6 mt-2 space-y-1">
                        <li>Звільнення процесора від операцій передачі даних</li>
                        <li>Висока швидкість передачі (до 8 МБ/с для ISA DMA)</li>
                        <li>Можливість паралельної роботи процесора та передачі</li>
                      </ul>
                    </AlertDescription>
                  </Alert>

                  <div className="bg-muted/30 p-4 rounded-lg mb-4">
                    <h5 className="font-semibold mb-2">DMA канали</h5>
                    <table className="w-full text-xs">
                      <thead className="bg-muted">
                        <tr>
                          <th className="p-2">Канал</th>
                          <th className="p-2">Розрядність</th>
                          <th className="p-2">Типове використання</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        <tr><td className="p-2">0</td><td className="p-2">8-біт</td><td className="p-2">Memory refresh (ISA)</td></tr>
                        <tr><td className="p-2">1</td><td className="p-2">8-біт</td><td className="p-2">Sound cards</td></tr>
                        <tr><td className="p-2">2</td><td className="p-2">8-біт</td><td className="p-2">Floppy disk</td></tr>
                        <tr><td className="p-2">3</td><td className="p-2">8-біт</td><td className="p-2">Parallel port (ECP mode)</td></tr>
                        <tr><td className="p-2">4</td><td className="p-2">-</td><td className="p-2">Cascade (DMA 0-3)</td></tr>
                        <tr><td className="p-2">5</td><td className="p-2">16-біт</td><td className="p-2">Sound cards (high quality)</td></tr>
                        <tr><td className="p-2">6</td><td className="p-2">16-біт</td><td className="p-2">Доступний</td></tr>
                        <tr><td className="p-2">7</td><td className="p-2">16-біт</td><td className="p-2">Доступний</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="bg-muted/30 p-4 rounded-lg">
                    <h5 className="font-semibold mb-2">Програмування DMA</h5>
                    <pre className="text-xs">
{`// Ініціалізація DMA для передачі
#define DMA_CHANNEL 3
#define DMA_MODE_REG 0x0B
#define DMA_ADDR_REG 0x06
#define DMA_COUNT_REG 0x07

void setup_dma_transfer(uint32_t phys_addr, uint16_t count) {
    uint8_t page = (phys_addr >> 16) & 0xFF;
    uint16_t offset = phys_addr & 0xFFFF;
    
    // Маскувати канал
    outb(0x0A, DMA_CHANNEL | 0x04);
    
    // Режим: single, read, channel 3
    outb(DMA_MODE_REG, 0x48 | DMA_CHANNEL);
    
    // Встановити адресу
    outb(DMA_ADDR_REG, offset & 0xFF);
    outb(DMA_ADDR_REG, (offset >> 8) & 0xFF);
    outb(0x81, page);  // Page register
    
    // Встановити кількість
    outb(DMA_COUNT_REG, (count - 1) & 0xFF);
    outb(DMA_COUNT_REG, ((count - 1) >> 8) & 0xFF);
    
    // Розмаскувати канал
    outb(0x0A, DMA_CHANNEL);
}
`}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>
      </Accordion>

      <Card>
        <CardHeader>
          <CardTitle className="text-primary">1.6. Висновки до розділу 1</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
          <p>
            У цьому розділі було розглянуто фундаментальні основи архітектури вводу-виводу x86:
          </p>
          <ul className="list-disc ml-6 space-y-1 text-muted-foreground">
            <li>Організацію ізольованого простору I/O та механізми MMIO</li>
            <li>Детальний опис асемблерних інструкцій IN, OUT, INS, OUTS</li>
            <li>Структуру регістрів паралельного (LPT) та послідовного (COM) портів</li>
            <li>Механізми захисту через кільця привілеїв та IOPL/IOPB</li>
            <li>Роль апаратних переривань та прямого доступу до пам'яті</li>
          </ul>
          <p className="mt-3">
            Отримані знання створюють міцну теоретичну базу для практичного програмування портів 
            в сучасних операційних системах, що буде детально розглянуто в наступних розділах.
          </p>
        </CardContent>
        </Card>

        <ArchitectureDiagram />

        <InteractiveQuiz
          title="Тест: Теоретичні основи"
          description="Перевірте свої знання з теорії програмування портів"
          questions={[
            {
              id: 1,
              question: "Який розмір має адресний простір I/O в архітектурі x86?",
              options: [
                "64 KB (16-бітна адресація)",
                "1 MB (20-бітна адресація)",
                "4 GB (32-бітна адресація)",
                "256 байт (8-бітна адресація)"
              ],
              correctAnswer: 0,
              explanation: "Адресний простір I/O в x86 має розмір 64 KB (0x0000-0xFFFF), що дозволяє використовувати 16-бітну адресацію портів."
            },
            {
              id: 2,
              question: "Яка базова адреса LPT1 порту?",
              options: [
                "0x3F8",
                "0x378",
                "0x278",
                "0x3BC"
              ],
              correctAnswer: 1,
              explanation: "Стандартна базова адреса LPT1 - 0x378. LPT2 - 0x278, LPT3 - 0x3BC. COM1 - 0x3F8."
            },
            {
              id: 3,
              question: "Скільки біт даних можна передати через Data Port LPT за один раз?",
              options: [
                "4 біти",
                "8 біт",
                "16 біт",
                "32 біти"
              ],
              correctAnswer: 1,
              explanation: "Data Port (0x378) LPT має розмір 8 біт (D0-D7), що дозволяє передавати один байт за операцію OUT."
            },
            {
              id: 4,
              question: "Яка різниця між PMIO та MMIO?",
              options: [
                "PMIO швидший за MMIO",
                "PMIO використовує окремий адресний простір, MMIO - загальний з пам'яттю",
                "MMIO працює тільки в DOS",
                "Різниці немає, це синоніми"
              ],
              correctAnswer: 1,
              explanation: "PMIO (Port-Mapped I/O) використовує окремий 64KB адресний простір і спеціальні інструкції IN/OUT. MMIO (Memory-Mapped I/O) використовує загальний адресний простір з оперативною пам'яттю."
            },
            {
              id: 5,
              question: "Який рівень привілеїв потрібен для прямого доступу до портів у сучасних ОС?",
              options: [
                "Ring 3 (User Mode)",
                "Ring 2 (Services)",
                "Ring 1 (Drivers)",
                "Ring 0 (Kernel Mode)"
              ],
              correctAnswer: 3,
              explanation: "У сучасних ОС (Windows, Linux) для прямого доступу до портів потрібен Ring 0 (Kernel Mode). User Mode програми повинні використовувати системні виклики або драйвери."
            }
          ]}
        />
      </div>
    </div>
  );
};
