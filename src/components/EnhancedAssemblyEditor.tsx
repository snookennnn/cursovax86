import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AssemblyEditor } from "./AssemblyEditor";
import { ProgramManager } from "./ProgramManager";
import { CodeAnalyzer } from "./CodeAnalyzer";
import { InteractiveTutorial } from "./InteractiveTutorial";
import { PerformanceProfiler } from "./PerformanceProfiler";
import { Code2, Save, CheckCircle, BookOpen, Activity } from "lucide-react";

interface EnhancedAssemblyEditorProps {
  onPortWrite?: (port: number, value: number) => void;
  onPortRead?: (port: number) => number;
}

export const EnhancedAssemblyEditor = ({ onPortWrite, onPortRead }: EnhancedAssemblyEditorProps) => {
  const [currentCode, setCurrentCode] = useState("");
  const [executionHistory, setExecutionHistory] = useState<any[]>([]);
  const [interpreterState, setInterpreterState] = useState<any>(null);

  return (
    <Tabs defaultValue="editor" className="w-full">
      <TabsList className="grid w-full grid-cols-5">
        <TabsTrigger value="editor" className="gap-2">
          <Code2 className="w-4 h-4" />
          Редактор
        </TabsTrigger>
        <TabsTrigger value="tutorial" className="gap-2">
          <BookOpen className="w-4 h-4" />
          Туторіали
        </TabsTrigger>
        <TabsTrigger value="manager" className="gap-2">
          <Save className="w-4 h-4" />
          Менеджер
        </TabsTrigger>
        <TabsTrigger value="analyzer" className="gap-2">
          <CheckCircle className="w-4 h-4" />
          Аналізатор
        </TabsTrigger>
        <TabsTrigger value="profiler" className="gap-2">
          <Activity className="w-4 h-4" />
          Профілювання
        </TabsTrigger>
      </TabsList>

      <TabsContent value="editor" className="space-y-6">
        <AssemblyEditor
          onPortWrite={onPortWrite}
          onPortRead={onPortRead}
        />
      </TabsContent>

      <TabsContent value="tutorial" className="space-y-6">
        <InteractiveTutorial onLoadCode={(code) => setCurrentCode(code)} />
      </TabsContent>

      <TabsContent value="manager" className="space-y-6">
        <ProgramManager
          currentCode={currentCode}
          onLoadProgram={(code) => setCurrentCode(code)}
        />
      </TabsContent>

      <TabsContent value="analyzer" className="space-y-6">
        <CodeAnalyzer code={currentCode} />
      </TabsContent>

      <TabsContent value="profiler" className="space-y-6">
        <PerformanceProfiler
          executionHistory={executionHistory}
          state={interpreterState}
        />
      </TabsContent>
    </Tabs>
  );
};
