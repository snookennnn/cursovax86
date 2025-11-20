import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity, Clock, Zap, TrendingUp } from "lucide-react";
import { InterpreterState } from "@/lib/assemblyInterpreter";

interface InstructionProfile {
  instruction: string;
  line: number;
  executionCount: number;
  averageTime: number;
  totalTime: number;
}

interface PerformanceProfilerProps {
  executionHistory: Array<{
    line: number;
    instruction: string;
    registers: any;
    timestamp: number;
  }>;
  state: InterpreterState | null;
}

export const PerformanceProfiler = ({ executionHistory, state }: PerformanceProfilerProps) => {
  const [profiles, setProfiles] = useState<InstructionProfile[]>([]);
  const [totalTime, setTotalTime] = useState(0);
  const [hotspots, setHotspots] = useState<InstructionProfile[]>([]);

  useEffect(() => {
    if (executionHistory.length === 0) return;

    const instructionMap = new Map<string, InstructionProfile>();
    let prevTimestamp = executionHistory[0].timestamp;
    let totalExecutionTime = 0;

    executionHistory.forEach((entry, idx) => {
      const key = `${entry.line}-${entry.instruction}`;
      const executionTime = idx > 0 ? entry.timestamp - prevTimestamp : 0;
      totalExecutionTime += executionTime;

      if (instructionMap.has(key)) {
        const profile = instructionMap.get(key)!;
        profile.executionCount++;
        profile.totalTime += executionTime;
        profile.averageTime = profile.totalTime / profile.executionCount;
      } else {
        instructionMap.set(key, {
          instruction: entry.instruction,
          line: entry.line + 1,
          executionCount: 1,
          averageTime: executionTime,
          totalTime: executionTime
        });
      }

      prevTimestamp = entry.timestamp;
    });

    const profileArray = Array.from(instructionMap.values())
      .sort((a, b) => b.totalTime - a.totalTime);

    setProfiles(profileArray);
    setTotalTime(totalExecutionTime);

    // Find hotspots (top 20% time consumers)
    const threshold = totalExecutionTime * 0.1;
    const hotspotList = profileArray.filter(p => p.totalTime >= threshold);
    setHotspots(hotspotList);

  }, [executionHistory]);

  const formatTime = (ms: number) => {
    if (ms < 1) return `${(ms * 1000).toFixed(2)}μs`;
    return `${ms.toFixed(2)}ms`;
  };

  const getPercentage = (time: number) => {
    return totalTime > 0 ? (time / totalTime) * 100 : 0;
  };

  if (executionHistory.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Performance Profiler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            Виконайте програму покроково для збору даних профілювання
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Загальний час</p>
                <p className="text-xl font-bold">{formatTime(totalTime)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Інструкцій виконано</p>
                <p className="text-xl font-bold">{executionHistory.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Унікальних інструкцій</p>
                <p className="text-xl font-bold">{profiles.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Hotspots</p>
                <p className="text-xl font-bold">{hotspots.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Hotspots */}
      {hotspots.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              🔥 Hotspots
              <Badge variant="destructive">Високе навантаження</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {hotspots.map((profile, idx) => (
                <Card key={idx} className="p-3 bg-destructive/5 border-destructive/20">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge>Рядок {profile.line}</Badge>
                      <code className="text-xs font-mono">{profile.instruction}</code>
                    </div>
                    <Badge variant="destructive">
                      {getPercentage(profile.totalTime).toFixed(1)}%
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <p className="text-muted-foreground">Виконань</p>
                      <p className="font-semibold">{profile.executionCount}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Середній час</p>
                      <p className="font-semibold">{formatTime(profile.averageTime)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Загальний час</p>
                      <p className="font-semibold">{formatTime(profile.totalTime)}</p>
                    </div>
                  </div>
                  <Progress value={getPercentage(profile.totalTime)} className="mt-2" />
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Detailed Profiles */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Детальний профіль інструкцій</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px]">
            <div className="space-y-2">
              {profiles.map((profile, idx) => (
                <Card key={idx} className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">Рядок {profile.line}</Badge>
                      <code className="text-xs font-mono">{profile.instruction}</code>
                    </div>
                    <Badge variant="secondary">
                      {getPercentage(profile.totalTime).toFixed(1)}%
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                    <div>
                      <p className="text-muted-foreground">Виконань</p>
                      <p className="font-semibold">{profile.executionCount}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Середній час</p>
                      <p className="font-semibold">{formatTime(profile.averageTime)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Загальний час</p>
                      <p className="font-semibold">{formatTime(profile.totalTime)}</p>
                    </div>
                  </div>
                  <Progress value={getPercentage(profile.totalTime)} />
                </Card>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};
