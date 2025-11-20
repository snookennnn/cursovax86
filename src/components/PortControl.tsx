import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download, Upload, RotateCcw } from "lucide-react";
import { toast } from "sonner";

interface PortControlProps {
  currentValue: number;
  onWrite: (value: number) => void;
  onRead: () => number;
  portName: string;
}

export const PortControl = ({ currentValue, onWrite, onRead, portName }: PortControlProps) => {
  const [inputValue, setInputValue] = useState("");
  const [inputFormat, setInputFormat] = useState<"hex" | "dec" | "bin">("hex");

  const handleWrite = () => {
    let value = 0;
    try {
      if (inputFormat === "hex") {
        value = parseInt(inputValue, 16);
      } else if (inputFormat === "dec") {
        value = parseInt(inputValue, 10);
      } else if (inputFormat === "bin") {
        value = parseInt(inputValue, 2);
      }

      if (isNaN(value) || value < 0 || value > 255) {
        toast.error("Некоректне значення! (0-255)");
        return;
      }

      onWrite(value);
      setInputValue("");
      toast.success(`OUT ${portName}: 0x${value.toString(16).toUpperCase()}`);
    } catch (e) {
      toast.error("Помилка парсингу значення");
    }
  };

  const handleRead = () => {
    const value = onRead();
    toast.success(`IN ${portName}: 0x${value.toString(16).toUpperCase()}`);
  };

  const presetButtons = [
    { label: "All ON", value: 0xFF },
    { label: "All OFF", value: 0x00 },
    { label: "Odd bits", value: 0xAA },
    { label: "Even bits", value: 0x55 },
  ];

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="value-input">Значення для запису (OUT)</Label>
        <div className="flex gap-2">
          <select
            value={inputFormat}
            onChange={(e) => setInputFormat(e.target.value as "hex" | "dec" | "bin")}
            className="px-3 py-2 bg-input border border-border rounded-md text-sm"
          >
            <option value="hex">HEX</option>
            <option value="dec">DEC</option>
            <option value="bin">BIN</option>
          </select>
          <Input
            id="value-input"
            type="text"
            placeholder={inputFormat === "hex" ? "FF" : inputFormat === "dec" ? "255" : "11111111"}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="flex-1 font-mono"
            onKeyDown={(e) => e.key === "Enter" && handleWrite()}
          />
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={handleWrite} className="flex-1 bg-primary hover:bg-primary/90">
          <Download className="w-4 h-4 mr-2" />
          OUT (Write)
        </Button>
        <Button onClick={handleRead} variant="outline" className="flex-1">
          <Upload className="w-4 h-4 mr-2" />
          IN (Read)
        </Button>
      </div>

      <div className="pt-4 border-t border-border">
        <Label className="mb-3 block">Швидкі пресети</Label>
        <div className="grid grid-cols-2 gap-2">
          {presetButtons.map((preset) => (
            <Button
              key={preset.label}
              onClick={() => onWrite(preset.value)}
              variant="secondary"
              size="sm"
              className="font-mono"
            >
              {preset.label}
              <span className="ml-2 text-xs opacity-70">
                0x{preset.value.toString(16).toUpperCase()}
              </span>
            </Button>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-border">
        <Button
          onClick={() => onWrite(0)}
          variant="outline"
          size="sm"
          className="w-full"
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          Скинути порт
        </Button>
      </div>
    </div>
  );
};
