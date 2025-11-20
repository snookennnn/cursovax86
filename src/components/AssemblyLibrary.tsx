import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Copy, Play } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface AssemblyProgram {
  title: string;
  description: string;
  difficulty: "Початковий" | "Середній" | "Просунутий";
  code: string;
  explanation: string;
}

interface AssemblyLibraryProps {
  onLoadProgram?: (code: string) => void;
}

const programs: AssemblyProgram[] = [
  {
    title: "Мигання одним LED",
    description: "Базовий приклад керування одним світлодіодом",
    difficulty: "Початковий",
    code: `; Мигання LED на біті D0
MOV AL, 01h    ; Встановити біт D0
OUT 378h, AL   ; Вивести на порт
CALL DELAY     ; Затримка
MOV AL, 00h    ; Скинути біт D0
OUT 378h, AL   ; Вивести на порт
CALL DELAY     ; Затримка
JMP START      ; Повторити

DELAY:
MOV CX, 0FFFFh ; Лічильник затримки
DELAY_LOOP:
LOOP DELAY_LOOP
RET`,
    explanation: "Програма циклічно вмикає та вимикає світлодіод на біті D0 порту 0x378. Використовується затримка через цикл для створення видимого мигання."
  },
  {
    title: "Біжучий вогонь",
    description: "Анімація світлодіодів зліва направо",
    difficulty: "Початковий",
    code: `; Біжучий вогонь (Running Light)
MOV AL, 01h    ; Початкове значення
START:
OUT 378h, AL   ; Вивести на порт
CALL DELAY     ; Затримка
SHL AL, 1      ; Зсув вліво
JNZ START      ; Якщо не 0, продовжити
JMP RESET      ; Інакше скинути

RESET:
MOV AL, 01h    ; Почати з D0
JMP START

DELAY:
MOV CX, 8000h
DELAY_LOOP:
LOOP DELAY_LOOP
RET`,
    explanation: "Світлодіоди послідовно загоряються від D0 до D7. Інструкція SHL зсуває біти вліво, створюючи ефект руху."
  },
  {
    title: "Світлофор",
    description: "Симуляція роботи світлофора",
    difficulty: "Середній",
    code: `; Світлофор на D0-D2
; D0 = Червоний, D1 = Жовтий, D2 = Зелений
START:
; Зелений
MOV AL, 04h    ; 00000100b
OUT 378h, AL
CALL LONG_DELAY

; Жовтий
MOV AL, 02h    ; 00000010b
OUT 378h, AL
CALL SHORT_DELAY

; Червоний
MOV AL, 01h    ; 00000001b
OUT 378h, AL
CALL LONG_DELAY

; Червоний + Жовтий
MOV AL, 03h    ; 00000011b
OUT 378h, AL
CALL SHORT_DELAY

JMP START

LONG_DELAY:
MOV CX, 0FFFFh
LD1: LOOP LD1
RET

SHORT_DELAY:
MOV CX, 5000h
SD1: LOOP SD1
RET`,
    explanation: "Програма імітує роботу світлофора з різними тривалостями сигналів. Використовуються дві затримки: довга для зеленого/червоного, коротка для жовтого."
  },
  {
    title: "Кроковий двигун (Half-step)",
    description: "Керування кроковим двигуном у напівкроковому режимі",
    difficulty: "Просунутий",
    code: `; Half-step режим для 4-фазного двигуна
; D0-D3 = фази A, B, C, D
START:
MOV SI, OFFSET SEQUENCE
MOV CX, 8      ; 8 кроків у послідовності

STEP_LOOP:
MOV AL, [SI]   ; Завантажити крок
OUT 378h, AL   ; Вивести на порт
CALL DELAY     ; Затримка між кроками
INC SI         ; Наступний крок
LOOP STEP_LOOP
JMP START      ; Повторити

SEQUENCE:
DB 01h, 03h, 02h, 06h
DB 04h, 0Ch, 08h, 09h

DELAY:
MOV DX, 100    ; Зовнішній лічильник
OUTER:
MOV CX, 500    ; Внутрішній лічильник
INNER:
LOOP INNER
DEC DX
JNZ OUTER
RET`,
    explanation: "Half-step режим подвоює роздільну здатність двигуна. Послідовність активує фази по черзі та парами, створюючи проміжні позиції."
  },
  {
    title: "LCD ініціалізація",
    description: "Ініціалізація LCD дисплея через LPT",
    difficulty: "Просунутий",
    code: `; Ініціалізація LCD 16x2 (4-bit режим)
; D4-D7 = Дані, D2 = E, D1 = RW, D0 = RS

INIT_LCD:
CALL WAIT_50MS ; Чекати >40мс після включення

; Function Set (8-bit mode)
MOV AL, 30h
CALL SEND_CMD_8BIT
CALL WAIT_5MS

; Function Set (8-bit mode)
MOV AL, 30h
CALL SEND_CMD_8BIT
CALL WAIT_150US

; Function Set (8-bit mode)
MOV AL, 30h
CALL SEND_CMD_8BIT

; Function Set (4-bit mode)
MOV AL, 20h
CALL SEND_CMD_8BIT

; 4-bit, 2 lines, 5x8 font
MOV AL, 28h
CALL SEND_CMD

; Display ON, Cursor OFF
MOV AL, 0Ch
CALL SEND_CMD

; Clear Display
MOV AL, 01h
CALL SEND_CMD
CALL WAIT_2MS

; Entry Mode
MOV AL, 06h
CALL SEND_CMD
RET

SEND_CMD:
; Відправити команду в 4-bit режимі
PUSH AX
; Старший nibble
AND AL, 0F0h
OUT 378h, AL
CALL PULSE_E
POP AX
; Молодший nibble
SHL AL, 4
OUT 378h, AL
CALL PULSE_E
RET

SEND_CMD_8BIT:
OUT 378h, AL
CALL PULSE_E
RET

PULSE_E:
; Імпульс на Enable (D2)
OR AL, 04h
OUT 378h, AL
CALL WAIT_1US
AND AL, 0FBh
OUT 378h, AL
RET`,
    explanation: "Повна послідовність ініціалізації LCD у 4-bit режимі відповідно до специфікації HD44780. Включає всі необхідні затримки та перехід з 8-bit в 4-bit режим."
  },
  {
    title: "Читання кнопок",
    description: "Читання стану кнопок з Status порту",
    difficulty: "Середній",
    code: `; Читання кнопок з Status порту (0x379)
; S7-S3 = Кнопки (біти інвертовані)

MAIN:
CALL READ_BUTTONS
TEST AL, 80h   ; Перевірити S7 (BUSY)
JNZ BUTTON1_PRESSED

TEST AL, 40h   ; Перевірити S6 (ACK)
JNZ BUTTON2_PRESSED

TEST AL, 20h   ; Перевірити S5 (PE)
JNZ BUTTON3_PRESSED

JMP MAIN

BUTTON1_PRESSED:
MOV AL, 01h    ; Увімкнути LED D0
OUT 378h, AL
JMP MAIN

BUTTON2_PRESSED:
MOV AL, 02h    ; Увімкнути LED D1
OUT 378h, AL
JMP MAIN

BUTTON3_PRESSED:
MOV AL, 04h    ; Увімкнути LED D2
OUT 378h, AL
JMP MAIN

READ_BUTTONS:
IN AL, 379h    ; Читати Status порт
NOT AL         ; Інвертувати біти
RET`,
    explanation: "Програма зчитує стан кнопок підключених до Status порту. Біти інвертуються, оскільки входи Status порту мають інверсну логіку."
  },
  {
    title: "PWM симуляція",
    description: "Програмна модуляція ширини імпульсу",
    difficulty: "Просунутий",
    code: `; PWM на D0 з регульованою яскравістю
; Duty cycle змінюється від 0% до 100%

START:
MOV BL, 0      ; Початковий duty cycle

PWM_LOOP:
MOV CL, 100    ; Період = 100 ітерацій

PERIOD:
CMP BL, CL     ; Порівняти з поточною ітерацією
JA LED_OFF     ; Якщо duty > ітерація, вимкнути

LED_ON:
MOV AL, 01h
OUT 378h, AL
JMP NEXT_ITER

LED_OFF:
MOV AL, 00h
OUT 378h, AL

NEXT_ITER:
CALL SHORT_DELAY
DEC CL
JNZ PERIOD

; Збільшити duty cycle
INC BL
CMP BL, 100
JBE PWM_LOOP

; Зменшити duty cycle
DEC_LOOP:
DEC BL
JZ START

MOV CL, 100
DEC_PERIOD:
CMP BL, CL
JA DEC_OFF

MOV AL, 01h
OUT 378h, AL
JMP DEC_NEXT

DEC_OFF:
MOV AL, 00h
OUT 378h, AL

DEC_NEXT:
CALL SHORT_DELAY
DEC CL
JNZ DEC_PERIOD

CMP BL, 0
JA DEC_LOOP
JMP START

SHORT_DELAY:
PUSH CX
MOV CX, 50
SD: LOOP SD
POP CX
RET`,
    explanation: "Симуляція PWM для плавної зміни яскравості LED. Duty cycle змінюється від 0 до 100%, створюючи ефект затемнення та освітлення."
  }
];

