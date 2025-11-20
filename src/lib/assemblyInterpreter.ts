export interface Registers {
  AL: number;
  AH: number;
  BL: number;
  BH: number;
  CL: number;
  CH: number;
  DL: number;
  DH: number;
  AX: number;
  BX: number;
  CX: number;
  DX: number;
  EAX: number;
  EBX: number;
  ECX: number;
  EDX: number;
  SI: number;
  DI: number;
  IP: number;
  FLAGS: number;
}

export interface InterpreterState {
  registers: Registers;
  memory: Map<number, number>;
  ports: Map<number, number>;
  running: boolean;
  error: string | null;
  output: string[];
}

export class AssemblyInterpreter {
  private state: InterpreterState;
  private instructions: string[];
  private labels: Map<string, number>;
  private onPortWrite?: (port: number, value: number) => void;
  private onPortRead?: (port: number) => number;

  constructor(
    onPortWrite?: (port: number, value: number) => void,
    onPortRead?: (port: number) => number
  ) {
    this.state = this.createInitialState();
    this.instructions = [];
    this.labels = new Map();
    this.onPortWrite = onPortWrite;
    this.onPortRead = onPortRead;
  }

  private createInitialState(): InterpreterState {
    return {
      registers: {
        AL: 0, AH: 0, BL: 0, BH: 0, CL: 0, CH: 0, DL: 0, DH: 0,
        AX: 0, BX: 0, CX: 0, DX: 0,
        EAX: 0, EBX: 0, ECX: 0, EDX: 0,
        SI: 0, DI: 0, IP: 0, FLAGS: 0
      },
      memory: new Map(),
      ports: new Map(),
      running: false,
      error: null,
      output: []
    };
  }

  reset() {
    this.state = this.createInitialState();
    this.instructions = [];
    this.labels.clear();
  }

  getState(): InterpreterState {
    return { ...this.state };
  }

  private parseNumber(str: string): number {
    str = str.trim();
    if (str.endsWith('h') || str.endsWith('H')) {
      return parseInt(str.slice(0, -1), 16);
    }
    if (str.startsWith('0x') || str.startsWith('0X')) {
      return parseInt(str.slice(2), 16);
    }
    if (str.endsWith('b') || str.endsWith('B')) {
      return parseInt(str.slice(0, -1), 2);
    }
    return parseInt(str, 10);
  }

  private getRegisterValue(reg: string): number {
    reg = reg.toUpperCase();
    if (reg in this.state.registers) {
      return this.state.registers[reg as keyof Registers];
    }
    throw new Error(`Unknown register: ${reg}`);
  }

  private setRegisterValue(reg: string, value: number) {
    reg = reg.toUpperCase();
    value = value & 0xFFFFFFFF; // 32-bit mask

    if (reg === 'AL') {
      this.state.registers.AL = value & 0xFF;
      this.state.registers.AX = (this.state.registers.AH << 8) | this.state.registers.AL;
      this.state.registers.EAX = this.state.registers.AX;
    } else if (reg === 'AH') {
      this.state.registers.AH = value & 0xFF;
      this.state.registers.AX = (this.state.registers.AH << 8) | this.state.registers.AL;
      this.state.registers.EAX = this.state.registers.AX;
    } else if (reg === 'AX') {
      this.state.registers.AX = value & 0xFFFF;
      this.state.registers.AL = this.state.registers.AX & 0xFF;
      this.state.registers.AH = (this.state.registers.AX >> 8) & 0xFF;
      this.state.registers.EAX = this.state.registers.AX;
    } else if (reg === 'EAX') {
      this.state.registers.EAX = value;
      this.state.registers.AX = this.state.registers.EAX & 0xFFFF;
      this.state.registers.AL = this.state.registers.AX & 0xFF;
      this.state.registers.AH = (this.state.registers.AX >> 8) & 0xFF;
    } else if (reg === 'DX') {
      this.state.registers.DX = value & 0xFFFF;
      this.state.registers.DL = this.state.registers.DX & 0xFF;
      this.state.registers.DH = (this.state.registers.DX >> 8) & 0xFF;
      this.state.registers.EDX = this.state.registers.DX;
    } else if (reg === 'CX') {
      this.state.registers.CX = value & 0xFFFF;
      this.state.registers.CL = this.state.registers.CX & 0xFF;
      this.state.registers.CH = (this.state.registers.CX >> 8) & 0xFF;
      this.state.registers.ECX = this.state.registers.CX;
    } else if (reg in this.state.registers) {
      this.state.registers[reg as keyof Registers] = value;
    } else {
      throw new Error(`Unknown register: ${reg}`);
    }
  }

  private parseInstruction(line: string): { cmd: string; args: string[] } | null {
    line = line.trim();
    
    // Remove comments
    const commentIndex = line.indexOf(';');
    if (commentIndex !== -1) {
      line = line.substring(0, commentIndex).trim();
    }

    if (!line) return null;

    // Check for labels
    if (line.endsWith(':')) {
      return null; // Labels are processed separately
    }

    const parts = line.split(/\s+/);
    const cmd = parts[0].toUpperCase();
    const args = parts.slice(1).join('').split(',').map(a => a.trim());

    return { cmd, args };
  }

