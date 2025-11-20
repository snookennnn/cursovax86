import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, ShieldAlert, ShieldCheck, ShieldOff, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type Ring = 0 | 1 | 2 | 3;

export const PrivilegeLevels = () => {
  const [currentRing, setCurrentRing] = useState<Ring>(3);
  const [iopl, setIopl] = useState<0 | 1 | 2 | 3>(0);

  const rings = [
    {
      level: 0 as Ring,
      name: "Ring 0 (Kernel Mode)",
      icon: ShieldCheck,
      color: "text-red-500",
      bgColor: "bg-red-500/10",
      borderColor: "border-red-500/50",
      description: "Повний доступ до всіх інструкцій та апаратури",
      access: ["Виконання привілейованих інструкцій", "Прямий доступ до портів I/O", "Управління пам'яттю", "Зміна IOPL"]
    },
    {
      level: 1 as Ring,
      name: "Ring 1 (Device Drivers)",
      icon: ShieldAlert,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
      borderColor: "border-orange-500/50",
      description: "Обмежений доступ, часто не використовується",
      access: ["Часткове управління пам'яттю", "Доступ через системні виклики", "Не використовується у більшості ОС"]
    },
    {
      level: 2 as Ring,
      name: "Ring 2 (System Services)",
      icon: ShieldOff,
      color: "text-yellow-500",
      bgColor: "bg-yellow-500/10",
      borderColor: "border-yellow-500/50",
      description: "Системні сервіси з обмеженими правами",
      access: ["Обмежений доступ до ресурсів", "Через системні виклики", "Рідко використовується"]
    },
    {
      level: 3 as Ring,
      name: "Ring 3 (User Mode)",
      icon: Shield,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      borderColor: "border-green-500/50",
      description: "Простір користувача, максимальні обмеження",
      access: ["Немає прямого доступу до портів", "Тільки через системні виклики", "Захист від помилок користувача"]
    }
  ];

  const tryPortAccess = (port: string) => {
    if (currentRing === 0) {
      toast.success(`Ring 0: Доступ до порту ${port} дозволено ✓`);
    } else if (currentRing <= iopl) {
      toast.success(`Ring ${currentRing}: Доступ дозволено через IOPL=${iopl} ✓`);
    } else {
      toast.error(`Ring ${currentRing}: Доступ заборонено! Потрібен Ring 0 або IOPL≥${currentRing} ✗`);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-red-500/5 to-green-500/5 border-primary/20">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Lock className="w-6 h-6 text-primary" />
            Рівні привілеїв та захист I/O портів
          </CardTitle>
          <CardDescription>
            CPL (Current Privilege Level) та IOPL (I/O Privilege Level)
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid gap-6">
        {/* Rings Visualization */}
        <Card>
          <CardHeader>
            <CardTitle>Кільця захисту x86</CardTitle>
            <CardDescription>Ієрархія рівнів доступу до системних ресурсів</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-4">
              {rings.map((ring) => {
                const Icon = ring.icon;
                const isActive = currentRing === ring.level;
                return (
                  <div
                    key={ring.level}
                    className={`relative p-4 rounded-lg border-2 transition-all cursor-pointer ${
                      isActive
                        ? `${ring.borderColor} ${ring.bgColor} shadow-lg`
                        : 'border-border bg-muted/50 opacity-60 hover:opacity-100'
                    }`}
                    onClick={() => setCurrentRing(ring.level)}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className={`w-5 h-5 ${ring.color}`} />
                      <Badge variant={isActive ? "default" : "outline"}>
                        Ring {ring.level}
                      </Badge>
                    </div>
                    <h4 className="font-semibold text-sm mb-2">{ring.name}</h4>
                    <p className="text-xs text-muted-foreground mb-3">{ring.description}</p>
                    <div className="space-y-1">
                      {ring.access.map((item, i) => (
                        <div key={i} className="text-xs text-muted-foreground flex items-start gap-1">
                          <span className="text-primary mt-0.5">•</span>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* IOPL Control */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>IOPL (I/O Privilege Level)</CardTitle>
              <CardDescription>
                Біти у регістрі EFLAGS, що визначають мінімальний рівень для доступу до портів
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Поточний IOPL:</span>
                <Badge variant="outline" className="text-lg">
                  {iopl}
                </Badge>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map((level) => (
                  <Button
                    key={level}
                    onClick={() => {
                      if (currentRing === 0) {
                        setIopl(level as 0 | 1 | 2 | 3);
                        toast.success(`IOPL встановлено на ${level}`);
                      } else {
                        toast.error("Тільки Ring 0 може змінювати IOPL!");
                      }
                    }}
                    variant={iopl === level ? "default" : "outline"}
                    disabled={currentRing !== 0}
                  >
                    {level}
                  </Button>
                ))}
              </div>

              <div className="bg-muted p-4 rounded space-y-2">
                <h4 className="font-semibold text-sm">Правило доступу:</h4>
                <code className="text-xs block bg-background p-2 rounded">
                  if (CPL &lt;= IOPL) &#123;<br />
                  &nbsp;&nbsp;// Доступ дозволено<br />
                  &#125; else &#123;<br />
                  &nbsp;&nbsp;// General Protection Fault (#GP)<br />
                  &#125;
                </code>
                <p className="text-xs text-muted-foreground">
                  CPL (Current Privilege Level) = Ring {currentRing}
                </p>
              </div>

              <div className="bg-primary/10 border border-primary/20 p-3 rounded">
                <p className="text-xs text-muted-foreground">
                  <strong className="text-primary">Примітка:</strong> У Linux для доступу до портів з Ring 3 використовують системні виклики <code className="bg-background px-1 rounded">ioperm()</code> або <code className="bg-background px-1 rounded">iopl()</code>, які тимчасово дозволяють доступ.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Тест доступу до портів</CardTitle>
              <CardDescription>
                Спробуйте отримати доступ з різних рівнів привілеїв
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted p-4 rounded space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Поточний рівень (CPL):</span>
                  <Badge className="text-base">Ring {currentRing}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">IOPL:</span>
                  <Badge variant="outline" className="text-base">{iopl}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm">Статус доступу:</span>
                  <Badge variant={currentRing <= iopl || currentRing === 0 ? "default" : "destructive"}>
                    {currentRing <= iopl || currentRing === 0 ? "Дозволено ✓" : "Заборонено ✗"}
                  </Badge>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-sm">Спробуйте команди:</h4>
                <div className="grid gap-2">
                  <Button
                    onClick={() => tryPortAccess("0x378")}
                    variant="outline"
                    className="justify-start font-mono text-xs"
                  >
                    OUT 0x378, AL
                  </Button>
                  <Button
                    onClick={() => tryPortAccess("0x3F8")}
                    variant="outline"
                    className="justify-start font-mono text-xs"
                  >
                    IN AL, 0x3F8
                  </Button>
                  <Button
                    onClick={() => tryPortAccess("0x60")}
                    variant="outline"
                    className="justify-start font-mono text-xs"
                  >
                    IN AL, 0x60 (Клавіатура)
                  </Button>
                </div>
              </div>

              <div className="bg-destructive/10 border border-destructive/20 p-3 rounded">
                <h4 className="font-semibold text-sm mb-2 text-destructive">
                  ⚠️ General Protection Fault (#GP)
                </h4>
                <p className="text-xs text-muted-foreground">
                  Якщо програма у Ring 3 спробує виконати IN/OUT без дозволу, процесор згенерує виключення #GP (13), і операційна система завершить процес з помилкою "Segmentation Fault".
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Practical Examples */}
        <Card>
          <CardHeader>
            <CardTitle>Практичні сценарії у різних ОС</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-muted p-4 rounded space-y-2">
                <h4 className="font-semibold text-sm text-primary">Linux (Ring 3 → Ring 0)</h4>
                <code className="text-xs block bg-background p-2 rounded">
                  // Дозвіл доступу до портів<br />
                  ioperm(0x378, 3, 1);<br />
                  <br />
                  // Робота з портом<br />
                  outb(0xFF, 0x378);<br />
                  <br />
                  // Закриття доступу<br />
                  ioperm(0x378, 3, 0);
                </code>
              </div>

              <div className="bg-muted p-4 rounded space-y-2">
                <h4 className="font-semibold text-sm text-primary">Windows (Драйвер)</h4>
                <code className="text-xs block bg-background p-2 rounded">
                  // Kernel Mode Driver<br />
                  WRITE_PORT_UCHAR(<br />
                  &nbsp;&nbsp;(PUCHAR)0x378,<br />
                  &nbsp;&nbsp;0xFF<br />
                  );<br />
                  <br />
                  // або через inpout32.dll
                </code>
              </div>

              <div className="bg-muted p-4 rounded space-y-2">
                <h4 className="font-semibold text-sm text-primary">MS-DOS (Ring 0)</h4>
                <code className="text-xs block bg-background p-2 rounded">
                  ; Прямий доступ<br />
                  mov dx, 0x378<br />
                  mov al, 0xFF<br />
                  out dx, al<br />
                  <br />
                  ; Без обмежень!
                </code>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