export const AssemblyLibrary = ({ onLoadProgram }: AssemblyLibraryProps) => {
  const copyToClipboard = (code: string, title: string) => {
    navigator.clipboard.writeText(code);
    toast({
      title: "Скопійовано! 📋",
      description: `Код "${title}" скопійовано в буфер обміну`,
    });
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Початковий":
        return "bg-green-500/20 text-green-700 dark:text-green-400 border-green-500/50";
      case "Середній":
        return "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 border-yellow-500/50";
      case "Просунутий":
        return "bg-red-500/20 text-red-700 dark:text-red-400 border-red-500/50";
      default:
        return "";
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-primary flex items-center gap-2">
          <BookOpen className="w-6 h-6" />
          Бібліотека Assembly програм
        </CardTitle>
        <CardDescription>
          Готові приклади програм для LPT порту з поясненнями
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="0" className="w-full">
          <TabsList className="grid grid-cols-4 lg:grid-cols-8 w-full gap-1">
            {programs.map((_, index) => (
              <TabsTrigger key={index} value={index.toString()} className="text-xs">
                #{index + 1}
              </TabsTrigger>
            ))}
          </TabsList>

          {programs.map((program, index) => (
            <TabsContent key={index} value={index.toString()} className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-primary">{program.title}</h3>
                  <p className="text-sm text-muted-foreground">{program.description}</p>
                </div>
                <Badge className={getDifficultyColor(program.difficulty)}>
                  {program.difficulty}
                </Badge>
              </div>

              <div className="bg-muted/30 p-4 rounded-lg border border-border">
                <pre className="text-xs font-mono overflow-x-auto whitespace-pre">
                  {program.code}
                </pre>
              </div>

              <div className="bg-primary/10 p-4 rounded-lg border border-primary/20">
                <p className="text-sm font-semibold mb-2">Пояснення:</p>
                <p className="text-sm text-muted-foreground">{program.explanation}</p>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => copyToClipboard(program.code, program.title)}
                  variant="outline"
                  className="flex-1"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Копіювати код
                </Button>
                {onLoadProgram && (
                  <Button
                    onClick={() => {
                      onLoadProgram(program.code);
                      toast({
                        title: "Завантажено! ⚡",
                        description: `Програму "${program.title}" завантажено в редактор`,
                      });
                    }}
                    className="flex-1"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Завантажити в редактор
                  </Button>
                )}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
};