  async load(code: string) {
    this.reset();
    this.instructions = code.split('\n');
    
    // First pass: collect labels
    this.instructions.forEach((line, index) => {
      const trimmed = line.trim();
      if (trimmed.endsWith(':')) {
        const label = trimmed.slice(0, -1).toUpperCase();
        this.labels.set(label, index);
      }
    });
  }

  async step(): Promise<boolean> {
    if (this.state.registers.IP >= this.instructions.length) {
      this.state.running = false;
      return false;
    }

    const line = this.instructions[this.state.registers.IP];
    const instruction = this.parseInstruction(line);

    if (!instruction) {
      this.state.registers.IP++;
      return true;
    }

    try {
      await this.executeInstruction(instruction.cmd, instruction.args);
      this.state.registers.IP++;
      return true;
    } catch (error) {
      this.state.error = error instanceof Error ? error.message : String(error);
      this.state.running = false;
      return false;
    }
  }

  private async executeInstruction(cmd: string, args: string[]) {
    switch (cmd) {
      case 'MOV':
        if (args.length !== 2) throw new Error('MOV requires 2 arguments');
        this.setRegisterValue(args[0], this.parseNumber(args[1]));
        break;

      case 'OUT':
        if (args.length !== 2) throw new Error('OUT requires 2 arguments');
        const outPort = this.parseNumber(args[0]);
        const outValue = this.getRegisterValue(args[1]);
        this.state.ports.set(outPort, outValue);
        if (this.onPortWrite) {
          this.onPortWrite(outPort, outValue);
        }
        this.state.output.push(`OUT 0x${outPort.toString(16)}, ${outValue}`);
        break;

      case 'IN':
        if (args.length !== 2) throw new Error('IN requires 2 arguments');
        const inReg = args[0];
        const inPort = this.parseNumber(args[1]);
        let inValue = 0;
        if (this.onPortRead) {
          inValue = this.onPortRead(inPort);
        } else {
          inValue = this.state.ports.get(inPort) || 0;
        }
        this.setRegisterValue(inReg, inValue);
        this.state.output.push(`IN ${inReg}, 0x${inPort.toString(16)} = ${inValue}`);
        break;

      case 'INC':
        if (args.length !== 1) throw new Error('INC requires 1 argument');
        this.setRegisterValue(args[0], this.getRegisterValue(args[0]) + 1);
        break;

      case 'DEC':
        if (args.length !== 1) throw new Error('DEC requires 1 argument');
        this.setRegisterValue(args[0], this.getRegisterValue(args[0]) - 1);
        break;

      case 'ADD':
        if (args.length !== 2) throw new Error('ADD requires 2 arguments');
        const addVal = this.parseNumber(args[1]);
        this.setRegisterValue(args[0], this.getRegisterValue(args[0]) + addVal);
        break;

      case 'SUB':
        if (args.length !== 2) throw new Error('SUB requires 2 arguments');
        const subVal = this.parseNumber(args[1]);
        this.setRegisterValue(args[0], this.getRegisterValue(args[0]) - subVal);
        break;

      case 'AND':
        if (args.length !== 2) throw new Error('AND requires 2 arguments');
        const andVal = this.parseNumber(args[1]);
        this.setRegisterValue(args[0], this.getRegisterValue(args[0]) & andVal);
        break;

      case 'OR':
        if (args.length !== 2) throw new Error('OR requires 2 arguments');
        const orVal = this.parseNumber(args[1]);
        this.setRegisterValue(args[0], this.getRegisterValue(args[0]) | orVal);
        break;

      case 'XOR':
        if (args.length !== 2) throw new Error('XOR requires 2 arguments');
        const xorVal = this.parseNumber(args[1]);
        this.setRegisterValue(args[0], this.getRegisterValue(args[0]) ^ xorVal);
        break;

      case 'SHL':
      case 'SAL':
        if (args.length !== 2) throw new Error('SHL requires 2 arguments');
        const shlVal = this.parseNumber(args[1]);
        this.setRegisterValue(args[0], this.getRegisterValue(args[0]) << shlVal);
        break;

      case 'SHR':
        if (args.length !== 2) throw new Error('SHR requires 2 arguments');
        const shrVal = this.parseNumber(args[1]);
        this.setRegisterValue(args[0], this.getRegisterValue(args[0]) >>> shrVal);
        break;

      case 'JMP':
        if (args.length !== 1) throw new Error('JMP requires 1 argument');
        const label = args[0].toUpperCase();
        if (!this.labels.has(label)) throw new Error(`Unknown label: ${label}`);
        this.state.registers.IP = this.labels.get(label)! - 1;
        break;

      case 'LOOP':
        if (args.length !== 1) throw new Error('LOOP requires 1 argument');
        this.state.registers.CX--;
        if (this.state.registers.CX > 0) {
          const loopLabel = args[0].toUpperCase();
          if (!this.labels.has(loopLabel)) throw new Error(`Unknown label: ${loopLabel}`);
          this.state.registers.IP = this.labels.get(loopLabel)! - 1;
        }
        break;

      case 'NOP':
        // Do nothing
        break;

      case 'HLT':
        this.state.running = false;
        this.state.output.push('HALT');
        break;

      default:
        throw new Error(`Unknown instruction: ${cmd}`);
    }
  }

  async run(delay: number = 100): Promise<void> {
    this.state.running = true;
    this.state.error = null;

    while (this.state.running && this.state.registers.IP < this.instructions.length) {
      const canContinue = await this.step();
      if (!canContinue) break;
      if (delay > 0) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
}
