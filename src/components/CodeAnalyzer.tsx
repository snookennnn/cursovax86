import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertCircle, AlertTriangle, Info, CheckCircle, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnalysisIssue {
  type: "error" | "warning" | "info" | "success" | "performance";
  line: number;
  message: string;
  suggestion?: string;
}

interface CodeAnalyzerProps {
  code: string;
}

export const CodeAnalyzer = ({ code }: CodeAnalyzerProps) => {
  const [issues, setIssues] = useState<AnalysisIssue[]>([]);
  const [stats, setStats] = useState({
    instructions: 0,
    labels: 0,
    ioOperations: 0,
    loops: 0
  });

  useEffect(() => {
    analyzeCode(code);
  }, [code]);

  const analyzeCode = (code: string) => {
    const lines = code.split('\n');
    const foundIssues: AnalysisIssue[] = [];
    const labelMap = new Set<string>();
    const usedLabels = new Set<string>();
    
    let instructionCount = 0;
    let ioCount = 0;
    let loopCount = 0;

    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      
      // Skip comments and empty lines
      if (!trimmed || trimmed.startsWith(';')) return;

      // Check for labels
      if (trimmed.includes(':')) {
        const label = trimmed.split(':')[0].trim();
        if (labelMap.has(label)) {
          foundIssues.push({
            type: "error",
            line: idx + 1,
            message: `Дублікат мітки "${label}"`,
            suggestion: "Кожна мітка має бути унікальною"
          });
        }
        labelMap.add(label);
      }

      // Remove comments for analysis
      const codeOnly = trimmed.split(';')[0].trim();
      if (!codeOnly) return;

      instructionCount++;

      const upperCode = codeOnly.toUpperCase();

      // Check for I/O operations
      if (upperCode.startsWith('IN ') || upperCode.startsWith('OUT ')) {
        ioCount++;
        
        // Check for proper port usage
        if (upperCode.startsWith('OUT ')) {
          const match = upperCode.match(/OUT\s+(\w+),\s*(\w+)/);
          if (match) {
            const [, port, value] = match;
            if (port === 'DX' && value !== 'AL' && value !== 'AX') {
              foundIssues.push({
                type: "warning",
                line: idx + 1,
                message: "OUT з DX підтримує тільки AL або AX",
                suggestion: "Використовуйте OUT DX, AL або OUT DX, AX"
              });
            }
          }
        }
      }

      // Check for loops
      if (upperCode.startsWith('LOOP ')) {
        loopCount++;
        const labelMatch = upperCode.match(/LOOP\s+(\w+)/);
        if (labelMatch) {
          usedLabels.add(labelMatch[1]);
        }

        foundIssues.push({
          type: "info",
          line: idx + 1,
          message: "LOOP використовує CX як лічильник",
          suggestion: "Переконайтесь що CX ініціалізований перед циклом"
        });
      }

      // Check for JMP
      if (upperCode.startsWith('JMP ')) {
        const labelMatch = upperCode.match(/JMP\s+(\w+)/);
        if (labelMatch) {
          usedLabels.add(labelMatch[1]);
        }
      }

      // Check for shifts without proper register
      if (upperCode.startsWith('SHL ') || upperCode.startsWith('SHR ')) {
        const match = upperCode.match(/(SHL|SHR)\s+(\w+),\s*(\w+)/);
        if (match && match[3] !== '1' && match[3] !== 'CL') {
          foundIssues.push({
            type: "error",
            line: idx + 1,
            message: "Зсув підтримує тільки 1 або CL як лічильник",
            suggestion: "Використовуйте SHL AL, 1 або SHL AL, CL"
          });
        }
      }

      // Check for uninitialized register usage
      if (idx < 5 && (upperCode.includes('CX') || upperCode.includes('ECX'))) {
        if (upperCode.startsWith('LOOP ') && !upperCode.includes('MOV')) {
          foundIssues.push({
            type: "warning",
            line: idx + 1,
            message: "Можлива використання неініціалізованого CX",
            suggestion: "Ініціалізуйте CX перед використанням в LOOP"
          });
        }
      }

      // Performance tips
      if (upperCode.includes('MOV') && upperCode.includes(', 0')) {
        const match = upperCode.match(/MOV\s+(\w+),\s*0/);
        if (match) {
          foundIssues.push({
            type: "performance",
            line: idx + 1,
            message: `Можна оптимізувати: використовуйте XOR ${match[1]}, ${match[1]}`,
            suggestion: `XOR швидший за MOV для обнулення регістра`
          });
        }
      }
    });

    // Check for unused labels
    labelMap.forEach(label => {
      if (!usedLabels.has(label)) {
        foundIssues.push({
          type: "warning",
          line: 0,
          message: `Невикористана мітка "${label}"`,
          suggestion: "Видаліть невикористані мітки для чистоти коду"
        });
      }
    });

    // Check for missing HLT
    const lastLine = lines[lines.length - 1]?.trim().toUpperCase();
    if (!lastLine?.startsWith('HLT')) {
      foundIssues.push({
        type: "warning",
        line: lines.length,
        message: "Програма не має інструкції HLT в кінці",
        suggestion: "Додайте HLT для коректного завершення програми"
      });
    }

    // Add success message if no issues
    if (foundIssues.length === 0) {
      foundIssues.push({
        type: "success",
        line: 0,
        message: "Код виглядає добре!",
        suggestion: "Немає виявлених проблем"
      });
    }

    setIssues(foundIssues);
    setStats({
      instructions: instructionCount,
      labels: labelMap.size,
      ioOperations: ioCount,
      loops: loopCount
    });
  };

  const getIcon = (type: AnalysisIssue["type"]) => {
    switch (type) {
      case "error":
        return <AlertCircle className="w-4 h-4 text-destructive" />;
      case "warning":
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case "info":
        return <Info className="w-4 h-4 text-blue-500" />;
      case "performance":
        return <Zap className="w-4 h-4 text-purple-500" />;
      case "success":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
  };

  const getVariant = (type: AnalysisIssue["type"]) => {
    switch (type) {
      case "error":
        return "destructive";
      case "warning":
        return "default";
      case "info":
        return "secondary";
      case "performance":
        return "outline";
      case "success":
        return "default";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Аналіз коду</span>
          <div className="flex gap-2">
            <Badge variant="outline">{stats.instructions} інструкцій</Badge>
            <Badge variant="outline">{stats.ioOperations} I/O операцій</Badge>
            <Badge variant="outline">{stats.loops} циклів</Badge>
            <Badge variant="outline">{stats.labels} міток</Badge>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px]">
          <div className="space-y-2">
            {issues.map((issue, idx) => (
              <Card
                key={idx}
                className={cn(
                  "p-3",
                  issue.type === "error" && "border-destructive/50",
                  issue.type === "warning" && "border-yellow-500/50",
                  issue.type === "success" && "border-green-500/50"
                )}
              >
                <div className="flex items-start gap-2">
                  {getIcon(issue.type)}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      {issue.line > 0 && (
                        <Badge variant={getVariant(issue.type)} className="text-xs">
                          Рядок {issue.line}
                        </Badge>
                      )}
                      <span className="text-sm font-medium">{issue.message}</span>
                    </div>
                    {issue.suggestion && (
                      <p className="text-xs text-muted-foreground mt-1">
                        💡 {issue.suggestion}
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
