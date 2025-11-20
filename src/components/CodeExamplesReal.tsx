import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info, Terminal, Code2 } from "lucide-react";

export const CodeExamplesReal = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Реальні приклади коду доступу до портів</h2>
        <p className="text-muted-foreground">
          Практичні приклади використання різних методів доступу до LPT-портів у Linux та Windows
        </p>
      </div>

      <Tabs defaultValue="linux-ioperm" className="w-full">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
          <TabsTrigger value="linux-ioperm">Linux ioperm</TabsTrigger>
          <TabsTrigger value="linux-devport">Linux /dev/port</TabsTrigger>
          <TabsTrigger value="windows-inpout">Windows inpout32</TabsTrigger>
          <TabsTrigger value="windows-winring">Windows WinRing0</TabsTrigger>
        </TabsList>

        {/* Linux ioperm */}
        <TabsContent value="linux-ioperm" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Terminal className="h-5 w-5" />
                  Linux: ioperm() - Прямий доступ до портів
                </CardTitle>
                <Badge>Рівень привілеїв: Ring 0</Badge>
              </div>
              <CardDescription>
                Системний виклик для надання процесу прав доступу до вказаного діапазону портів I/O
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Вимагає root-привілеїв (sudo) або CAP_SYS_RAWIO capability
                </AlertDescription>
              </Alert>

              <div>
                <h4 className="font-semibold mb-2">Повний приклад програми:</h4>
                <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
{`#include <stdio.h>
#include <stdlib.h>
#include <sys/io.h>
#include <unistd.h>

#define LPT_BASE 0x378
#define LPT_DATA (LPT_BASE + 0)
#define LPT_STATUS (LPT_BASE + 1)
#define LPT_CONTROL (LPT_BASE + 2)

int main() {
    // Запит доступу до 3 портів LPT (0x378-0x37A)
    if (ioperm(LPT_BASE, 3, 1) != 0) {
        perror("ioperm failed - потрібні root-права");
        return 1;
    }

    printf("Доступ до LPT-порту отримано\\n");

    // Записати 0xFF у Data-регістр (всі біти в 1)
    outb(0xFF, LPT_DATA);
    printf("Записано 0xFF в Data Port\\n");

    // Затримка
    usleep(500000); // 500ms

    // Записати 0x00 (всі біти в 0)
    outb(0x00, LPT_DATA);
    printf("Записано 0x00 в Data Port\\n");

    // Читання Status-регістру
    unsigned char status = inb(LPT_STATUS);
    printf("Status Port: 0x%02X (bin: ", status);
    for (int i = 7; i >= 0; i--) {
        printf("%d", (status >> i) & 1);
    }
    printf(")\\n");

    // Приклад керування лініями Control
    // Біт 0: Strobe, Біт 1: Auto Feed, Біт 2: Init, Біт 3: Select
    outb(0x0C, LPT_CONTROL); // Select=1, Init=1
    printf("Control Port встановлено\\n");

    // Звільнити доступ
    ioperm(LPT_BASE, 3, 0);
    
    return 0;
}

/* Компіляція та запуск:
 * gcc -o lpt_ioperm lpt_ioperm.c
 * sudo ./lpt_ioperm
 */`}
                </pre>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Переваги</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div>✓ Швидкий прямий доступ</div>
                    <div>✓ Мінімальні накладні витрати</div>
                    <div>✓ Підтримка інструкцій IN/OUT</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Недоліки</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div>✗ Вимагає root-прав</div>
                    <div>✗ Обмеження 0x3FF портів (x86)</div>
                    <div>✗ Не переноситься на інші архітектури</div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Linux /dev/port */}
        <TabsContent value="linux-devport" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Code2 className="h-5 w-5" />
                  Linux: /dev/port - Файловий доступ
                </CardTitle>
                <Badge variant="secondary">Ring 3 → Ring 0</Badge>
              </div>
              <CardDescription>
                Доступ до портів через спеціальний символьний пристрій ядра
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Також вимагає root, але працює через системні виклики read/write
                </AlertDescription>
              </Alert>

              <div>
                <h4 className="font-semibold mb-2">Приклад з /dev/port:</h4>
                <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
{`#include <stdio.h>
#include <stdlib.h>
#include <fcntl.h>
#include <unistd.h>
#include <sys/types.h>

#define LPT_BASE 0x378

int main() {
    int fd;
    unsigned char value;

    // Відкрити /dev/port для читання та запису
    fd = open("/dev/port", O_RDWR);
    if (fd < 0) {
        perror("Не вдалося відкрити /dev/port (потрібні root-права)");
        return 1;
    }

    printf("/dev/port відкрито успішно\\n");

    // Перемістити файловий покажчик до адреси LPT Data Port
    if (lseek(fd, LPT_BASE, SEEK_SET) != LPT_BASE) {
        perror("lseek failed");
        close(fd);
        return 1;
    }

    // Записати значення 0xAA (10101010)
    value = 0xAA;
    if (write(fd, &value, 1) != 1) {
        perror("write failed");
        close(fd);
        return 1;
    }
    printf("Записано 0xAA в LPT Data Port\\n");

    // Зачекати
    sleep(1);

    // Читання зі Status Port (зміщення +1)
    if (lseek(fd, LPT_BASE + 1, SEEK_SET) != (LPT_BASE + 1)) {
        perror("lseek failed");
        close(fd);
        return 1;
    }

    if (read(fd, &value, 1) != 1) {
        perror("read failed");
        close(fd);
        return 1;
    }
    printf("Прочитано зі Status Port: 0x%02X\\n", value);

    // Записати 0x55 (01010101)
    if (lseek(fd, LPT_BASE, SEEK_SET) != LPT_BASE) {
        perror("lseek failed");
        close(fd);
        return 1;
    }
    value = 0x55;
    write(fd, &value, 1);
    printf("Записано 0x55 в LPT Data Port\\n");

    close(fd);
    return 0;
}

/* Компіляція та запуск:
 * gcc -o lpt_devport lpt_devport.c
 * sudo ./lpt_devport
 */`}
                </pre>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Переваги</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div>✓ Стандартні системні виклики</div>
                    <div>✓ Більш переносимо між архітектурами</div>
                    <div>✓ Логування ядром</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Недоліки</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div>✗ Повільніше за ioperm</div>
                    <div>✗ Вимагає root</div>
                    <div>✗ Може бути відсутнім у деяких дистрибутивах</div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Windows inpout32 */}
        <TabsContent value="windows-inpout">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Terminal className="h-5 w-5" />
                  Windows: inpout32.dll / inpoutx64.dll
                </CardTitle>
                <Badge>User Mode → Kernel Driver</Badge>
              </div>
              <CardDescription>
                Драйвер ядра для доступу до портів з user-mode програм
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Вимагає інсталяції драйвера та прав адміністратора
                </AlertDescription>
              </Alert>

              <div>
                <h4 className="font-semibold mb-2">Приклад на C++:</h4>
                <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
{`#include <windows.h>
#include <stdio.h>

// Оголошення функцій з DLL
typedef short (_stdcall *InpOutProc)(short port);
typedef void (_stdcall *OutProc)(short port, short data);

#define LPT_BASE 0x378

int main() {
    HMODULE hInpOut;
    InpOutProc Inp32;
    OutProc Out32;

    // Завантажити DLL (32-біт або 64-біт залежно від системи)
    #ifdef _WIN64
        hInpOut = LoadLibrary(L"inpoutx64.dll");
    #else
        hInpOut = LoadLibrary(L"inpout32.dll");
    #endif

    if (hInpOut == NULL) {
        printf("Помилка: не вдалося завантажити inpout32/64.dll\\n");
        printf("Завантажте драйвер з http://www.highrez.co.uk/downloads/inpout32/\\n");
        return 1;
    }

    // Отримати адреси функцій
    Inp32 = (InpOutProc)GetProcAddress(hInpOut, "Inp32");
    Out32 = (OutProc)GetProcAddress(hInpOut, "Out32");

    if (Inp32 == NULL || Out32 == NULL) {
        printf("Помилка: не вдалося знайти функції Inp32/Out32\\n");
        FreeLibrary(hInpOut);
        return 1;
    }

    printf("inpout32/64 завантажено успішно\\n");

    // Записати у Data Port
    Out32(LPT_BASE, 0xFF);
    printf("Записано 0xFF в Data Port (0x%03X)\\n", LPT_BASE);
    Sleep(500);

    Out32(LPT_BASE, 0x00);
    printf("Записано 0x00 в Data Port\\n");
    Sleep(500);

    // Читання Status Port
    short status = Inp32(LPT_BASE + 1);
    printf("Status Port (0x%03X): 0x%02X\\n", LPT_BASE + 1, status);

    // Бліманя LED на Data Port
    printf("Бліманя LED (Ctrl+C для виходу)...\\n");
    for (int i = 0; i < 10; i++) {
        Out32(LPT_BASE, 0xAA); // 10101010
        Sleep(200);
        Out32(LPT_BASE, 0x55); // 01010101
        Sleep(200);
    }

    Out32(LPT_BASE, 0x00); // Вимкнути всі
    FreeLibrary(hInpOut);
    return 0;
}

/* Компіляція (Visual Studio або MinGW):
 * cl /EHsc lpt_inpout.cpp
 * або
 * g++ -o lpt_inpout.exe lpt_inpout.cpp
 * 
 * Запуск: потрібні права адміністратора
 */`}
                </pre>
              </div>

              <div className="mt-4">
                <h4 className="font-semibold mb-2">Інсталяція драйвера:</h4>
                <pre className="bg-muted p-4 rounded-lg text-sm">
{`1. Завантажити inpout32 з офіційного сайту
2. Розпакувати inpout32.dll (або inpoutx64.dll)
3. Помістити DLL у директорію програми
4. Запустити програму з правами адміністратора
5. Драйвер автоматично інсталюється при першому запуску`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Windows WinRing0 */}
        <TabsContent value="windows-winring">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Code2 className="h-5 w-5" />
                  Windows: WinRing0 - Низькорівневий доступ
                </CardTitle>
                <Badge variant="secondary">Advanced Driver</Badge>
              </div>
              <CardDescription>
                Потужний драйвер для доступу до портів I/O, MSR, PCI та фізичної пам'яті
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Дозволяє читання/запис MSR, PCI Config Space, фізичної пам'яті
                </AlertDescription>
              </Alert>

              <div>
                <h4 className="font-semibold mb-2">Приклад з WinRing0:</h4>
                <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
{`#include <windows.h>
#include <stdio.h>
#include "OlsApi.h" // З SDK WinRing0

#define LPT_BASE 0x378

int main() {
    DWORD value;

    // Ініціалізація драйвера WinRing0
    if (!InitializeOls()) {
        printf("Помилка: не вдалося ініціалізувати WinRing0\\n");
        printf("Можливі причини:\\n");
        printf("- Драйвер не встановлено\\n");
        printf("- Потрібні права адміністратора\\n");
        printf("- Антивірус блокує драйвер\\n");
        return 1;
    }

    printf("WinRing0 ініціалізовано\\n");

    // Перевірити версію драйвера
    DWORD dllVer, drvVer;
    GetDllVersion(&dllVer, &drvVer);
    printf("DLL версія: %d.%d.%d\\n", 
           (dllVer >> 16) & 0xFF,
           (dllVer >> 8) & 0xFF,
           dllVer & 0xFF);

    // Записати в Data Port (8-біт)
    if (!WriteIoPortByte(LPT_BASE, 0xFF)) {
        printf("Помилка запису в порт\\n");
    } else {
        printf("Записано 0xFF в Data Port (0x%03X)\\n", LPT_BASE);
    }

    Sleep(500);

    // Записати 0x00
    WriteIoPortByte(LPT_BASE, 0x00);
    printf("Записано 0x00\\n");

    // Читання Status Port
    if (ReadIoPortByte(LPT_BASE + 1, &value)) {
        printf("Status Port (0x%03X): 0x%02X\\n", LPT_BASE + 1, value);
        
        // Розшифрувати біти Status
        printf("  BUSY: %d\\n", (value >> 7) & 1);
        printf("  ACK: %d\\n", (value >> 6) & 1);
        printf("  PAPER_OUT: %d\\n", (value >> 5) & 1);
        printf("  SELECT: %d\\n", (value >> 4) & 1);
        printf("  ERROR: %d\\n", (value >> 3) & 1);
    }

    // Приклад: Читання Control Port
    if (ReadIoPortByte(LPT_BASE + 2, &value)) {
        printf("Control Port (0x%03X): 0x%02X\\n", LPT_BASE + 2, value);
    }

    // Записати в Control Port (встановити Select і Init)
    WriteIoPortByte(LPT_BASE + 2, 0x0C);

    // Приклад 16-бітного читання (якщо потрібно)
    DWORD word_value;
    if (ReadIoPortWord(LPT_BASE, &word_value)) {
        printf("16-біт читання: 0x%04X\\n", word_value);
    }

    // Деініціалізація
    DeinitializeOls();
    printf("WinRing0 закрито\\n");

    return 0;
}

/* Компіляція:
 * 1. Завантажити WinRing0 SDK
 * 2. Додати OlsApi.h та бібліотеки до проекту
 * 3. Компілювати з прив'язкою до WinRing0.lib:
 *    cl /EHsc lpt_winring0.cpp WinRing0.lib
 * 
 * Запуск з правами адміністратора
 */`}
                </pre>
              </div>

              <div className="grid gap-4 md:grid-cols-2 mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Можливості WinRing0</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div>• Читання/запис I/O портів (8/16/32 біт)</div>
                    <div>• Доступ до MSR регістрів CPU</div>
                    <div>• PCI Configuration Space</div>
                    <div>• Фізична пам'ять (Memory Mapped I/O)</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Безпека</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div>⚠️ Дуже низький рівень доступу</div>
                    <div>⚠️ Може порушити стабільність системи</div>
                    <div>⚠️ Деякі антивіруси блокують</div>
                    <div>✓ Використовувати тільки для розробки</div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};