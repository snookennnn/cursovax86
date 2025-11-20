import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { InterpreterState } from "@/lib/assemblyInterpreter";
import { Cpu, HardDrive, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

interface AssemblyVisualizerProps {
  state: InterpreterState;
  currentLine?: number;
  changedRegisters?: Set<string>;
  changedPorts?: Set<number>;
  executionHistory?: Array<{
    line: number;
    instruction: string;
    registers: any;
    timestamp: number;
  }>;
}

export const AssemblyVisualizer = ({ 
  state, 
  currentLine, 
  changedRegisters = new Set(),
  changedPorts = new Set(),
  executionHistory = []
}: AssemblyVisualizerProps) => {
  
  const formatHex = (value: number, digits: number) => {
    return '0x' + value.toString(16).toUpperCase().padStart(digits, '0');
  };

  const formatBinary = (value: number, bits: number) => {
    return value.toString(2).padStart(bits, '0');
  };

  const RegisterDisplay = ({ name, value, bits, changed }: { 
    name: string; 
    value: number; 
    bits: number;
    changed: boolean;
  }) => (
    <div className={cn(
      "flex items-center justify-between p-2 rounded-lg transition-all duration-300",
      changed ? "bg-primary/20 border-2 border-primary animate-pulse" : "bg-muted"
    )}>
      <span className="font-mono font-bold text-sm">{name}</span>
      <div className="flex gap-2 items-center">
        <span className="font-mono text-xs">{formatHex(value, bits / 4)}</span>
        <span className="font-mono text-xs text-muted-foreground">
          {value}
        </span>
      </div>
    </div>
  );

  const PortDisplay = ({ port, value, changed }: { 
    port: number; 
    value: number;
    changed: boolean;
  }) => (
    <div className={cn(
      "flex flex-col gap-1 p-2 rounded-lg transition-all duration-300",
      changed ? "bg-primary/20 border-2 border-primary animate-pulse" : "bg-muted"
    )}>
      <div className="flex items-center justify-between">
        <span className="font-mono font-bold text-sm">{formatHex(port, 4)}</span>
        <span className="font-mono text-xs">{formatHex(value, 2)}</span>
      </div>
      <div className="flex gap-1">
        {formatBinary(value, 8).split('').map((bit, i) => (
          <div
            key={i}
            className={cn(
              "w-4 h-4 flex items-center justify-center rounded text-xs font-mono",
              bit === '1' ? "bg-primary text-primary-foreground" : "bg-muted-foreground/20"
            )}
          >
            {bit}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Registers */}
      <Card className="lg:col-span-1">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Cpu className="w-5 h-5" />
            Регістри
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground mb-2">32-біт регістри</p>
            <RegisterDisplay name="EAX" value={state.registers.EAX} bits={32} changed={changedRegisters.has('EAX')} />
            <RegisterDisplay name="EBX" value={state.registers.EBX} bits={32} changed={changedRegisters.has('EBX')} />
            <RegisterDisplay name="ECX" value={state.registers.ECX} bits={32} changed={changedRegisters.has('ECX')} />
            <RegisterDisplay name="EDX" value={state.registers.EDX} bits={32} changed={changedRegisters.has('EDX')} />
          </div>
          
          <div className="space-y-1 pt-2 border-t">
            <p className="text-xs text-muted-foreground mb-2">16-біт регістри</p>
            <RegisterDisplay name="AX" value={state.registers.AX} bits={16} changed={changedRegisters.has('AX')} />
            <RegisterDisplay name="BX" value={state.registers.BX} bits={16} changed={changedRegisters.has('BX')} />
            <RegisterDisplay name="CX" value={state.registers.CX} bits={16} changed={changedRegisters.has('CX')} />
            <RegisterDisplay name="DX" value={state.registers.DX} bits={16} changed={changedRegisters.has('DX')} />
          </div>

          <div className="space-y-1 pt-2 border-t">
            <p className="text-xs text-muted-foreground mb-2">8-біт регістри</p>
            <div className="grid grid-cols-2 gap-1">
              <RegisterDisplay name="AL" value={state.registers.AL} bits={8} changed={changedRegisters.has('AL')} />
              <RegisterDisplay name="AH" value={state.registers.AH} bits={8} changed={changedRegisters.has('AH')} />
              <RegisterDisplay name="BL" value={state.registers.BL} bits={8} changed={changedRegisters.has('BL')} />
              <RegisterDisplay name="BH" value={state.registers.BH} bits={8} changed={changedRegisters.has('BH')} />
              <RegisterDisplay name="CL" value={state.registers.CL} bits={8} changed={changedRegisters.has('CL')} />
              <RegisterDisplay name="CH" value={state.registers.CH} bits={8} changed={changedRegisters.has('CH')} />
              <RegisterDisplay name="DL" value={state.registers.DL} bits={8} changed={changedRegisters.has('DL')} />
              <RegisterDisplay name="DH" value={state.registers.DH} bits={8} changed={changedRegisters.has('DH')} />
            </div>
          </div>

          <div className="pt-2 border-t">
            <RegisterDisplay name="IP" value={state.registers.IP} bits={16} changed={changedRegisters.has('IP')} />
          </div>
        </CardContent>
      </Card>

      {/* Ports */}
      <Card className="lg:col-span-1">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <HardDrive className="w-5 h-5" />
            Порти I/O
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {Object.entries(state.ports).length > 0 ? (
            Object.entries(state.ports)
              .sort(([a], [b]) => parseInt(a) - parseInt(b))
              .map(([port, value]) => (
                <PortDisplay 
                  key={port} 
                  port={parseInt(port)} 
                  value={value}
                  changed={changedPorts.has(parseInt(port))}
                />
              ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              Порти не використовувались
            </p>
          )}
        </CardContent>
      </Card>

      {/* Execution History */}
      <Card className="lg:col-span-1">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Activity className="w-5 h-5" />
            Історія виконання
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 max-h-[500px] overflow-y-auto">
          {executionHistory.length > 0 ? (
            executionHistory.slice(-20).reverse().map((entry, idx) => (
              <div 
                key={idx}
                className={cn(
                  "flex flex-col gap-1 p-2 rounded-lg text-xs",
                  idx === 0 ? "bg-primary/20 border border-primary" : "bg-muted"
                )}
              >
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs">
                    Line {entry.line + 1}
                  </Badge>
                  <span className="text-muted-foreground">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <code className="font-mono text-xs">{entry.instruction}</code>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              Історія порожня
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
