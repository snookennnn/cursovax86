import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Circle, BookOpen, Award, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Tutorial {
  id: string;
  title: string;
  description: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  tasks: TutorialTask[];
}

interface TutorialTask {
  title: string;
  description: string;
  starterCode: string;
  expectedOutput?: string;
  hints: string[];
  solution: string;
}

const tutorials: Tutorial[] = [
  {
    id: "basics",
    title: "Основи Assembly та LPT порту",
    description: "Навчіться працювати з регістрами та портами введення-виведення",
    difficulty: "beginner",
    tasks: [
      {
        title: "Перша програма: вивід в порт",
        description: "Виведіть значення 0xFF в LPT порт (0x378)",
        starterCode: `; Завдання: вивести 0xFF в порт 0x378
; Підказка: використайте MOV для встановлення значень
; та OUT для виводу в порт

MOV DX, ???     ; Адреса порту
MOV AL, ???     ; Значення для виводу
OUT ???, ???    ; Вивести в порт
HLT`,
        hints: [
          "DX має містити адресу порту (0x378)",
          "AL має містити значення для виводу (0xFF)",
          "OUT використовує формат: OUT DX, AL"
        ],
        solution: `MOV DX, 0x378
MOV AL, 0xFF
OUT DX, AL
HLT`
      },
      {
        title: "Використання циклів",
        description: "Виведіть числа від 0 до 7 в порт",
        starterCode: `; Завдання: вивести числа 0-7 в порт
; Використайте LOOP для циклу

MOV DX, 0x378
MOV AL, 0
MOV CX, ???    ; Кількість ітерацій

LOOP_START:
OUT DX, AL
INC AL
LOOP ???

HLT`,
        hints: [
          "CX визначає кількість ітерацій (8)",
          "LOOP автоматично зменшує CX",
          "LOOP переходить до мітки якщо CX != 0"
        ],
        solution: `MOV DX, 0x378
MOV AL, 0
MOV CX, 8

LOOP_START:
OUT DX, AL
INC AL
LOOP LOOP_START

HLT`
      }
    ]
  },
  {
    id: "patterns",
    title: "Створення патернів світла",
    description: "Навчіться створювати різні патерни на LED індикаторах",
    difficulty: "intermediate",
    tasks: [
      {
        title: "Біжучий вогонь",
        description: "Створіть ефект біжучого вогню використовуючи зсув",
        starterCode: `; Завдання: біжучий вогонь від D0 до D7
; Використайте SHL для зсуву біта

MOV DX, 0x378
MOV AL, ???    ; Початкове значення
MOV CX, ???    ; Кількість позицій

SHIFT_LOOP:
OUT DX, AL
SHL AL, ???    ; Зсув вліво
LOOP SHIFT_LOOP

HLT`,
        hints: [
          "Почніть з AL = 1 (біт D0)",
          "SHL AL, 1 зсуває біт вліво на одну позицію",
          "Потрібно 8 ітерацій для всіх LED"
        ],
        solution: `MOV DX, 0x378
MOV AL, 1
MOV CX, 8

SHIFT_LOOP:
OUT DX, AL
SHL AL, 1
LOOP SHIFT_LOOP

HLT`
      },
      {
        title: "Шаховий патерн",
        description: "Створіть чергування 0xAA та 0x55",
        starterCode: `; Завдання: чергувати патерни 0xAA та 0x55
; Використайте XOR для перемикання

MOV DX, 0x378
MOV AL, 0xAA
MOV CX, 6

TOGGLE_LOOP:
OUT DX, AL
XOR AL, ???    ; Перемкнути патерн
LOOP TOGGLE_LOOP

HLT`,
        hints: [
          "0xAA XOR 0xFF = 0x55",
          "0x55 XOR 0xFF = 0xAA",
          "XOR з 0xFF інвертує всі біти"
        ],
        solution: `MOV DX, 0x378
MOV AL, 0xAA
MOV CX, 6

TOGGLE_LOOP:
OUT DX, AL
XOR AL, 0xFF
LOOP TOGGLE_LOOP

HLT`
      }
    ]
  },
  {
    id: "advanced",
    title: "Складні операції з портами",
    description: "Робота з кількома портами та складна логіка",
    difficulty: "advanced",
    tasks: [
      {
        title: "Читання та обробка статусу",
        description: "Прочитайте статус порту та виведіть обробленні дані",
        starterCode: `; Завдання: прочитати статус (0x379)
; виділити біт BUSY (біт 7) та вивести в порт даних

MOV DX, 0x379
IN AL, ???
AND AL, ???      ; Маска для біта 7
MOV DX, 0x378
OUT DX, AL
HLT`,
        hints: [
          "IN AL, DX читає з порту в DX",
          "Біт 7 = 0x80 (10000000)",
          "AND виділяє потрібний біт"
        ],
        solution: `MOV DX, 0x379
IN AL, DX
AND AL, 0x80
MOV DX, 0x378
OUT DX, AL
HLT`
      }
    ]
  }
];

interface InteractiveTutorialProps {
  onLoadCode: (code: string) => void;
}

