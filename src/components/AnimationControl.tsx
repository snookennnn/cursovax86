import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Square, Lightbulb } from "lucide-react";

interface AnimationControlProps {
  isAnimating: boolean;
  onStart: (pattern: string) => void;
  onStop: () => void;
}

export const AnimationControl = ({ isAnimating, onStart, onStop }: AnimationControlProps) => {
  const patterns = [
    { id: "running", name: "Бігучі вогні", icon: "→" },
    { id: "bounce", name: "Відскок", icon: "↔" },
    { id: "blink", name: "Мигання", icon: "⚡" },
    { id: "knight", name: "Лицар", icon: "◈" },
    { id: "traffic", name: "Світлофор", icon: "🚦" }
  ];

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-primary flex items-center gap-2">
          <Lightbulb className="w-5 h-5" />
          Анімаційні послідовності
        </CardTitle>
        <CardDescription>Автоматичні патерни для LED</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {isAnimating && (
          <Button 
            onClick={onStop}
            variant="destructive"
            className="w-full"
          >
            <Square className="w-4 h-4 mr-2" />
            Зупинити анімацію
          </Button>
        )}
        
        <div className="grid grid-cols-1 gap-2">
          {patterns.map((pattern) => (
            <Button
              key={pattern.id}
              onClick={() => onStart(pattern.id)}
              disabled={isAnimating}
              variant="outline"
              className="justify-start"
            >
              <Play className="w-4 h-4 mr-2" />
              <span className="mr-2">{pattern.icon}</span>
              {pattern.name}
            </Button>
          ))}
        </div>

        <div className="mt-4 p-3 bg-muted/50 rounded-md text-xs text-muted-foreground">
          <p className="font-semibold mb-1">Швидкість: 200ms між кадрами</p>
          <p>Анімації автоматично записуються в консоль операцій</p>
        </div>
      </CardContent>
    </Card>
  );
};
