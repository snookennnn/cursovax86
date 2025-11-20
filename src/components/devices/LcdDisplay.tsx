import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Monitor, Send, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface LcdDisplayProps {
  value: number;
  onValueChange: (value: number) => void;
}

export const LcdDisplay = ({ value, onValueChange }: LcdDisplayProps) => {
  const [displayLine1, setDisplayLine1] = useState("LCD HD44780");
  const [displayLine2, setDisplayLine2] = useState("Ready...");
  const [inputText, setInputText] = useState("");
  const [cursorPos, setCursorPos] = useState(0);
  const { toast } = useToast();

  const sendCommand = (cmd: number) => {
    onValueChange(cmd);
    toast({
      title: "Команда відправлена",
      description: `CMD: 0x${cmd.toString(16).toUpperCase()}`,
    });
  };

  const sendData = (data: number) => {
    onValueChange(data | 0x80); // Set RS=1 for data
    toast({
      title: "Дані відправлені",
      description: `DATA: 0x${data.toString(16).toUpperCase()} ('${String.fromCharCode(data)}')`,
    });
  };

  const writeText = (text: string, line: 1 | 2) => {
    if (text.length > 16) {
      toast({
        title: "Помилка",
        description: "Максимум 16 символів на рядок",
        variant: "destructive",
      });
      return;
    }

    // Set DDRAM address (0x80 for line 1, 0xC0 for line 2)
    sendCommand(line === 1 ? 0x80 : 0xC0);
    
    // Send each character
    for (let i = 0; i < text.length; i++) {
      sendData(text.charCodeAt(i));
    }

    if (line === 1) {
      setDisplayLine1(text.padEnd(16, ' '));
    } else {
      setDisplayLine2(text.padEnd(16, ' '));
    }

    toast({
      title: "Текст записано",
      description: `Рядок ${line}: "${text}"`,
    });
  };

  const clearDisplay = () => {
    sendCommand(0x01); // Clear display
    setDisplayLine1(" ".repeat(16));
    setDisplayLine2(" ".repeat(16));
    setCursorPos(0);
  };

  const commonCommands = [
    { name: "Clear", cmd: 0x01, desc: "Очистити дисплей" },
    { name: "Home", cmd: 0x02, desc: "Курсор в початок" },
    { name: "Display ON", cmd: 0x0C, desc: "Увімкнути дисплей" },
    { name: "Display OFF", cmd: 0x08, desc: "Вимкнути дисплей" },
    { name: "Cursor ON", cmd: 0x0E, desc: "Показати курсор" },
    { name: "Cursor Blink", cmd: 0x0F, desc: "Блимаючий курсор" },
  ];

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-primary flex items-center gap-2">
            <Monitor className="w-5 h-5" />
            LCD HD44780
          </CardTitle>
          <Badge variant="outline">16x2</Badge>
        </div>
        <CardDescription>Текстовий дисплей 16 символів × 2 рядки</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* LCD Display */}
        <div className="bg-[#7aa5d0] p-4 rounded-lg shadow-inner">
          <div className="bg-[#4a7ba7] p-3 rounded font-mono text-lg">
            <div className="flex mb-2">
              {displayLine1.split('').map((char, i) => (
                <div
                  key={`l1-${i}`}
                  className={`w-6 h-8 flex items-center justify-center text-[#bde3ff] ${
                    cursorPos === i ? 'bg-[#bde3ff]/20 animate-pulse' : ''
                  }`}
                >
                  {char}
                </div>
              ))}
            </div>
            <div className="flex">
              {displayLine2.split('').map((char, i) => (
                <div
                  key={`l2-${i}`}
                  className={`w-6 h-8 flex items-center justify-center text-[#bde3ff] ${
                    cursorPos === i + 16 ? 'bg-[#bde3ff]/20 animate-pulse' : ''
                  }`}
                >
                  {char}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Text Input */}
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              placeholder="Введіть текст (max 16 символів)"
              value={inputText}
              onChange={(e) => setInputText(e.target.value.slice(0, 16))}
              maxLength={16}
              className="font-mono"
            />
            <Button onClick={clearDisplay} variant="outline" size="icon">
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => {
                writeText(inputText, 1);
                setInputText("");
              }}
              disabled={!inputText}
              className="flex-1"
            >
              <Send className="w-4 h-4 mr-2" />
              Рядок 1
            </Button>
            <Button
              onClick={() => {
                writeText(inputText, 2);
                setInputText("");
              }}
              disabled={!inputText}
              className="flex-1"
            >
              <Send className="w-4 h-4 mr-2" />
              Рядок 2
            </Button>
          </div>
        </div>

        {/* Quick Commands */}
        <div className="space-y-2">
          <p className="text-sm font-semibold">Швидкі команди:</p>
          <div className="grid grid-cols-2 gap-2">
            {commonCommands.map((cmd) => (
              <Button
                key={cmd.cmd}
                onClick={() => sendCommand(cmd.cmd)}
                variant="outline"
                size="sm"
                className="text-xs"
              >
                {cmd.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Protocol Info */}
        <div className="p-3 bg-muted/50 rounded-md text-xs space-y-1">
          <p className="font-semibold">Протокол HD44780:</p>
          <p>• RS=0 (D7): Команда, RS=1: Дані</p>
          <p>• RW=0: Запис, RW=1: Читання</p>
          <p>• E (Enable): Строб даних</p>
          <p>• D0-D7: Шина даних</p>
          <p className="mt-2 text-primary">
            Поточний байт: 0x{value.toString(16).toUpperCase().padStart(2, '0')}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
