import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { AssemblyInterpreter, InterpreterState } from "@/lib/assemblyInterpreter";
import { Play, Square, SkipForward, RotateCcw, Code2, Download, Lightbulb } from "lucide-react";
import { toast } from "sonner";
import { AssemblyAutocomplete } from "./AssemblyAutocomplete";
import { AssemblyVisualizer } from "./AssemblyVisualizer";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface AssemblyEditorProps {
  onPortWrite?: (port: number, value: number) => void;
  onPortRead?: (port: number) => number;
}

const defaultCode = `; Приклад програми керування світлодіодами
; Біжучий вогонь через LPT порт (0x378)

MOV DX, 0x378    ; Адреса LPT порту
MOV AL, 01h      ; Початкове значення
MOV CX, 8        ; Лічильник циклів

LOOP_START:
OUT DX, AL       ; Вивести значення в порт
SHL AL, 1        ; Зсув біта вліво
LOOP LOOP_START  ; Повторити CX разів

HLT              ; Зупинка програми`;

interface ExecutionHistoryEntry {
  line: number;
  instruction: string;
  registers: any;
  timestamp: number;
}

export const AssemblyEditor = ({ onPortWrite, onPortRead }: AssemblyEditorProps) => {
  const [code, setCode] = useState(defaultCode);
  const [state, setState] = useState<InterpreterState | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [autocompletePos, setAutocompletePos] = useState({ top: 0, left: 0 });
  const [autocompleteFilter, setAutocompleteFilter] = useState("");
  const [currentLine, setCurrentLine] = useState<number | undefined>();
  const [changedRegisters, setChangedRegisters] = useState<Set<string>>(new Set());
  const [changedPorts, setChangedPorts] = useState<Set<number>>(new Set());
  const [executionHistory, setExecutionHistory] = useState<ExecutionHistoryEntry[]>([]);
  const [breakpoints, setBreakpoints] = useState<Set<number>>(new Set());
  const [previousState, setPreviousState] = useState<InterpreterState | null>(null);
  
  const interpreterRef = useRef<AssemblyInterpreter | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    interpreterRef.current = new AssemblyInterpreter(onPortWrite, onPortRead);
    setState(interpreterRef.current.getState());
  }, [onPortWrite, onPortRead]);

  const detectChanges = (oldState: InterpreterState | null, newState: InterpreterState) => {
    if (!oldState) return;

    const changedRegs = new Set<string>();
    const changedPorts = new Set<number>();

    Object.keys(newState.registers).forEach((reg) => {
      if ((oldState.registers as any)[reg] !== (newState.registers as any)[reg]) {
        changedRegs.add(reg);
      }
    });

    Object.keys(newState.ports).forEach((port) => {
      const portNum = parseInt(port);
      if (oldState.ports[portNum] !== newState.ports[portNum]) {
        changedPorts.add(portNum);
      }
    });

    setChangedRegisters(changedRegs);
    setChangedPorts(changedPorts);

    setTimeout(() => {
      setChangedRegisters(new Set());
      setChangedPorts(new Set());
    }, 1000);
  };

  const handleRun = async () => {
    if (!interpreterRef.current) return;
    
    try {
      await interpreterRef.current.load(code);
      setIsRunning(true);
      setExecutionHistory([]);
      toast.success("Програма запущена");
      
      await interpreterRef.current.run(200);
      const newState = interpreterRef.current.getState();
      setState(newState);
      setIsRunning(false);
      setCurrentLine(undefined);
      
      if (newState.error) {
        toast.error(newState.error);
      } else {
        toast.success("Програма завершена");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Помилка виконання");
      setIsRunning(false);
    }
  };

  const handleStep = async () => {
    if (!interpreterRef.current) return;
    
    try {
      if (!state?.running && state?.registers.IP === 0) {
        await interpreterRef.current.load(code);
        setExecutionHistory([]);
      }
      
      const oldState = interpreterRef.current.getState();
      setPreviousState(oldState);
      
      const canContinue = await interpreterRef.current.step();
      const newState = interpreterRef.current.getState();
      
      const lines = code.split('\n');
      const currentIP = newState.registers.IP - 1;
      if (currentIP >= 0 && currentIP < lines.length) {
        setExecutionHistory(prev => [...prev, {
          line: currentIP,
          instruction: lines[currentIP].trim(),
          registers: { ...newState.registers },
          timestamp: Date.now()
        }]);
      }
      
      setCurrentLine(newState.registers.IP);
      detectChanges(oldState, newState);
      setState(newState);
      
      if (!canContinue) {
        const currentState = interpreterRef.current.getState();
        setCurrentLine(undefined);
        if (currentState.error) {
          toast.error(currentState.error);
        } else {
          toast.info("Програма завершена");
        }
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Помилка виконання");
    }
  };

  const handleStop = () => {
    if (!interpreterRef.current) return;
    interpreterRef.current.reset();
    setState(interpreterRef.current.getState());
    setIsRunning(false);
    setCurrentLine(undefined);
    setExecutionHistory([]);
    toast.info("Програма зупинена");
  };

  const handleReset = () => {
    if (!interpreterRef.current) return;
    interpreterRef.current.reset();
    setState(interpreterRef.current.getState());
    setIsRunning(false);
    setCurrentLine(undefined);
    setExecutionHistory([]);
    setChangedRegisters(new Set());
    setChangedPorts(new Set());
    toast.success("Регістри скинуті");
  };

  const handleExport = () => {
    const data = {
      code,
      finalState: state,
      executionHistory,
      timestamp: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `assembly-session-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Сесію експортовано");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === ' ' && e.ctrlKey) {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const cursorPos = textarea.selectionStart;
      const textBeforeCursor = code.substring(0, cursorPos);
      const currentLineText = textBeforeCursor.split('\n').pop() || '';
      const words = currentLineText.trim().split(/\s+/);
      const lastWord = words[words.length - 1] || '';

      if (lastWord.length > 0) {
        setAutocompleteFilter(lastWord);
        
        const rect = textarea.getBoundingClientRect();
        const lines = textBeforeCursor.split('\n');
        const lineHeight = 20;
        const top = rect.top + (lines.length * lineHeight);
        
        setAutocompletePos({ top, left: rect.left + 10 });
        setShowAutocomplete(true);
      }
    } else if (e.key === 'Escape') {
      setShowAutocomplete(false);
    }
  };

  const handleAutocompleteSelect = (instruction: any) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const cursorPos = textarea.selectionStart;
    const textBeforeCursor = code.substring(0, cursorPos);
    const textAfterCursor = code.substring(cursorPos);
    
    const lastWordStart = textBeforeCursor.lastIndexOf(autocompleteFilter);
    const newCode = 
      textBeforeCursor.substring(0, lastWordStart) + 
      instruction.name + ' ' +
      textAfterCursor;
    
    setCode(newCode);
    setShowAutocomplete(false);
    
    setTimeout(() => {
      textarea.focus();
      const newPos = lastWordStart + instruction.name.length + 1;
      textarea.setSelectionRange(newPos, newPos);
    }, 0);
  };

  const toggleBreakpoint = (lineNum: number) => {
    setBreakpoints(prev => {
      const newBreakpoints = new Set(prev);
      if (newBreakpoints.has(lineNum)) {
        newBreakpoints.delete(lineNum);
      } else {
        newBreakpoints.add(lineNum);
      }
      return newBreakpoints;
    });
  };

  const loadExample = (example: string) => {
    const examples: { [key: string]: string } = {
      blink: `; Блимання всіх LED
MOV DX, 0x378
MOV CX, 5

BLINK_LOOP:
MOV AL, 0xFF
OUT DX, AL
MOV AL, 0x00
OUT DX, AL
LOOP BLINK_LOOP

HLT`,
      counter: `; Лічильник на LED
MOV DX, 0x378
MOV AL, 0

COUNT_LOOP:
OUT DX, AL
INC AL
JMP COUNT_LOOP`,
      inout: `; Читання і запис портів
MOV DX, 0x379    ; Порт статусу
IN AL, DX        ; Прочитати статус
AND AL, 0x80     ; Маска біта BUSY
MOV DX, 0x378    ; Порт даних
OUT DX, AL       ; Вивести результат
HLT`
    };

    setCode(examples[example] || defaultCode);
    handleReset();
    toast.success("Приклад завантажено");
  };

  const codeLines = code.split('\n');

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Code2 className="w-5 h-5" />
                Assembly Редактор
              </CardTitle>
              <CardDescription>
                Розширений редактор з автодоповненням (Ctrl+Space), підказками та візуалізацією
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="icon" onClick={handleExport}>
                      <Download className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Експортувати сесію</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleRun} disabled={isRunning} className="gap-2">
              <Play className="w-4 h-4" />
              Виконати
            </Button>
            <Button onClick={handleStep} variant="outline" disabled={isRunning} className="gap-2">
              <SkipForward className="w-4 h-4" />
              Крок
            </Button>
            <Button onClick={handleStop} variant="outline" disabled={!isRunning} className="gap-2">
              <Square className="w-4 h-4" />
              Стоп
            </Button>
            <Button onClick={handleReset} variant="outline" className="gap-2">
              <RotateCcw className="w-4 h-4" />
              Скинути
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              <Lightbulb className="w-4 h-4" />
              Приклади:
            </span>
            <Badge 
              variant="secondary" 
              className="cursor-pointer hover:bg-primary/20"
              onClick={() => loadExample('blink')}
            >
              Блимання LED
            </Badge>
            <Badge 
              variant="secondary"
              className="cursor-pointer hover:bg-primary/20"
              onClick={() => loadExample('counter')}
            >
              Лічильник
            </Badge>
            <Badge 
              variant="secondary"
              className="cursor-pointer hover:bg-primary/20"
              onClick={() => loadExample('inout')}
            >
              IN/OUT порти
            </Badge>
          </div>

          <div className="relative">
            <div className="flex gap-2">
              <div className="flex flex-col bg-muted rounded-l-md p-2 select-none">
                {codeLines.map((_, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "h-5 px-2 cursor-pointer flex items-center justify-end text-xs font-mono",
                      currentLine === idx && "bg-primary/30",
                      breakpoints.has(idx) && "text-destructive font-bold"
                    )}
                    onClick={() => toggleBreakpoint(idx)}
                  >
                    {breakpoints.has(idx) && "●"} {idx + 1}
                  </div>
                ))}
              </div>
              
              <Textarea
                ref={textareaRef}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={handleKeyDown}
                className="font-mono text-sm min-h-[300px] rounded-l-none"
                placeholder="Введіть Assembly код тут..."
                spellCheck={false}
              />
            </div>

            {showAutocomplete && (
              <AssemblyAutocomplete
                position={autocompletePos}
                filter={autocompleteFilter}
                onSelect={handleAutocompleteSelect}
                onClose={() => setShowAutocomplete(false)}
              />
            )}
          </div>

          {state && state.output.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Вивід програми</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-32">
                  <pre className="text-xs font-mono">{state.output.join('\n')}</pre>
                </ScrollArea>
              </CardContent>
            </Card>
          )}

          {state?.error && (
            <div className="p-3 bg-destructive/10 border border-destructive rounded-lg">
              <p className="text-sm text-destructive font-medium">Помилка: {state.error}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {state && (
        <AssemblyVisualizer
          state={state}
          currentLine={currentLine}
          changedRegisters={changedRegisters}
          changedPorts={changedPorts}
          executionHistory={executionHistory}
        />
      )}
    </div>
  );
};
