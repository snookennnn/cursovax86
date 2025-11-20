import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Brain } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface QuizProps {
  title: string;
  description: string;
  questions: Question[];
}

export const InteractiveQuiz = ({ title, description, questions }: QuizProps) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [answeredQuestions, setAnsweredQuestions] = useState<Set<number>>(new Set());

  const handleAnswer = (answerIndex: number) => {
    if (answeredQuestions.has(currentQuestion)) return;

    setSelectedAnswer(answerIndex);
    setShowExplanation(true);
    
    const isCorrect = answerIndex === questions[currentQuestion].correctAnswer;
    
    if (isCorrect) {
      setScore(score + 1);
      toast({
        title: "Правильно! ✅",
        description: questions[currentQuestion].explanation,
      });
    } else {
      toast({
        title: "Неправильно ❌",
        description: questions[currentQuestion].explanation,
        variant: "destructive",
      });
    }
    
    setAnsweredQuestions(new Set([...answeredQuestions, currentQuestion]));
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    }
  };

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setScore(0);
    setAnsweredQuestions(new Set());
  };

  const question = questions[currentQuestion];
  const isAnswered = answeredQuestions.has(currentQuestion);

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-primary flex items-center gap-2">
          <Brain className="w-6 h-6" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
        <div className="flex items-center justify-between mt-4">
          <Badge variant="outline">
            Питання {currentQuestion + 1} з {questions.length}
          </Badge>
          <Badge variant="secondary">
            Рахунок: {score} / {answeredQuestions.size}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-muted/30 p-4 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">{question.question}</h3>
          <div className="space-y-2">
            {question.options.map((option, index) => {
              const isSelected = selectedAnswer === index;
              const isCorrect = index === question.correctAnswer;
              const showResult = showExplanation && isAnswered;

              let buttonVariant: "default" | "outline" | "secondary" = "outline";
              let icon = null;

              if (showResult) {
                if (isCorrect) {
                  buttonVariant = "default";
                  icon = <CheckCircle className="w-4 h-4 ml-2" />;
                } else if (isSelected) {
                  buttonVariant = "secondary";
                  icon = <XCircle className="w-4 h-4 ml-2" />;
                }
              }

              return (
                <Button
                  key={index}
                  variant={buttonVariant}
                  className={`w-full justify-between text-left h-auto py-3 ${
                    showResult && isCorrect ? "bg-primary text-primary-foreground" : ""
                  } ${showResult && isSelected && !isCorrect ? "bg-destructive text-destructive-foreground" : ""}`}
                  onClick={() => handleAnswer(index)}
                  disabled={isAnswered}
                >
                  <span>{option}</span>
                  {icon}
                </Button>
              );
            })}
          </div>
        </div>

        {showExplanation && (
          <div className="bg-primary/10 p-4 rounded-lg border border-primary/20">
            <p className="text-sm font-semibold mb-2">Пояснення:</p>
            <p className="text-sm text-muted-foreground">{question.explanation}</p>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-4">
          <Button
            variant="outline"
            onClick={previousQuestion}
            disabled={currentQuestion === 0}
          >
            Попереднє
          </Button>
          
          {currentQuestion === questions.length - 1 && answeredQuestions.size === questions.length ? (
            <Button onClick={resetQuiz}>
              Почати заново
            </Button>
          ) : (
            <Button
              onClick={nextQuestion}
              disabled={currentQuestion === questions.length - 1}
            >
              Наступне
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
