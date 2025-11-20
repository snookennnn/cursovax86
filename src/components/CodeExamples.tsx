import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code2, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const CodeExamples = () => {
  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success("Код скопійовано!");
  };

  const asmExample = `; Запис у паралельний порт (LPT1)
mov dx, 0x378      ; Адреса порту LPT1
mov al, 0xFF       ; Значення для запису
out dx, al         ; OUT операція

; Читання з порту
mov dx, 0x378      ; Адреса порту
in al, dx          ; IN операція
; Результат в регістрі AL

; Встановлення біта 3
mov dx, 0x378
in al, dx          ; Читаємо поточне значення
or al, 0x08        ; Встановлюємо біт 3 (0000 1000)
out dx, al         ; Записуємо назад

; Скидання біта 5
in al, dx
and al, 0xDF       ; Скидаємо біт 5 (1101 1111)
out dx, al`;

  const cExample = `#include <sys/io.h>
#include <stdio.h>

#define LPT1_PORT 0x378
#define COM1_PORT 0x3F8

int main() {
    // Отримання доступу до портів
    if (iopl(3) < 0) {
        perror("iopl");
        return 1;
    }
    
    // Запис у порт
    outb(0xFF, LPT1_PORT);
    printf("Written 0xFF to LPT1\\n");
    
    // Читання з порту
    unsigned char value = inb(LPT1_PORT);
    printf("Read 0x%02X from LPT1\\n", value);
    
    // Мигання LED на біті 0
    for (int i = 0; i < 10; i++) {
        outb(0x01, LPT1_PORT);  // LED ON
        usleep(500000);         // 500ms
        outb(0x00, LPT1_PORT);  // LED OFF
        usleep(500000);
    }
    
    return 0;
}

// Компіляція: gcc -o port program.c
// Запуск: sudo ./port`;

  const pythonExample = `import time

# Linux: використання /dev/port або ctypes
# Windows: використання inpout32.dll

class PortIO:
    def __init__(self, port=0x378):
        self.port = port
        
    def write(self, value):
        """Запис значення в порт (OUT)"""
        # Linux: ctypes або /dev/port
        # Windows: інтерфейс до inpout32.dll
        print(f"OUT 0x{self.port:X}: 0x{value:02X}")
        
    def read(self):
        """Читання значення з порту (IN)"""
        # Симуляція
        return 0x00

# Використання
lpt = PortIO(0x378)

# Записати всі біти
lpt.write(0xFF)

# Мигання LED
for i in range(10):
    lpt.write(0x01)  # LED ON
    time.sleep(0.5)
    lpt.write(0x00)  # LED OFF
    time.sleep(0.5)

# Встановити біт 3
current = lpt.read()
lpt.write(current | (1 << 3))`;

  const inlineAsmExample = `// Вбудований асемблер в C
#include <stdio.h>

static inline void outb(unsigned char value, 
                        unsigned short port) {
    __asm__ volatile ("outb %0, %1" 
                      : 
                      : "a"(value), "Nd"(port));
}

static inline unsigned char inb(unsigned short port) {
    unsigned char value;
    __asm__ volatile ("inb %1, %0"
                      : "=a"(value)
                      : "Nd"(port));
    return value;
}

void control_led(int led_num, int state) {
    unsigned short port = 0x378;
    unsigned char value = inb(port);
    
    if (state) {
        value |= (1 << led_num);   // Встановити біт
    } else {
        value &= ~(1 << led_num);  // Скинути біт
    }
    
    outb(value, port);
}`;

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Code2 className="w-5 h-5 text-primary" />
          <CardTitle className="text-primary">Приклади коду</CardTitle>
        </div>
        <CardDescription>Робота з портами різними мовами</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="asm" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="asm">ASM</TabsTrigger>
            <TabsTrigger value="c">C</TabsTrigger>
            <TabsTrigger value="python">Python</TabsTrigger>
            <TabsTrigger value="inline">Inline ASM</TabsTrigger>
          </TabsList>

          <TabsContent value="asm" className="space-y-2">
            <div className="relative">
              <Button
                size="sm"
                variant="ghost"
                className="absolute top-2 right-2 z-10"
                onClick={() => copyToClipboard(asmExample)}
              >
                <Copy className="w-4 h-4" />
              </Button>
              <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-xs font-mono border border-border">
                <code className="text-foreground">{asmExample}</code>
              </pre>
            </div>
          </TabsContent>

          <TabsContent value="c" className="space-y-2">
            <div className="relative">
              <Button
                size="sm"
                variant="ghost"
                className="absolute top-2 right-2 z-10"
                onClick={() => copyToClipboard(cExample)}
              >
                <Copy className="w-4 h-4" />
              </Button>
              <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-xs font-mono border border-border">
                <code className="text-foreground">{cExample}</code>
              </pre>
            </div>
          </TabsContent>

          <TabsContent value="python" className="space-y-2">
            <div className="relative">
              <Button
                size="sm"
                variant="ghost"
                className="absolute top-2 right-2 z-10"
                onClick={() => copyToClipboard(pythonExample)}
              >
                <Copy className="w-4 h-4" />
              </Button>
              <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-xs font-mono border border-border">
                <code className="text-foreground">{pythonExample}</code>
              </pre>
            </div>
          </TabsContent>

          <TabsContent value="inline" className="space-y-2">
            <div className="relative">
              <Button
                size="sm"
                variant="ghost"
                className="absolute top-2 right-2 z-10"
                onClick={() => copyToClipboard(inlineAsmExample)}
              >
                <Copy className="w-4 h-4" />
              </Button>
              <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-xs font-mono border border-border">
                <code className="text-foreground">{inlineAsmExample}</code>
              </pre>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
