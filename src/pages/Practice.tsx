import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Lightbulb, Zap } from "lucide-react";
import { AssemblyLibrary } from "@/components/AssemblyLibrary";
import { CommonMistakes } from "@/components/CommonMistakes";

export const Practice = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-primary mb-2">
          РОЗДІЛ 3. ПРАКТИЧНА РЕАЛІЗАЦІЯ
        </h2>
        <p className="text-muted-foreground">
          Практичні приклади та реальні схеми підключення
        </p>
      </div>

      <Accordion type="single" collapsible className="space-y-4">
        <AccordionItem value="3.1">
          <Card>
            <AccordionTrigger className="px-6 hover:no-underline">
              <CardTitle className="text-primary">3.1. Керування світлодіодами</CardTitle>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent className="space-y-4">
                <Alert>
                  <Lightbulb className="h-4 w-4" />
                  <AlertDescription>
                    Схема підключення 8 LED до LPT порту через резистори 330Ω
                  </AlertDescription>
                </Alert>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <pre className="text-xs">{`// Біжучий вогник
for (int i = 0; i < 8; i++) {
    outb(1 << i, 0x378);
    usleep(200000);
}`}</pre>
                </div>
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>

        <AccordionItem value="3.2">
          <Card>
            <AccordionTrigger className="px-6 hover:no-underline">
              <CardTitle className="text-primary">3.2. Світлофор</CardTitle>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <pre className="text-xs">{`// Червоний (D0), Жовтий (D1), Зелений (D2)
#define RED    0x01
#define YELLOW 0x02
#define GREEN  0x04

// Цикл світлофора
while(1) {
    outb(RED, 0x378);    sleep(5);
    outb(YELLOW, 0x378); sleep(2);
    outb(GREEN, 0x378);  sleep(5);
    outb(YELLOW, 0x378); sleep(2);
}`}</pre>
                </div>
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>

        <AccordionItem value="3.3">
          <Card>
            <AccordionTrigger className="px-6 hover:no-underline">
              <CardTitle className="text-primary">3.3. Читання кнопок</CardTitle>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <pre className="text-xs">{`// Читання з Status Register
uint8_t status = inb(0x379);
if (status & 0x40) {  // ~ACK біт
    printf("Кнопка натиснута\\n");
}`}</pre>
                </div>
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>

        <AccordionItem value="3.4">
          <Card>
            <AccordionTrigger className="px-6 hover:no-underline">
              <CardTitle className="text-primary">3.4. Кроковий двигун</CardTitle>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <pre className="text-xs">{`// Послідовність для повного кроку
uint8_t steps[] = {0x01, 0x02, 0x04, 0x08};
for (int i = 0; i < 200; i++) {
    outb(steps[i % 4], 0x378);
    usleep(5000);
}`}</pre>
                </div>
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>

        <AccordionItem value="3.5">
          <Card>
            <AccordionTrigger className="px-6 hover:no-underline">
              <CardTitle className="text-primary">3.5. LCD дисплей HD44780</CardTitle>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <pre className="text-xs">{`void lcd_send(uint8_t data, int rs) {
    outb(data, 0x378);           // Дані
    outb(rs ? 0x05 : 0x04, 0x37A); // RS + Enable
    usleep(1);
    outb(rs ? 0x01 : 0x00, 0x37A); // Disable
    usleep(50);
}`}</pre>
                </div>
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>
      </Accordion>

      <Card>
        <CardHeader>
          <CardTitle className="text-primary">3.6. Висновки</CardTitle>
        </CardHeader>
        <CardContent className="text-sm">
          <p>Практичні приклади демонструють реальне застосування програмування портів для керування різноманітними пристроями.</p>
        </CardContent>
      </Card>

      <AssemblyLibrary />
      <CommonMistakes />
    </div>
  );
};
