import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Book, Code, Cpu, Wrench } from "lucide-react";

interface NavigationProps {
  children: {
    theory: React.ReactNode;
    methods: React.ReactNode;
    practice: React.ReactNode;
    simulator: React.ReactNode;
  };
}

export const Navigation = ({ children }: NavigationProps) => {
  return (
    <Tabs defaultValue="simulator" className="w-full">
      <TabsList className="grid w-full grid-cols-4 mb-6">
        <TabsTrigger value="simulator">
          <Cpu className="w-4 h-4 mr-2" />
          Симулятор
        </TabsTrigger>
        <TabsTrigger value="theory">
          <Book className="w-4 h-4 mr-2" />
          Розділ 1: Теорія
        </TabsTrigger>
        <TabsTrigger value="methods">
          <Code className="w-4 h-4 mr-2" />
          Розділ 2: Методи
        </TabsTrigger>
        <TabsTrigger value="practice">
          <Wrench className="w-4 h-4 mr-2" />
          Розділ 3: Практика
        </TabsTrigger>
      </TabsList>

      <TabsContent value="simulator">{children.simulator}</TabsContent>
      <TabsContent value="theory">{children.theory}</TabsContent>
      <TabsContent value="methods">{children.methods}</TabsContent>
      <TabsContent value="practice">{children.practice}</TabsContent>
    </Tabs>
  );
};