export const InteractiveTutorial = ({ onLoadCode }: InteractiveTutorialProps) => {
  const [selectedTutorial, setSelectedTutorial] = useState<Tutorial | null>(null);
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [showHints, setShowHints] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  const currentTask = selectedTutorial?.tasks[currentTaskIndex];
  const progress = selectedTutorial 
    ? (currentTaskIndex / selectedTutorial.tasks.length) * 100 
    : 0;

  const handleSelectTutorial = (tutorial: Tutorial) => {
    setSelectedTutorial(tutorial);
    setCurrentTaskIndex(0);
    setShowHints(false);
    setShowSolution(false);
    onLoadCode(tutorial.tasks[0].starterCode);
  };

  const handleLoadStarterCode = () => {
    if (currentTask) {
      onLoadCode(currentTask.starterCode);
      toast.info("Стартовий код завантажено");
    }
  };

  const handleShowSolution = () => {
    if (currentTask) {
      onLoadCode(currentTask.solution);
      setShowSolution(true);
      toast.success("Рішення показано");
    }
  };

  const handleNextTask = () => {
    if (selectedTutorial && currentTaskIndex < selectedTutorial.tasks.length - 1) {
      const nextIndex = currentTaskIndex + 1;
      setCurrentTaskIndex(nextIndex);
      setShowHints(false);
      setShowSolution(false);
      onLoadCode(selectedTutorial.tasks[nextIndex].starterCode);
    } else {
      toast.success("Туторіал завершено! 🎉");
    }
  };

  const handleMarkComplete = () => {
    if (currentTask && selectedTutorial) {
      const taskId = `${selectedTutorial.id}-${currentTaskIndex}`;
      setCompletedTasks(prev => new Set([...prev, taskId]));
      toast.success("Завдання виконано! ✓");
    }
  };

  const getDifficultyColor = (difficulty: Tutorial["difficulty"]) => {
    switch (difficulty) {
      case "beginner": return "bg-green-500";
      case "intermediate": return "bg-yellow-500";
      case "advanced": return "bg-red-500";
    }
  };

  if (!selectedTutorial) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Інтерактивні туторіали
          </CardTitle>
          <CardDescription>
            Навчіться програмувати на Assembly крок за кроком
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {tutorials.map((tutorial) => (
              <Card 
                key={tutorial.id}
                className="p-4 cursor-pointer hover:border-primary transition-colors"
                onClick={() => handleSelectTutorial(tutorial)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">{tutorial.title}</h3>
                      <Badge className={cn("text-xs", getDifficultyColor(tutorial.difficulty))}>
                        {tutorial.difficulty}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {tutorial.description}
                    </p>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{tutorial.tasks.length} завдань</Badge>
                      {completedTasks.size > 0 && (
                        <Badge variant="secondary">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Завершено
                        </Badge>
                      )}
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-muted-foreground" />
                </div>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              {selectedTutorial.title}
              <Badge className={getDifficultyColor(selectedTutorial.difficulty)}>
                {selectedTutorial.difficulty}
              </Badge>
            </CardTitle>
            <CardDescription>
              Завдання {currentTaskIndex + 1} з {selectedTutorial.tasks.length}
            </CardDescription>
          </div>
          <Button variant="outline" onClick={() => setSelectedTutorial(null)}>
            Назад до списку
          </Button>
        </div>
        <Progress value={progress} className="mt-2" />
      </CardHeader>
      <CardContent className="space-y-4">
        {currentTask && (
          <>
            <div>
              <h3 className="font-semibold mb-2">{currentTask.title}</h3>
              <p className="text-sm text-muted-foreground">{currentTask.description}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button onClick={handleLoadStarterCode} variant="outline" size="sm">
                Завантажити стартовий код
              </Button>
              <Button 
                onClick={() => setShowHints(!showHints)} 
                variant="outline" 
                size="sm"
              >
                {showHints ? "Сховати підказки" : "Показати підказки"}
              </Button>
              <Button onClick={handleShowSolution} variant="outline" size="sm">
                Показати рішення
              </Button>
              <Button onClick={handleMarkComplete} size="sm" className="gap-2">
                <CheckCircle className="w-4 h-4" />
                Позначити виконаним
              </Button>
            </div>

            {showHints && (
              <Card className="bg-muted/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">💡 Підказки</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {currentTask.hints.map((hint, idx) => (
                      <li key={idx} className="text-sm flex items-start gap-2">
                        <Circle className="w-3 h-3 mt-1 flex-shrink-0" />
                        {hint}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {showSolution && (
              <Card className="bg-green-50 dark:bg-green-950/20 border-green-500">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Award className="w-4 h-4" />
                    Рішення
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="text-xs font-mono bg-background p-3 rounded">
                    {currentTask.solution}
                  </pre>
                </CardContent>
              </Card>
            )}

            <div className="flex justify-end">
              <Button onClick={handleNextTask} className="gap-2">
                {currentTaskIndex < selectedTutorial.tasks.length - 1 
                  ? "Наступне завдання" 
                  : "Завершити туторіал"}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
