import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, CheckCircle, XCircle } from "lucide-react";

export const CommonMistakes = () => {
  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-primary flex items-center gap-2">
          <AlertTriangle className="w-6 h-6" />
          Типові помилки та їх вирішення
        </CardTitle>
        <CardDescription>
          Найпоширеніші помилки при програмуванні портів та способи їх уникнення
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="assembly" className="w-full">
          <TabsList className="grid grid-cols-2 lg:grid-cols-4 w-full">
            <TabsTrigger value="assembly">Assembly</TabsTrigger>
            <TabsTrigger value="timing">Таймінг</TabsTrigger>
            <TabsTrigger value="hardware">Апаратура</TabsTrigger>
            <TabsTrigger value="os">ОС</TabsTrigger>
          </TabsList>

          <TabsContent value="assembly" className="space-y-4">
            <Alert className="border-destructive bg-destructive/10">
              <XCircle className="h-4 w-4 text-destructive" />
              <AlertTitle>Помилка #1: Неправильний розмір операнда</AlertTitle>
              <AlertDescription>
                <div className="mt-2 space-y-2">
                  <div className="bg-destructive/20 p-3 rounded font-mono text-sm">
                    ❌ Неправильно:<br/>
                    <code>OUT 378h, AX  ; AX - 16 біт, порт - 8 біт</code>
                  </div>
                  <div className="bg-primary/20 p-3 rounded font-mono text-sm">
                    ✅ Правильно:<br/>
                    <code>OUT 378h, AL  ; AL - 8 біт</code>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    <strong>Пояснення:</strong> Data Port LPT має розмір 8 біт. Використовуйте AL (8-bit), а не AX (16-bit).
                  </p>
                </div>
              </AlertDescription>
            </Alert>

            <Alert className="border-destructive bg-destructive/10">
              <XCircle className="h-4 w-4 text-destructive" />
              <AlertTitle>Помилка #2: Порядок операндів IN/OUT</AlertTitle>
              <AlertDescription>
                <div className="mt-2 space-y-2">
                  <div className="bg-destructive/20 p-3 rounded font-mono text-sm">
                    ❌ Неправильно:<br/>
                    <code>OUT AL, 378h  ; Неправильний порядок</code><br/>
                    <code>IN 379h, AL   ; Неправильний порядок</code>
                  </div>
                  <div className="bg-primary/20 p-3 rounded font-mono text-sm">
                    ✅ Правильно:<br/>
                    <code>OUT 378h, AL  ; Порт, потім регістр</code><br/>
                    <code>IN AL, 379h   ; Регістр, потім порт</code>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    <strong>Пояснення:</strong> OUT: порт, значення. IN: значення, порт.
                  </p>
                </div>
              </AlertDescription>
            </Alert>

            <Alert className="border-destructive bg-destructive/10">
              <XCircle className="h-4 w-4 text-destructive" />
              <AlertTitle>Помилка #3: Забуті затримки між командами</AlertTitle>
              <AlertDescription>
                <div className="mt-2 space-y-2">
                  <div className="bg-destructive/20 p-3 rounded font-mono text-sm">
                    ❌ Неправильно:<br/>
                    <code>MOV AL, 38h</code><br/>
                    <code>OUT 378h, AL  ; LCD команда</code><br/>
                    <code>MOV AL, 01h</code><br/>
                    <code>OUT 378h, AL  ; Наступна команда одразу!</code>
                  </div>
                  <div className="bg-primary/20 p-3 rounded font-mono text-sm">
                    ✅ Правильно:<br/>
                    <code>MOV AL, 38h</code><br/>
                    <code>OUT 378h, AL</code><br/>
                    <code>CALL DELAY_50US  ; Затримка!</code><br/>
                    <code>MOV AL, 01h</code><br/>
                    <code>OUT 378h, AL</code>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    <strong>Пояснення:</strong> Повільним пристроям (LCD, степпери) потрібен час на обробку команд.
                  </p>
                </div>
              </AlertDescription>
            </Alert>

            <Alert className="border-primary bg-primary/10">
              <CheckCircle className="h-4 w-4 text-primary" />
              <AlertTitle>Порада: Використовуйте коментарі</AlertTitle>
              <AlertDescription>
                <div className="bg-primary/20 p-3 rounded font-mono text-sm mt-2">
                  <code>MOV AL, 0Ch      ; 00001100b - STROBE=0, AUTO=0</code><br/>
                  <code>OUT 37Ah, AL     ; Control Port</code><br/>
                  <code>MOV AL, 0Dh      ; 00001101b - STROBE=1 (pulse)</code><br/>
                  <code>OUT 37Ah, AL</code>
                </div>
              </AlertDescription>
            </Alert>
          </TabsContent>

          <TabsContent value="timing" className="space-y-4">
            <Alert className="border-destructive bg-destructive/10">
              <XCircle className="h-4 w-4 text-destructive" />
              <AlertTitle>Помилка #4: Недостатня затримка для LCD</AlertTitle>
              <AlertDescription>
                <div className="mt-2 space-y-2">
                  <div className="bg-destructive/20 p-3 rounded font-mono text-sm">
                    ❌ Неправильно:<br/>
                    <code>DELAY:</code><br/>
                    <code>MOV CX, 10      ; Занадто мало!</code><br/>
                    <code>LOOP $</code>
                  </div>
                  <div className="bg-primary/20 p-3 rounded font-mono text-sm">
                    ✅ Правильно для різних команд:<br/>
                    <code>; Enable pulse: 450ns мін</code><br/>
                    <code>MOV CX, 5</code><br/>
                    <code><br/></code>
                    <code>; Звичайні команди: 37μs мін</code><br/>
                    <code>MOV CX, 200</code><br/>
                    <code><br/></code>
                    <code>; Clear/Home: 1.52ms мін</code><br/>
                    <code>MOV CX, 8000</code>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    <strong>Пояснення:</strong> LCD HD44780 має строгі вимоги до таймінгу. Див. datasheet.
                  </p>
                </div>
              </AlertDescription>
            </Alert>

            <Alert className="border-destructive bg-destructive/10">
              <XCircle className="h-4 w-4 text-destructive" />
              <AlertTitle>Помилка #5: Занадто швидке перемикання LED</AlertTitle>
              <AlertDescription>
                <div className="mt-2 space-y-2">
                  <p className="text-sm">
                    Якщо LED мигає, але ви не бачите мигання - затримка занадто мала!
                  </p>
                  <div className="bg-primary/20 p-3 rounded font-mono text-sm">
                    ✅ Рекомендовані затримки:<br/>
                    <code>; Видиме мигання: 100-500ms</code><br/>
                    <code>MOV CX, 0FFFFh  ; ~280ms на 4MHz</code><br/>
                    <code>OUTER: PUSH CX</code><br/>
                    <code>MOV CX, 1000</code><br/>
                    <code>INNER: LOOP INNER</code><br/>
                    <code>POP CX</code><br/>
                    <code>LOOP OUTER</code>
                  </div>
                </div>
              </AlertDescription>
            </Alert>

            <Alert className="border-destructive bg-destructive/10">
              <XCircle className="h-4 w-4 text-destructive" />
              <AlertTitle>Помилка #6: Ігнорування Busy Flag LCD</AlertTitle>
              <AlertDescription>
                <div className="mt-2 space-y-2">
                  <div className="bg-destructive/20 p-3 rounded font-mono text-sm">
                    ❌ Неправильно:<br/>
                    <code>CALL LCD_CMD    ; Відправити команду</code><br/>
                    <code>CALL LCD_CMD    ; Одразу наступну - помилка!</code>
                  </div>
                  <div className="bg-primary/20 p-3 rounded font-mono text-sm">
                    ✅ Правильно:<br/>
                    <code>CHECK_BUSY:</code><br/>
                    <code>IN AL, 379h     ; Читати D7 (Busy Flag)</code><br/>
                    <code>TEST AL, 80h    ; Перевірити біт 7</code><br/>
                    <code>JNZ CHECK_BUSY  ; Чекати поки не 0</code><br/>
                    <code>CALL LCD_CMD    ; Тепер можна</code>
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          </TabsContent>

          <TabsContent value="hardware" className="space-y-4">
            <Alert className="border-destructive bg-destructive/10">
              <XCircle className="h-4 w-4 text-destructive" />
              <AlertTitle>Помилка #7: Неправильна полярність сигналів</AlertTitle>
              <AlertDescription>
                <div className="mt-2 space-y-2">
                  <p className="text-sm">
                    Status Port має інверсну логіку для деяких біт!
                  </p>
                  <div className="bg-primary/20 p-3 rounded font-mono text-sm">
                    ✅ Правильне читання кнопок:<br/>
                    <code>IN AL, 379h     ; Читати Status</code><br/>
                    <code>NOT AL          ; Інвертувати!</code><br/>
                    <code>TEST AL, 80h    ; Тепер 1 = натиснуто</code>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    <strong>Інвертовані біти:</strong> S7 (BUSY), S6 (ACK), S5 (PE)
                  </p>
                </div>
              </AlertDescription>
            </Alert>

            <Alert className="border-destructive bg-destructive/10">
              <XCircle className="h-4 w-4 text-destructive" />
              <AlertTitle>Помилка #8: Забуті pull-up резистори</AlertTitle>
              <AlertDescription>
                <div className="mt-2 space-y-2">
                  <p className="text-sm">
                    Входи Status порту потребують pull-up резисторів (1-10кОм до +5V)
                  </p>
                  <div className="bg-primary/20 p-3 rounded">
                    <pre className="text-xs">
{`     +5V
      │
     [R] 4.7kΩ (Pull-up)
      │
      ├─── до Status pin
      │
   [Button]
      │
     GND
`}
                    </pre>
                  </div>
                </div>
              </AlertDescription>
            </Alert>

            <Alert className="border-destructive bg-destructive/10">
              <XCircle className="h-4 w-4 text-destructive" />
              <AlertTitle>Помилка #9: Перевантаження виходів</AlertTitle>
              <AlertDescription>
                <div className="mt-2 space-y-2">
                  <p className="text-sm">
                    Data Port може давати тільки 2.6mA на біт. Для потужніших пристроїв потрібні драйвери!
                  </p>
                  <div className="bg-primary/20 p-3 rounded font-mono text-sm">
                    ✅ Використовуйте:<br/>
                    • ULN2803 (Darlington array) - до 500mA<br/>
                    • 74HC244 (Buffer) - до 35mA<br/>
                    • Транзистори (BC547, 2N2222)
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          </TabsContent>

          <TabsContent value="os" className="space-y-4">
            <Alert className="border-destructive bg-destructive/10">
              <XCircle className="h-4 w-4 text-destructive" />
              <AlertTitle>Помилка #10: Прямий доступ в Windows/Linux</AlertTitle>
              <AlertDescription>
                <div className="mt-2 space-y-2">
                  <div className="bg-destructive/20 p-3 rounded font-mono text-sm">
                    ❌ Не працює:<br/>
                    <code>; Windows/Linux User Mode</code><br/>
                    <code>MOV DX, 378h</code><br/>
                    <code>OUT DX, AL      ; General Protection Fault!</code>
                  </div>
                  <div className="bg-primary/20 p-3 rounded font-mono text-sm">
                    ✅ Linux - використовуйте ioperm():<br/>
                    <code>ioperm(0x378, 3, 1);  // Дозвіл доступу</code><br/>
                    <code>outb(value, 0x378);   // Тепер працює</code><br/>
                    <code><br/></code>
                    ✅ Windows - kernel driver:<br/>
                    <code>// Потрібен .sys драйвер!</code><br/>
                    <code>WRITE_PORT_UCHAR(0x378, value);</code>
                  </div>
                </div>
              </AlertDescription>
            </Alert>

            <Alert className="border-destructive bg-destructive/10">
              <XCircle className="h-4 w-4 text-destructive" />
              <AlertTitle>Помилка #11: Забутий sudo в Linux</AlertTitle>
              <AlertDescription>
                <div className="mt-2 space-y-2">
                  <div className="bg-destructive/20 p-3 rounded font-mono text-sm">
                    ❌ Помилка:<br/>
                    <code>$ ./lpt_program</code><br/>
                    <code>ioperm: Operation not permitted</code>
                  </div>
                  <div className="bg-primary/20 p-3 rounded font-mono text-sm">
                    ✅ Правильно:<br/>
                    <code>$ sudo ./lpt_program</code><br/>
                    <code># або</code><br/>
                    <code>$ sudo chmod +s ./lpt_program</code>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    <strong>Причина:</strong> Потрібні root привілеї для ioperm()/iopl()
                  </p>
                </div>
              </AlertDescription>
            </Alert>

            <Alert className="border-primary bg-primary/10">
              <CheckCircle className="h-4 w-4 text-primary" />
              <AlertTitle>Порада: Перевірка наявності порту</AlertTitle>
              <AlertDescription>
                <div className="bg-primary/20 p-3 rounded font-mono text-sm mt-2">
                  <code>; Перевірка наявності LPT</code><br/>
                  <code>MOV DX, 378h</code><br/>
                  <code>MOV AL, 0AAh    ; 10101010b</code><br/>
                  <code>OUT DX, AL</code><br/>
                  <code>IN AL, DX       ; Читати назад</code><br/>
                  <code>CMP AL, 0AAh    ; Співпадає?</code><br/>
                  <code>JE PORT_OK      ; Так - порт є</code><br/>
                  <code>; Порту немає або вимкнено в BIOS</code>
                </div>
              </AlertDescription>
            </Alert>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
