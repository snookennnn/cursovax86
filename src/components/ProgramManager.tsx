import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Save, FolderOpen, Trash2, Download, Upload, Copy, FileCode } from "lucide-react";
import { toast } from "sonner";

interface SavedProgram {
  id: string;
  name: string;
  code: string;
  description: string;
  timestamp: number;
  tags: string[];
}

interface ProgramManagerProps {
  currentCode: string;
  onLoadProgram: (code: string) => void;
}

export const ProgramManager = ({ currentCode, onLoadProgram }: ProgramManagerProps) => {
  const [programs, setPrograms] = useState<SavedProgram[]>([]);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [saveDescription, setSaveDescription] = useState("");
  const [saveTags, setSaveTags] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadPrograms();
  }, []);

  const loadPrograms = () => {
    const saved = localStorage.getItem("assembly_programs");
    if (saved) {
      try {
        setPrograms(JSON.parse(saved));
      } catch (error) {
        console.error("Failed to load programs", error);
      }
    }
  };

  const savePrograms = (updatedPrograms: SavedProgram[]) => {
    localStorage.setItem("assembly_programs", JSON.stringify(updatedPrograms));
    setPrograms(updatedPrograms);
  };

  const handleSave = () => {
    if (!saveName.trim()) {
      toast.error("Введіть назву програми");
      return;
    }

    const newProgram: SavedProgram = {
      id: Date.now().toString(),
      name: saveName,
      code: currentCode,
      description: saveDescription,
      timestamp: Date.now(),
      tags: saveTags.split(",").map(t => t.trim()).filter(t => t.length > 0)
    };

    const updated = [...programs, newProgram];
    savePrograms(updated);
    
    setSaveName("");
    setSaveDescription("");
    setSaveTags("");
    setShowSaveDialog(false);
    toast.success(`Програму "${saveName}" збережено`);
  };

  const handleLoad = (program: SavedProgram) => {
    onLoadProgram(program.code);
    toast.success(`Програму "${program.name}" завантажено`);
  };

  const handleDelete = (id: string) => {
    const updated = programs.filter(p => p.id !== id);
    savePrograms(updated);
    toast.success("Програму видалено");
  };

  const handleDuplicate = (program: SavedProgram) => {
    const duplicate: SavedProgram = {
      ...program,
      id: Date.now().toString(),
      name: `${program.name} (копія)`,
      timestamp: Date.now()
    };
    const updated = [...programs, duplicate];
    savePrograms(updated);
    toast.success("Програму дубльовано");
  };

  const handleExportAll = () => {
    const data = JSON.stringify(programs, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `assembly-programs-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Програми експортовано");
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target?.result as string);
        if (Array.isArray(imported)) {
          const merged = [...programs, ...imported];
          savePrograms(merged);
          toast.success(`Імпортовано ${imported.length} програм`);
        }
      } catch (error) {
        toast.error("Помилка імпорту файлу");
      }
    };
    reader.readAsText(file);
  };

  const filteredPrograms = programs.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileCode className="w-5 h-5" />
              Менеджер програм
            </CardTitle>
            <CardDescription>
              Збережіть та організуйте ваші Assembly програми
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <Save className="w-4 h-4" />
                  Зберегти
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Зберегти програму</DialogTitle>
                  <DialogDescription>
                    Введіть деталі для збереження поточної програми
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Назва</label>
                    <Input
                      value={saveName}
                      onChange={(e) => setSaveName(e.target.value)}
                      placeholder="Моя програма"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Опис</label>
                    <Input
                      value={saveDescription}
                      onChange={(e) => setSaveDescription(e.target.value)}
                      placeholder="Що робить ця програма..."
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Теги (через кому)</label>
                    <Input
                      value={saveTags}
                      onChange={(e) => setSaveTags(e.target.value)}
                      placeholder="LED, LPT, loop"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
                    Скасувати
                  </Button>
                  <Button onClick={handleSave}>
                    Зберегти
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Button variant="outline" size="sm" className="gap-2" onClick={handleExportAll}>
              <Download className="w-4 h-4" />
              Експорт
            </Button>

            <label>
              <Button variant="outline" size="sm" className="gap-2" asChild>
                <span>
                  <Upload className="w-4 h-4" />
                  Імпорт
                </span>
              </Button>
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleImport}
              />
            </label>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Input
            placeholder="Пошук програм..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full"
          />

          <ScrollArea className="h-[400px]">
            <div className="space-y-2">
              {filteredPrograms.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  {searchQuery ? "Програми не знайдено" : "Немає збережених програм"}
                </div>
              ) : (
                filteredPrograms.map((program) => (
                  <Card key={program.id} className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold">{program.name}</h4>
                        {program.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {program.description}
                          </p>
                        )}
                        <div className="flex gap-1 mt-2">
                          {program.tags.map((tag, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          {new Date(program.timestamp).toLocaleString('uk-UA')}
                        </p>
                      </div>
                      <div className="flex gap-1 ml-4">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleLoad(program)}
                          title="Завантажити"
                        >
                          <FolderOpen className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDuplicate(program)}
                          title="Дублювати"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(program.id)}
                          title="Видалити"
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
};
