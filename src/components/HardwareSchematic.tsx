import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info, Zap, AlertTriangle } from "lucide-react";

export const HardwareSchematic = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Схеми підключення обладнання</h2>
        <p className="text-muted-foreground">
          Детальні схеми підключення пристроїв до LPT-порту з номерами пінів та компонентами
        </p>
      </div>

      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>Важливо:</strong> LPT-порт працює з рівнями TTL (0V/+5V). Максимальний струм на піні - 12mA. 
          Завжди використовуйте резистори для обмеження струму при підключенні LED та інших компонентів!
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="pinout" className="w-full">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5">
          <TabsTrigger value="pinout">Розводка портів</TabsTrigger>
          <TabsTrigger value="led">Світлодіоди</TabsTrigger>
          <TabsTrigger value="buttons">Кнопки</TabsTrigger>
          <TabsTrigger value="stepper">Кроковий двигун</TabsTrigger>
          <TabsTrigger value="lcd">LCD 1602</TabsTrigger>
        </TabsList>

        {/* LPT Pinout */}
        <TabsContent value="pinout" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>DB-25 розводка LPT-порту</CardTitle>
              <CardDescription>Стандартний паралельний порт IEEE 1284</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted p-6 rounded-lg">
                <div className="flex justify-center mb-4">
                  <div className="text-center">
                    <div className="font-semibold mb-2">DB-25 Female (на ПК)</div>
                    <div className="grid grid-cols-2 gap-4">
                      {/* Top row */}
                      <div className="space-y-1">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(pin => (
                          <div key={pin} className="flex items-center gap-2 text-sm">
                            <Badge variant="outline" className="w-8">{pin}</Badge>
                            <span className="text-xs">
                              {pin === 1 && "nStrobe (C0)"}
                              {pin >= 2 && pin <= 9 && `D${pin-2} (Data ${pin-2})`}
                              {pin === 10 && "nAck (S6)"}
                              {pin === 11 && "Busy (S7)"}
                              {pin === 12 && "PaperEnd (S5)"}
                              {pin === 13 && "Select (S4)"}
                            </span>
                          </div>
                        ))}
                      </div>
                      {/* Bottom row */}
                      <div className="space-y-1">
                        {[14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25].map(pin => (
                          <div key={pin} className="flex items-center gap-2 text-sm">
                            <Badge variant="outline" className="w-8">{pin}</Badge>
                            <span className="text-xs">
                              {pin === 14 && "nAutoFeed (C1)"}
                              {pin === 15 && "nError (S3)"}
                              {pin === 16 && "nInit (C2)"}
                              {pin === 17 && "nSelectIn (C3)"}
                              {pin >= 18 && pin <= 25 && "GND (Ground)"}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Data Port (0x378)</CardTitle>
                    <Badge>8 біт виводу</Badge>
                  </CardHeader>
                  <CardContent className="text-sm space-y-1">
                    <div>Піни 2-9: D0-D7</div>
                    <div className="text-muted-foreground">Двонаправлені (SPP/EPP/ECP)</div>
                    <div className="text-muted-foreground">Макс струм: 12mA per pin</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Status Port (0x379)</CardTitle>
                    <Badge variant="secondary">5 біт вводу</Badge>
                  </CardHeader>
                  <CardContent className="text-sm space-y-1">
                    <div>Пін 15: S3 (nError)</div>
                    <div>Пін 13: S4 (Select)</div>
                    <div>Пін 12: S5 (PaperEnd)</div>
                    <div>Пін 10: S6 (nAck)</div>
                    <div>Пін 11: S7 (Busy)</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Control Port (0x37A)</CardTitle>
                    <Badge variant="secondary">4 біт виводу</Badge>
                  </CardHeader>
                  <CardContent className="text-sm space-y-1">
                    <div>Пін 1: C0 (nStrobe)</div>
                    <div>Пін 14: C1 (nAutoFeed)</div>
                    <div>Пін 16: C2 (nInit)</div>
                    <div>Пін 17: C3 (nSelectIn)</div>
                    <div className="text-muted-foreground">n = інвертовані</div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* LED Schematic */}
        <TabsContent value="led" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Підключення світлодіодів</CardTitle>
              <CardDescription>8 LED до Data Port (D0-D7)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted p-6 rounded-lg">
                <div className="font-mono text-sm space-y-3">
                  <div className="text-center font-semibold mb-4 text-primary">Схема підключення</div>
                  
                  {[0, 1, 2, 3, 4, 5, 6, 7].map(bit => (
                    <div key={bit} className="flex items-center justify-between gap-4 p-2 bg-background rounded">
                      <Badge className="w-16">Пін {bit + 2}</Badge>
                      <div className="flex-1 flex items-center gap-2">
                        <div className="text-xs">D{bit}</div>
                        <div className="flex-1 border-t-2 border-primary"></div>
                        <div className="px-2 py-1 bg-yellow-500 text-white text-xs rounded">330Ω</div>
                        <div className="flex-1 border-t-2 border-primary"></div>
                        <div className="text-lg">💡</div>
                        <div className="text-xs">LED{bit}</div>
                        <div className="flex-1 border-t-2 border-primary"></div>
                        <Badge variant="outline">GND (18-25)</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>Розрахунок резистора:</strong> V_lpt = 5V, V_led = 2V (червоний), I_led = 10mA
                  <br />R = (5V - 2V) / 0.01A = 300Ω → стандартний 330Ω
                </AlertDescription>
              </Alert>

              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Компоненти</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm space-y-2">
                    <div>• 8x LED (червоний, зелений або синій)</div>
                    <div>• 8x резистор 330Ω (1/4W)</div>
                    <div>• Макетна плата</div>
                    <div>• Дроти для з'єднання</div>
                    <div>• DB-25 male коннектор або кабель</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Тестовий код</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="text-xs bg-background p-2 rounded">
{`// Почергове вмикання LED
for (int i = 0; i < 8; i++) {
    outb(1 << i, LPT_DATA);
    usleep(200000); // 200ms
}

// Всі LED увімкнути
outb(0xFF, LPT_DATA);`}
                    </pre>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Button Schematic */}
        <TabsContent value="buttons" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Підключення кнопок</CardTitle>
              <CardDescription>4 кнопки до Status Port (S3-S7)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted p-6 rounded-lg">
                <div className="font-mono text-sm space-y-3">
                  <div className="text-center font-semibold mb-4 text-primary">Схема з Pull-Up резисторами</div>
                  
                  {[
                    { pin: 15, bit: "S3", name: "BTN0" },
                    { pin: 13, bit: "S4", name: "BTN1" },
                    { pin: 12, bit: "S5", name: "BTN2" },
                    { pin: 10, bit: "S6", name: "BTN3" }
                  ].map(btn => (
                    <div key={btn.pin} className="space-y-2 p-3 bg-background rounded">
                      <div className="flex items-center justify-between">
                        <Badge className="w-16">Пін {btn.pin}</Badge>
                        <Badge variant="secondary">{btn.bit}</Badge>
                        <Badge variant="outline">{btn.name}</Badge>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <div>+5V</div>
                        <div className="border-t-2 border-primary w-8"></div>
                        <div className="px-2 py-1 bg-blue-500 text-white rounded">10kΩ</div>
                        <div className="border-t-2 border-primary w-8"></div>
                        <div className="text-primary">├─→</div>
                        <div>до Status Port</div>
                      </div>
                      <div className="flex items-center gap-2 text-xs pl-20">
                        <div className="border-l-2 border-primary h-4"></div>
                      </div>
                      <div className="flex items-center gap-2 text-xs pl-20">
                        <div className="text-lg">🔘</div>
                        <div>Кнопка (NO)</div>
                        <div className="border-t-2 border-primary flex-1"></div>
                        <div>GND (18-25)</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>Pull-Up логіка:</strong> Коли кнопка не натиснута → +5V (логічна 1).
                  Коли натиснута → GND (логічна 0). У коді треба інвертувати біт для зручності.
                </AlertDescription>
              </Alert>

              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Компоненти</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm space-y-2">
                    <div>• 4x тактова кнопка (Normally Open)</div>
                    <div>• 4x резистор 10kΩ (pull-up)</div>
                    <div>• Джерело +5V (можна від USB)</div>
                    <div>• Дроти та макетна плата</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Читання кнопок</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="text-xs bg-background p-2 rounded">
{`// Читання Status Port
uint8_t status = inb(LPT_STATUS);

// Перевірка кнопок (інвертовано)
bool btn0 = !(status & 0x08); // S3
bool btn1 = !(status & 0x10); // S4
bool btn2 = !(status & 0x20); // S5
bool btn3 = !(status & 0x40); // S6`}
                    </pre>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Stepper Motor */}
        <TabsContent value="stepper" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Кроковий двигун 28BYJ-48 + ULN2003</CardTitle>
              <CardDescription>Підключення через драйвер до D0-D3</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted p-6 rounded-lg">
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <div className="font-semibold mb-3 text-center">LPT → ULN2003</div>
                    <div className="space-y-2 text-sm font-mono">
                      <div className="flex justify-between items-center p-2 bg-background rounded">
                        <Badge>Пін 2 (D0)</Badge>
                        <span>→</span>
                        <Badge variant="secondary">IN1</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-background rounded">
                        <Badge>Пін 3 (D1)</Badge>
                        <span>→</span>
                        <Badge variant="secondary">IN2</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-background rounded">
                        <Badge>Пін 4 (D2)</Badge>
                        <span>→</span>
                        <Badge variant="secondary">IN3</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-background rounded">
                        <Badge>Пін 5 (D3)</Badge>
                        <span>→</span>
                        <Badge variant="secondary">IN4</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-background rounded">
                        <Badge variant="outline">GND</Badge>
                        <span>→</span>
                        <Badge variant="outline">GND</Badge>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="font-semibold mb-3 text-center">ULN2003 → Двигун</div>
                    <div className="space-y-2 text-sm font-mono">
                      <div className="flex justify-between items-center p-2 bg-background rounded">
                        <Badge variant="secondary">OUT1</Badge>
                        <span>→</span>
                        <Badge className="bg-blue-500">Синій (Coil 1)</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-background rounded">
                        <Badge variant="secondary">OUT2</Badge>
                        <span>→</span>
                        <Badge className="bg-pink-500">Рожевий (Coil 2)</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-background rounded">
                        <Badge variant="secondary">OUT3</Badge>
                        <span>→</span>
                        <Badge className="bg-yellow-500">Жовтий (Coil 3)</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-background rounded">
                        <Badge variant="secondary">OUT4</Badge>
                        <span>→</span>
                        <Badge className="bg-orange-500">Помаранчевий (Coil 4)</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-background rounded">
                        <Badge variant="outline">+5V/-</Badge>
                        <span>→</span>
                        <Badge className="bg-red-500">Червоний (COM)</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Alert>
                <Zap className="h-4 w-4" />
                <AlertDescription>
                  <strong>Важливо:</strong> ULN2003 - це масив транзисторів Дарлінгтона, який підсилює 
                  слабкий струм LPT (12mA) до 500mA, необхідних для керування котушками двигуна.
                </AlertDescription>
              </Alert>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Послідовність кроків (Full Step)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="p-2 text-left">Крок</th>
                          <th className="p-2">IN1/D0</th>
                          <th className="p-2">IN2/D1</th>
                          <th className="p-2">IN3/D2</th>
                          <th className="p-2">IN4/D3</th>
                          <th className="p-2 text-left">Hex</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b bg-muted">
                          <td className="p-2">1</td>
                          <td className="p-2 text-center">1</td>
                          <td className="p-2 text-center">0</td>
                          <td className="p-2 text-center">0</td>
                          <td className="p-2 text-center">1</td>
                          <td className="p-2"><code>0x09</code></td>
                        </tr>
                        <tr className="border-b">
                          <td className="p-2">2</td>
                          <td className="p-2 text-center">1</td>
                          <td className="p-2 text-center">1</td>
                          <td className="p-2 text-center">0</td>
                          <td className="p-2 text-center">0</td>
                          <td className="p-2"><code>0x03</code></td>
                        </tr>
                        <tr className="border-b bg-muted">
                          <td className="p-2">3</td>
                          <td className="p-2 text-center">0</td>
                          <td className="p-2 text-center">1</td>
                          <td className="p-2 text-center">1</td>
                          <td className="p-2 text-center">0</td>
                          <td className="p-2"><code>0x06</code></td>
                        </tr>
                        <tr className="border-b">
                          <td className="p-2">4</td>
                          <td className="p-2 text-center">0</td>
                          <td className="p-2 text-center">0</td>
                          <td className="p-2 text-center">1</td>
                          <td className="p-2 text-center">1</td>
                          <td className="p-2"><code>0x0C</code></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <pre className="mt-4 text-xs bg-muted p-3 rounded">
{`// Обертання за годинниковою стрілкою
uint8_t steps[] = {0x09, 0x03, 0x06, 0x0C};
for (int i = 0; i < 4; i++) {
    outb(steps[i], LPT_DATA);
    usleep(5000); // 5ms між кроками
}`}
                  </pre>
                </CardContent>
              </Card>

              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Компоненти</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm space-y-2">
                    <div>• Кроковий двигун 28BYJ-48 (5V)</div>
                    <div>• Драйвер ULN2003</div>
                    <div>• Джерело живлення +5V (500mA+)</div>
                    <div>• З'єднувальні дроти</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Характеристики</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm space-y-2">
                    <div>• Кроків на оберт: 2048 (full step)</div>
                    <div>• Кут кроку: 5.625° / 64</div>
                    <div>• Напруга: 5V DC</div>
                    <div>• Струм: ~200mA (активні котушки)</div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* LCD Display */}
        <TabsContent value="lcd" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>LCD 1602 (опціонально)</CardTitle>
              <CardDescription>16x2 символів, контролер HD44780</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  LCD 1602 вимагає мінімум 6 ліній (4-біт режим): RS, E, D4-D7. Можна підключити до Data Port.
                </AlertDescription>
              </Alert>

              <div className="bg-muted p-6 rounded-lg">
                <div className="font-mono text-sm space-y-2">
                  <div className="text-center font-semibold mb-4 text-primary">4-біт режим (Data Port D0-D7)</div>
                  
                  {[
                    { lcdPin: "VSS (1)", conn: "GND", lptPin: "-" },
                    { lcdPin: "VDD (2)", conn: "+5V", lptPin: "-" },
                    { lcdPin: "V0 (3)", conn: "Потенціометр 10kΩ", lptPin: "-" },
                    { lcdPin: "RS (4)", conn: "Пін 2", lptPin: "D0" },
                    { lcdPin: "RW (5)", conn: "GND (тільки запис)", lptPin: "-" },
                    { lcdPin: "E (6)", conn: "Пін 3", lptPin: "D1" },
                    { lcdPin: "D4 (11)", conn: "Пін 4", lptPin: "D2" },
                    { lcdPin: "D5 (12)", conn: "Пін 5", lptPin: "D3" },
                    { lcdPin: "D6 (13)", conn: "Пін 6", lptPin: "D4" },
                    { lcdPin: "D7 (14)", conn: "Пін 7", lptPin: "D5" },
                    { lcdPin: "A (15)", conn: "+5V через 220Ω", lptPin: "-" },
                    { lcdPin: "K (16)", conn: "GND", lptPin: "-" },
                  ].map((row, idx) => (
                    <div key={idx} className="flex justify-between items-center p-2 bg-background rounded text-xs">
                      <span className="w-28">{row.lcdPin}</span>
                      <span className="flex-1 text-center">{row.conn}</span>
                      {row.lptPin !== "-" && <Badge variant="outline" className="w-16">{row.lptPin}</Badge>}
                    </div>
                  ))}
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Приклад ініціалізації та виводу</CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="text-xs bg-muted p-3 rounded overflow-x-auto">
{`// RS=D0, E=D1, Data=D2-D5
#define RS 0x01
#define E  0x02

void lcd_pulse_enable() {
    outb(current | E, LPT_DATA);
    usleep(1);
    outb(current & ~E, LPT_DATA);
    usleep(50);
}

void lcd_send_nibble(uint8_t nibble, bool rs) {
    uint8_t data = (nibble << 2);
    if (rs) data |= RS;
    outb(data, LPT_DATA);
    lcd_pulse_enable();
}

void lcd_init() {
    usleep(50000);
    lcd_send_nibble(0x03, false); // 8-bit mode
    usleep(5000);
    lcd_send_nibble(0x03, false);
    usleep(200);
    lcd_send_nibble(0x03, false);
    lcd_send_nibble(0x02, false); // 4-bit mode
    
    lcd_command(0x28); // 4-bit, 2 lines, 5x8
    lcd_command(0x0C); // Display ON
    lcd_command(0x01); // Clear
    usleep(2000);
}

void lcd_print(const char *str) {
    while (*str) {
        lcd_send_nibble(*str >> 4, true);
        lcd_send_nibble(*str & 0x0F, true);
        str++;
    }
}`}
                  </pre>
                </CardContent>
              </Card>

              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Компоненти</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm space-y-2">
                    <div>• LCD 1602 (HD44780 або сумісний)</div>
                    <div>• Потенціометр 10kΩ (контраст)</div>
                    <div>• Резистор 220Ω (підсвітка)</div>
                    <div>• +5V джерело живлення</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Команди HD44780</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm space-y-1">
                    <div><code>0x01</code> - Clear display</div>
                    <div><code>0x02</code> - Return home</div>
                    <div><code>0x0C</code> - Display ON</div>
                    <div><code>0x80</code> - Set cursor (line 1)</div>
                    <div><code>0xC0</code> - Set cursor (line 2)</div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Safety Warning */}
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>Техніка безпеки:</strong>
          <ul className="mt-2 space-y-1 text-sm">
            <li>• Завжди вимикайте ПК перед підключенням/відключенням обладнання</li>
            <li>• Перевірте полярність живлення перед подачею напруги</li>
            <li>• Використовуйте резистори для обмеження струму</li>
            <li>• Не підключайте пристрої з напругою вище 5V до LPT-порту</li>
            <li>• Уникайте коротких замикань - вони можуть пошкодити материнську плату</li>
          </ul>
        </AlertDescription>
      </Alert>
    </div>
  );
};