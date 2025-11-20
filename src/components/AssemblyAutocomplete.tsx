import { useState, useEffect } from "react";
import { Command, CommandGroup, CommandItem, CommandList } from "@/components/ui/command";
import { Card } from "@/components/ui/card";

interface Instruction {
  name: string;
  syntax: string;
  description: string;
  examples: string[];
}

const INSTRUCTIONS: Instruction[] = [
  {
    name: "MOV",
    syntax: "MOV dest, src",
    description: "Копіює дані з джерела в призначення",
    examples: ["MOV AX, 1234h", "MOV AL, BL", "MOV [1000h], AX"]
  },
  {
    name: "IN",
    syntax: "IN accum, port",
    description: "Зчитує байт/слово з порту введення",
    examples: ["IN AL, 0x378", "IN AX, DX"]
  },
  {
    name: "OUT",
    syntax: "OUT port, accum",
    description: "Виводить байт/слово в порт виведення",
    examples: ["OUT 0x378, AL", "OUT DX, AX"]
  },
  {
    name: "INS",
    syntax: "INS dest, DX",
    description: "Зчитує рядок з порту в пам'ять (ES:DI)",
    examples: ["INS BYTE PTR [DI], DX", "INS WORD PTR [DI], DX"]
  },
  {
    name: "OUTS",
    syntax: "OUTS DX, src",
    description: "Виводить рядок з пам'яті (DS:SI) в порт",
    examples: ["OUTS DX, BYTE PTR [SI]", "OUTS DX, WORD PTR [SI]"]
  },
  {
    name: "ADD",
    syntax: "ADD dest, src",
    description: "Додає значення джерела до призначення",
    examples: ["ADD AX, 10", "ADD AL, BL"]
  },
  {
    name: "SUB",
    syntax: "SUB dest, src",
    description: "Віднімає значення джерела від призначення",
    examples: ["SUB AX, 5", "SUB CX, DX"]
  },
  {
    name: "INC",
    syntax: "INC dest",
    description: "Збільшує значення на 1",
    examples: ["INC AX", "INC CX"]
  },
  {
    name: "DEC",
    syntax: "DEC dest",
    description: "Зменшує значення на 1",
    examples: ["DEC CX", "DEC BX"]
  },
  {
    name: "AND",
    syntax: "AND dest, src",
    description: "Побітове логічне І",
    examples: ["AND AL, 0Fh", "AND AX, BX"]
  },
  {
    name: "OR",
    syntax: "OR dest, src",
    description: "Побітове логічне АБО",
    examples: ["OR AL, 80h", "OR AX, BX"]
  },
  {
    name: "XOR",
    syntax: "XOR dest, src",
    description: "Побітове виключне АБО",
    examples: ["XOR AX, AX", "XOR AL, BL"]
  },
  {
    name: "SHL",
    syntax: "SHL dest, count",
    description: "Зсув вліво (логічний)",
    examples: ["SHL AL, 1", "SHL AX, CL"]
  },
  {
    name: "SHR",
    syntax: "SHR dest, count",
    description: "Зсув вправо (логічний)",
    examples: ["SHR AL, 1", "SHR AX, CL"]
  },
  {
    name: "JMP",
    syntax: "JMP label",
    description: "Безумовний перехід до мітки",
    examples: ["JMP START", "JMP LOOP_END"]
  },
  {
    name: "LOOP",
    syntax: "LOOP label",
    description: "Цикл: зменшує CX і переходить до мітки, якщо CX ≠ 0",
    examples: ["LOOP LOOP_START", "LOOP REPEAT"]
  },
  {
    name: "NOP",
    syntax: "NOP",
    description: "Порожня операція (затримка)",
    examples: ["NOP"]
  },
  {
    name: "HLT",
    syntax: "HLT",
    description: "Зупинка програми",
    examples: ["HLT"]
  }
];

interface AssemblyAutocompleteProps {
  position: { top: number; left: number };
  filter: string;
  onSelect: (instruction: Instruction) => void;
  onClose: () => void;
}

export const AssemblyAutocomplete = ({ position, filter, onSelect, onClose }: AssemblyAutocompleteProps) => {
  const [filtered, setFiltered] = useState<Instruction[]>([]);

  useEffect(() => {
    const normalizedFilter = filter.toUpperCase();
    const results = INSTRUCTIONS.filter(inst => 
      inst.name.startsWith(normalizedFilter)
    ).slice(0, 8);
    setFiltered(results);
  }, [filter]);

  if (filtered.length === 0) return null;

  return (
    <Card 
      className="absolute z-50 w-96 shadow-lg border-primary/20"
      style={{ top: position.top, left: position.left }}
    >
      <Command className="rounded-lg border-0">
        <CommandList>
          <CommandGroup>
            {filtered.map((inst) => (
              <CommandItem
                key={inst.name}
                onSelect={() => onSelect(inst)}
                className="cursor-pointer"
              >
                <div className="flex flex-col gap-1 w-full">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-primary">{inst.name}</span>
                    <span className="font-mono text-xs text-muted-foreground">{inst.syntax}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{inst.description}</p>
                  {inst.examples.length > 0 && (
                    <code className="text-xs bg-muted px-1 py-0.5 rounded">
                      {inst.examples[0]}
                    </code>
                  )}
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </Card>
  );
};

export const getInstructionHelp = (instruction: string): Instruction | undefined => {
  return INSTRUCTIONS.find(inst => inst.name === instruction.toUpperCase());
};
