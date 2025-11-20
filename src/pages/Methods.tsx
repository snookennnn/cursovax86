import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, CheckCircle2, XCircle, Info } from "lucide-react";
import { InteractiveQuiz } from "@/components/InteractiveQuiz";
import { CodeExamplesReal } from "@/components/CodeExamplesReal";

export const Methods = () => {
  return (
    <div className="min-h-screen p-6 scanline">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-primary mb-2">
            РОЗДІЛ 2. ПРОГРАМНІ МЕТОДИ ДОСТУПУ ДО ПОРТІВ
          </h1>
          <p className="text-muted-foreground text-lg">
            Практичні підходи до роботи з портами в різних операційних системах
          </p>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Перехід від реального режиму (MS-DOS) до захищеного режиму (Linux, Windows) кардинально змінив 
            підхід до низькорівневого програмування. Сучасні системи вимагають використання контрольованих, 
            безпечних механізмів для забезпечення стабільності роботи всієї ОС.
          </AlertDescription>
        </Alert>

      <Accordion type="single" collapsible className="space-y-4">
        {/* 2.1 MS-DOS */}
        <AccordionItem value="2.1">
          <Card>
            <AccordionTrigger className="px-6 hover:no-underline">
              <CardTitle className="text-primary">2.1. Доступ до портів у реальному режимі (MS-DOS)</CardTitle>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent className="space-y-4">
                <Alert>
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  <AlertDescription>
                    В MS-DOS всі програми працюють у Ring 0 (реальний режим), тому прямий доступ 
                    до портів не обмежений. Це найпростіший, але найменш безпечний метод.
                  </AlertDescription>
                </Alert>

                <div>
                  <h4 className="font-semibold text-lg mb-2">Приклад на Turbo Pascal</h4>
                  <div className="bg-muted/30 p-4 rounded-lg">
                    <pre className="text-xs">
{`program LPT_Control;
uses Crt, Dos;

const
  LPT1_DATA   = $378;  { Data Register }
  LPT1_STATUS = $379;  { Status Register }
  LPT1_CTRL   = $37A;  { Control Register }

var
  i: Integer;
  status: Byte;

{ Процедура запису в порт }
procedure WritePort(value: Byte);
begin
  Port[LPT1_DATA] := value;
  Delay(100);  { Затримка 100 мс }
end;

{ Процедура читання статусу }
function ReadStatus: Byte;
begin
  ReadStatus := Port[LPT1_STATUS];
end;

{ Головна програма - біжучий вогник }
begin
  ClrScr;
  WriteLn('LPT1 Port Control Demo');
  WriteLn('Press any key to exit...');
  WriteLn;
  
  { Біжучий вогник }
  i := 0;
  repeat
    WritePort(1 shl (i mod 8));  { Зсув біта }
    WriteLn('Output: ', (1 shl (i mod 8)):3, 
            ' Binary: ', (1 shl (i mod 8)):8:2);
    Inc(i);
  until KeyPressed;
  
  { Вимкнути всі світлодіоди }
  WritePort(0);
  WriteLn('All LEDs OFF');
end.`}
                    </pre>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-lg mb-2">Приклад на MASM (Assembler)</h4>
                  <div className="bg-muted/30 p-4 rounded-lg">
                    <pre className="text-xs">
{`.MODEL SMALL
.STACK 100h

.DATA
    msg1 DB 'LPT1 Test: Writing pattern...$'
    msg2 DB 13,10,'Done!$'
    LPT1_DATA EQU 378h

.CODE
START:
    mov ax, @data
    mov ds, ax
    
    ; Вивести повідомлення
    lea dx, msg1
    mov ah, 09h
    int 21h
    
    ; Запис послідовності в порт
    mov cx, 8           ; Лічильник
    mov al, 1           ; Початкове значення
    mov dx, LPT1_DATA
    
LOOP_WRITE:
    out dx, al          ; Запис у порт
    
    ; Затримка
    push cx
    mov cx, 0FFFFh
DELAY:
    loop DELAY
    pop cx
    
    shl al, 1           ; Зсув вліво
    loop LOOP_WRITE
    
    ; Очистити порт
    xor al, al
    out dx, al
    
    ; Вивести "Done"
    lea dx, msg2
    mov ah, 09h
    int 21h
    
    ; Вихід
    mov ax, 4C00h
    int 21h
    
END START`}
                    </pre>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-lg mb-2">Приклад на C (Borland C++)</h4>
                  <div className="bg-muted/30 p-4 rounded-lg">
                    <pre className="text-xs">
{`#include <stdio.h>
#include <dos.h>
#include <conio.h>

#define LPT1_DATA   0x378
#define LPT1_STATUS 0x379
#define LPT1_CTRL   0x37A

void delay_ms(unsigned int ms) {
    unsigned int i, j;
    for(i = 0; i < ms; i++)
        for(j = 0; j < 1000; j++);
}

void write_lpt(unsigned char value) {
    outportb(LPT1_DATA, value);
}

unsigned char read_status(void) {
    return inportb(LPT1_STATUS);
}

int main(void) {
    unsigned char pattern, i;
    
    clrscr();
    printf("LPT1 Port Control in C\\n");
    printf("Press any key to start...\\n");
    getch();
    
    printf("\\nRunning LED pattern...\\n");
    
    // Біжучий вогник
    for(i = 0; i < 32; i++) {
        pattern = 1 << (i % 8);
        write_lpt(pattern);
        printf("Pattern: 0x%02X\\r", pattern);
        delay_ms(200);
        
        if(kbhit()) break;
    }
    
    // Вимкнути всі
    write_lpt(0x00);
    printf("\\nAll LEDs OFF\\n");
    
    return 0;
}`}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>

        {/* 2.2 Linux */}
        <AccordionItem value="2.2">
          <Card>
            <AccordionTrigger className="px-6 hover:no-underline">
              <CardTitle className="text-primary">2.2. Методи доступу до портів у Linux</CardTitle>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    В Linux доступ до портів обмежений механізмами захисту ядра. 
                    Існує кілька методів отримання доступу з простору користувача.
                  </AlertDescription>
                </Alert>

                <div>
                  <h4 className="font-semibold text-lg mb-2">2.2.1. Використання ioperm() та iopl()</h4>
                  <div className="bg-muted/30 p-4 rounded-lg mb-4">
                    <pre className="text-xs">
{`#include <stdio.h>
#include <stdlib.h>
#include <sys/io.h>
#include <unistd.h>

#define LPT1_DATA 0x378

// Метод 1: ioperm() - дозвіл на конкретні порти
int main() {
    // Потребує root привілеїв
    if (ioperm(LPT1_DATA, 3, 1) != 0) {
        perror("ioperm");
        printf("Запустіть з sudo!\\n");
        return 1;
    }
    
    printf("Доступ до портів отримано\\n");
    
    // Тепер можна використовувати порти
    for (int i = 0; i < 8; i++) {
        outb(1 << i, LPT1_DATA);
        printf("LED %d: ON\\n", i);
        usleep(200000);  // 200 мс
    }
    
    outb(0x00, LPT1_DATA);
    
    // Відкликати дозвіл
    ioperm(LPT1_DATA, 3, 0);
    
    return 0;
}

// Метод 2: iopl() - підняти IOPL до 3
int method_iopl() {
    // УВАГА: Дає доступ до ВСІХ портів!
    if (iopl(3) != 0) {
        perror("iopl");
        return 1;
    }
    
    // Тепер доступні всі порти
    outb(0xFF, 0x378);
    
    // Повернути IOPL
    iopl(0);
    
    return 0;
}`}
                    </pre>
                  </div>
                  <Alert className="border-destructive">
                    <XCircle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Безпека:</strong> iopl(3) надає доступ до ВСІХ портів і може порушити 
                      роботу системи. Використовуйте ioperm() для конкретних портів.
                    </AlertDescription>
                  </Alert>
                </div>

                <div>
                  <h4 className="font-semibold text-lg mb-2">2.2.2. Доступ через /dev/port</h4>
                  <div className="bg-muted/30 p-4 rounded-lg">
                    <pre className="text-xs">
{`#include <stdio.h>
#include <fcntl.h>
#include <unistd.h>

#define LPT1_DATA 0x378

int main() {
    int fd;
    unsigned char value;
    
    // Відкрити /dev/port (потребує root)
    fd = open("/dev/port", O_RDWR);
    if (fd < 0) {
        perror("open /dev/port");
        printf("Запустіть з sudo!\\n");
        return 1;
    }
    
    printf("Доступ через /dev/port\\n");
    
    // Перейти до адреси порту
    lseek(fd, LPT1_DATA, SEEK_SET);
    
    // Записати значення
    for (int i = 0; i < 8; i++) {
        value = 1 << i;
        lseek(fd, LPT1_DATA, SEEK_SET);
        write(fd, &value, 1);
        printf("Write: 0x%02X\\n", value);
        usleep(200000);
    }
    
    // Прочитати значення
    lseek(fd, LPT1_DATA, SEEK_SET);
    read(fd, &value, 1);
    printf("Read: 0x%02X\\n", value);
    
    close(fd);
    return 0;
}

// Компіляція:
// gcc -o porttest porttest.c
// sudo ./porttest`}
                    </pre>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-lg mb-2">2.2.3. Kernel Module (найбезпечніший метод)</h4>
                  <div className="bg-muted/30 p-4 rounded-lg mb-3">
                    <pre className="text-xs">
{`// lpt_driver.c - Kernel module для LPT порту
#include <linux/module.h>
#include <linux/kernel.h>
#include <linux/fs.h>
#include <linux/uaccess.h>
#include <asm/io.h>

#define DEVICE_NAME "lptdev"
#define LPT1_DATA 0x378
#define LPT1_STATUS 0x379

static int major_number;
static struct class* lpt_class = NULL;
static struct device* lpt_device = NULL;

// Функція відкриття пристрою
static int dev_open(struct inode *inodep, struct file *filep) {
    printk(KERN_INFO "LPT: Device opened\\n");
    return 0;
}

// Функція читання
static ssize_t dev_read(struct file *filep, char *buffer, 
                        size_t len, loff_t *offset) {
    unsigned char status = inb(LPT1_STATUS);
    
    if (copy_to_user(buffer, &status, 1)) {
        return -EFAULT;
    }
    
    printk(KERN_INFO "LPT: Read status=0x%02X\\n", status);
    return 1;
}

// Функція запису
static ssize_t dev_write(struct file *filep, const char *buffer,
                         size_t len, loff_t *offset) {
    unsigned char data;
    
    if (copy_from_user(&data, buffer, 1)) {
        return -EFAULT;
    }
    
    outb(data, LPT1_DATA);
    printk(KERN_INFO "LPT: Write data=0x%02X\\n", data);
    
    return 1;
}

// Функція закриття
static int dev_release(struct inode *inodep, struct file *filep) {
    printk(KERN_INFO "LPT: Device closed\\n");
    return 0;
}

static struct file_operations fops = {
    .open = dev_open,
    .read = dev_read,
    .write = dev_write,
    .release = dev_release,
};

// Ініціалізація модуля
static int __init lpt_init(void) {
    printk(KERN_INFO "LPT: Initializing\\n");
    
    // Зареєструвати символьний пристрій
    major_number = register_chrdev(0, DEVICE_NAME, &fops);
    if (major_number < 0) {
        printk(KERN_ALERT "LPT: Failed to register\\n");
        return major_number;
    }
    
    // Створити клас пристрою
    lpt_class = class_create(THIS_MODULE, DEVICE_NAME);
    if (IS_ERR(lpt_class)) {
        unregister_chrdev(major_number, DEVICE_NAME);
        return PTR_ERR(lpt_class);
    }
    
    // Створити файл пристрою
    lpt_device = device_create(lpt_class, NULL, 
                               MKDEV(major_number, 0),
                               NULL, DEVICE_NAME);
    if (IS_ERR(lpt_device)) {
        class_destroy(lpt_class);
        unregister_chrdev(major_number, DEVICE_NAME);
        return PTR_ERR(lpt_device);
    }
    
    printk(KERN_INFO "LPT: Device created: /dev/%s\\n", DEVICE_NAME);
    return 0;
}

// Вивантаження модуля
static void __exit lpt_exit(void) {
    device_destroy(lpt_class, MKDEV(major_number, 0));
    class_destroy(lpt_class);
    unregister_chrdev(major_number, DEVICE_NAME);
    printk(KERN_INFO "LPT: Module unloaded\\n");
}

module_init(lpt_init);
module_exit(lpt_exit);

MODULE_LICENSE("GPL");
MODULE_AUTHOR("Your Name");
MODULE_DESCRIPTION("LPT Port Driver");`}
                    </pre>
                  </div>

                  <div className="bg-muted/30 p-4 rounded-lg">
                    <h5 className="font-semibold mb-2">Makefile для модуля</h5>
                    <pre className="text-xs">
{`obj-m += lpt_driver.o

all:
\tmake -C /lib/modules/\$(shell uname -r)/build M=\$(PWD) modules

clean:
\tmake -C /lib/modules/\$(shell uname -r)/build M=\$(PWD) clean

install:
\tsudo insmod lpt_driver.ko
\tsudo chmod 666 /dev/lptdev

uninstall:
\tsudo rmmod lpt_driver`}
                    </pre>
                  </div>

                  <div className="bg-muted/30 p-4 rounded-lg mt-3">
                    <h5 className="font-semibold mb-2">Програма користувача для роботи з драйвером</h5>
                    <pre className="text-xs">
{`#include <stdio.h>
#include <fcntl.h>
#include <unistd.h>

int main() {
    int fd;
    unsigned char value;
    
    fd = open("/dev/lptdev", O_RDWR);
    if (fd < 0) {
        perror("open");
        return 1;
    }
    
    // Запис
    for (int i = 0; i < 8; i++) {
        value = 1 << i;
        write(fd, &value, 1);
        printf("Write: 0x%02X\\n", value);
        usleep(200000);
    }
    
    // Читання статусу
    read(fd, &value, 1);
    printf("Status: 0x%02X\\n", value);
    
    close(fd);
    return 0;
}`}
                    </pre>
                  </div>

                  <div className="mt-4">
                    <h5 className="font-semibold mb-2">Діаграма 2.1: Взаємодія User Space ↔ Kernel Space</h5>
                    <div className="bg-card p-4 rounded-lg border border-border">
                      <pre className="text-xs font-mono text-primary">
{`┌──────────────────────────────────────────┐
│         User Space (Ring 3)              │
├──────────────────────────────────────────┤
│  Application (userapp.c)                 │
│    │                                      │
│    │ open("/dev/lptdev", O_RDWR)         │
│    │ write(fd, &data, 1)                 │
│    │ read(fd, &status, 1)                │
│    ▼                                      │
├──────────────────────────────────────────┤
│  System Call Interface                   │
│    sys_open(), sys_write(), sys_read()   │
└────────────┬─────────────────────────────┘
             │ Context Switch
             │ (Ring 3 → Ring 0)
┌────────────▼─────────────────────────────┐
│       Kernel Space (Ring 0)              │
├──────────────────────────────────────────┤
│  Character Device Driver                 │
│  (lpt_driver.ko)                         │
│    │                                      │
│    ├─→ dev_open()                        │
│    ├─→ dev_write() ──→ outb(data, port)  │
│    ├─→ dev_read()  ──→ inb(port)         │
│    └─→ dev_release()                     │
│         │                                 │
│         ▼                                 │
├──────────────────────────────────────────┤
│  I/O Subsystem (IN/OUT instructions)     │
└────────────┬─────────────────────────────┘
             │
┌────────────▼─────────────────────────────┐
│         Hardware Layer                   │
├──────────────────────────────────────────┤
│  LPT Port (0x378-0x37A)                  │
│    ├─ Data Register   (0x378)            │
│    ├─ Status Register (0x379)            │
│    └─ Control Register (0x37A)           │
└──────────────────────────────────────────┘`}
                      </pre>
                    </div>
                  </div>
                </div>
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>

        {/* 2.3 Windows */}
        <AccordionItem value="2.3">
          <Card>
            <AccordionTrigger className="px-6 hover:no-underline">
              <CardTitle className="text-primary">2.3. Розробка драйвера для Windows</CardTitle>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Windows не дозволяє прямий доступ до портів з Ring 3. Необхідно використовувати 
                    драйвер режиму ядра або сторонні бібліотеки.
                  </AlertDescription>
                </Alert>

                <div>
                  <h4 className="font-semibold text-lg mb-2">2.3.1. Використання inpout32.dll (найпростіше)</h4>
                  <div className="bg-muted/30 p-4 rounded-lg">
                    <pre className="text-xs">
{`// portio_windows.c
#include <windows.h>
#include <stdio.h>

// Прототипи функцій з inpout32.dll
typedef short (_stdcall *lpOut32)(short, short);
typedef short (_stdcall *lpInp32)(short);

#define LPT1_DATA 0x378

int main() {
    HINSTANCE hLib;
    lpOut32 Out32;
    lpInp32 Inp32;
    
    // Завантажити бібліотеку
    hLib = LoadLibrary("inpout32.dll");
    if (hLib == NULL) {
        printf("Помилка: inpout32.dll не знайдено\\n");
        printf("Завантажте з: http://www.highrez.co.uk/downloads/inpout32/\\n");
        return 1;
    }
    
    // Отримати адреси функцій
    Out32 = (lpOut32)GetProcAddress(hLib, "Out32");
    Inp32 = (lpInp32)GetProcAddress(hLib, "Inp32");
    
    if (!Out32 || !Inp32) {
        printf("Помилка отримання функцій\\n");
        FreeLibrary(hLib);
        return 1;
    }
    
    printf("Доступ до портів отримано\\n");
    
    // Біжучий вогник
    for (int i = 0; i < 8; i++) {
        Out32(LPT1_DATA, 1 << i);
        printf("LED %d: ON\\n", i);
        Sleep(200);
    }
    
    // Вимкнути всі
    Out32(LPT1_DATA, 0x00);
    
    // Прочитати статус
    short status = Inp32(LPT1_DATA + 1);
    printf("Status: 0x%02X\\n", status);
    
    FreeLibrary(hLib);
    return 0;
}

// Компіляція: gcc -o portio portio_windows.c`}
                    </pre>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-lg mb-2">2.3.2. WDK Driver (професійний підхід)</h4>
                  <div className="bg-muted/30 p-4 rounded-lg">
                    <pre className="text-xs">
{`// lptdriver.c - Драйвер WDK для LPT
#include <ntddk.h>

#define LPT1_DATA 0x378
#define DEVICE_NAME L"\\\\Device\\\\LPTDriver"
#define DOS_DEVICE_NAME L"\\\\DosDevices\\\\LPTDriver"

// IOCTL коди
#define IOCTL_LPT_WRITE CTL_CODE(FILE_DEVICE_UNKNOWN, \\
                                 0x800, METHOD_BUFFERED, \\
                                 FILE_ANY_ACCESS)
#define IOCTL_LPT_READ  CTL_CODE(FILE_DEVICE_UNKNOWN, \\
                                 0x801, METHOD_BUFFERED, \\
                                 FILE_ANY_ACCESS)

// Обробник IOCTL
NTSTATUS LptDeviceControl(
    PDEVICE_OBJECT DeviceObject,
    PIRP Irp
) {
    PIO_STACK_LOCATION irpStack;
    ULONG ioControlCode;
    PVOID ioBuffer;
    ULONG inputLength, outputLength;
    NTSTATUS status = STATUS_SUCCESS;
    
    UNREFERENCED_PARAMETER(DeviceObject);
    
    irpStack = IoGetCurrentIrpStackLocation(Irp);
    ioControlCode = irpStack->Parameters.DeviceIoControl.IoControlCode;
    ioBuffer = Irp->AssociatedIrp.SystemBuffer;
    inputLength = irpStack->Parameters.DeviceIoControl.InputBufferLength;
    outputLength = irpStack->Parameters.DeviceIoControl.OutputBufferLength;
    
    switch (ioControlCode) {
        case IOCTL_LPT_WRITE:
            if (inputLength >= sizeof(UCHAR)) {
                UCHAR data = *(PUCHAR)ioBuffer;
                WRITE_PORT_UCHAR((PUCHAR)LPT1_DATA, data);
                Irp->IoStatus.Information = 0;
                DbgPrint("LPT: Write 0x%02X\\n", data);
            } else {
                status = STATUS_INVALID_PARAMETER;
            }
            break;
            
        case IOCTL_LPT_READ:
            if (outputLength >= sizeof(UCHAR)) {
                UCHAR status_byte = READ_PORT_UCHAR((PUCHAR)(LPT1_DATA + 1));
                *(PUCHAR)ioBuffer = status_byte;
                Irp->IoStatus.Information = sizeof(UCHAR);
                DbgPrint("LPT: Read 0x%02X\\n", status_byte);
            } else {
                status = STATUS_BUFFER_TOO_SMALL;
            }
            break;
            
        default:
            status = STATUS_INVALID_DEVICE_REQUEST;
            break;
    }
    
    Irp->IoStatus.Status = status;
    IoCompleteRequest(Irp, IO_NO_INCREMENT);
    return status;
}

// Функції Create/Close
NTSTATUS LptCreateClose(
    PDEVICE_OBJECT DeviceObject,
    PIRP Irp
) {
    UNREFERENCED_PARAMETER(DeviceObject);
    
    Irp->IoStatus.Status = STATUS_SUCCESS;
    Irp->IoStatus.Information = 0;
    IoCompleteRequest(Irp, IO_NO_INCREMENT);
    return STATUS_SUCCESS;
}

// Вивантаження драйвера
VOID LptUnload(PDRIVER_OBJECT DriverObject) {
    UNICODE_STRING dosDeviceName;
    
    RtlInitUnicodeString(&dosDeviceName, DOS_DEVICE_NAME);
    IoDeleteSymbolicLink(&dosDeviceName);
    IoDeleteDevice(DriverObject->DeviceObject);
    
    DbgPrint("LPT: Driver unloaded\\n");
}

// Точка входу
NTSTATUS DriverEntry(
    PDRIVER_OBJECT DriverObject,
    PUNICODE_STRING RegistryPath
) {
    NTSTATUS status;
    PDEVICE_OBJECT deviceObject;
    UNICODE_STRING deviceName, dosDeviceName;
    
    UNREFERENCED_PARAMETER(RegistryPath);
    
    RtlInitUnicodeString(&deviceName, DEVICE_NAME);
    RtlInitUnicodeString(&dosDeviceName, DOS_DEVICE_NAME);
    
    // Створити пристрій
    status = IoCreateDevice(
        DriverObject,
        0,
        &deviceName,
        FILE_DEVICE_UNKNOWN,
        0,
        FALSE,
        &deviceObject
    );
    
    if (!NT_SUCCESS(status)) {
        DbgPrint("LPT: Failed to create device\\n");
        return status;
    }
    
    // Створити символьне посилання
    status = IoCreateSymbolicLink(&dosDeviceName, &deviceName);
    if (!NT_SUCCESS(status)) {
        IoDeleteDevice(deviceObject);
        DbgPrint("LPT: Failed to create symbolic link\\n");
        return status;
    }
    
    // Встановити обробники
    DriverObject->MajorFunction[IRP_MJ_CREATE] = LptCreateClose;
    DriverObject->MajorFunction[IRP_MJ_CLOSE] = LptCreateClose;
    DriverObject->MajorFunction[IRP_MJ_DEVICE_CONTROL] = LptDeviceControl;
    DriverObject->DriverUnload = LptUnload;
    
    DbgPrint("LPT: Driver loaded\\n");
    return STATUS_SUCCESS;
}`}
                    </pre>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-lg mb-2">Програма користувача для WDK драйвера</h4>
                  <div className="bg-muted/30 p-4 rounded-lg">
                    <pre className="text-xs">
{`// lpt_user.c
#include <windows.h>
#include <stdio.h>

#define IOCTL_LPT_WRITE CTL_CODE(FILE_DEVICE_UNKNOWN, \\
                                 0x800, METHOD_BUFFERED, \\
                                 FILE_ANY_ACCESS)
#define IOCTL_LPT_READ  CTL_CODE(FILE_DEVICE_UNKNOWN, \\
                                 0x801, METHOD_BUFFERED, \\
                                 FILE_ANY_ACCESS)

int main() {
    HANDLE hDevice;
    UCHAR data, status;
    DWORD bytesReturned;
    BOOL result;
    
    // Відкрити драйвер
    hDevice = CreateFile(
        "\\\\\\\\.\\\\LPTDriver",
        GENERIC_READ | GENERIC_WRITE,
        0,
        NULL,
        OPEN_EXISTING,
        0,
        NULL
    );
    
    if (hDevice == INVALID_HANDLE_VALUE) {
        printf("Помилка відкриття драйвера\\n");
        return 1;
    }
    
    printf("Драйвер відкрито\\n");
    
    // Біжучий вогник
    for (int i = 0; i < 8; i++) {
        data = 1 << i;
        result = DeviceIoControl(
            hDevice,
            IOCTL_LPT_WRITE,
            &data,
            sizeof(data),
            NULL,
            0,
            &bytesReturned,
            NULL
        );
        
        if (result) {
            printf("LED %d: ON\\n", i);
        }
        Sleep(200);
    }
    
    // Прочитати статус
    result = DeviceIoControl(
        hDevice,
        IOCTL_LPT_READ,
        NULL,
        0,
        &status,
        sizeof(status),
        &bytesReturned,
        NULL
    );
    
    if (result) {
        printf("Status: 0x%02X\\n", status);
    }
    
    CloseHandle(hDevice);
    return 0;
}`}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>

        {/* 2.4 Порівняльний аналіз */}
        <AccordionItem value="2.4">
          <Card>
            <AccordionTrigger className="px-6 hover:no-underline">
              <CardTitle className="text-primary">2.4. Порівняльний аналіз методів доступу</CardTitle>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted">
                      <tr>
                        <th className="p-3 text-left">Метод</th>
                        <th className="p-3 text-left">Складність</th>
                        <th className="p-3 text-left">Безпека</th>
                        <th className="p-3 text-left">Продуктивність</th>
                        <th className="p-3 text-left">Портативність</th>
                        <th className="p-3 text-left">Привілеї</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      <tr>
                        <td className="p-3 font-semibold">MS-DOS прямий доступ</td>
                        <td className="p-3 text-primary">★☆☆☆☆ Дуже низька</td>
                        <td className="p-3 text-destructive">★☆☆☆☆ Відсутня</td>
                        <td className="p-3 text-primary">★★★★★ Максимальна</td>
                        <td className="p-3 text-destructive">★☆☆☆☆ Тільки DOS</td>
                        <td className="p-3">Не потрібні</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold">Linux ioperm()</td>
                        <td className="p-3 text-primary">★★☆☆☆ Низька</td>
                        <td className="p-3 text-secondary">★★★☆☆ Середня</td>
                        <td className="p-3 text-primary">★★★★☆ Висока</td>
                        <td className="p-3 text-secondary">★★★☆☆ Linux</td>
                        <td className="p-3">Root</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold">Linux /dev/port</td>
                        <td className="p-3 text-primary">★★☆☆☆ Низька</td>
                        <td className="p-3 text-secondary">★★☆☆☆ Низька</td>
                        <td className="p-3 text-secondary">★★★☆☆ Середня</td>
                        <td className="p-3 text-secondary">★★★☆☆ Linux</td>
                        <td className="p-3">Root</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold">Linux Kernel Module</td>
                        <td className="p-3 text-destructive">★★★★☆ Висока</td>
                        <td className="p-3 text-primary">★★★★★ Максимальна</td>
                        <td className="p-3 text-primary">★★★★★ Максимальна</td>
                        <td className="p-3 text-primary">★★★★☆ Добра</td>
                        <td className="p-3">Root (insmod)</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold">Windows inpout32.dll</td>
                        <td className="p-3 text-primary">★★☆☆☆ Низька</td>
                        <td className="p-3 text-secondary">★★☆☆☆ Низька</td>
                        <td className="p-3 text-secondary">★★★☆☆ Середня</td>
                        <td className="p-3 text-secondary">★★★☆☆ Windows</td>
                        <td className="p-3">Admin</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold">Windows WDK Driver</td>
                        <td className="p-3 text-destructive">★★★★★ Дуже висока</td>
                        <td className="p-3 text-primary">★★★★★ Максимальна</td>
                        <td className="p-3 text-primary">★★★★★ Максимальна</td>
                        <td className="p-3 text-secondary">★★★☆☆ Windows</td>
                        <td className="p-3">Підпис драйвера</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="mt-6 space-y-3">
                  <h4 className="font-semibold">Рекомендації:</h4>
                  <ul className="list-disc ml-6 space-y-2 text-sm text-muted-foreground">
                    <li><strong>Для навчання:</strong> Linux з ioperm() - простий і швидкий старт</li>
                    <li><strong>Для прототипування:</strong> inpout32.dll на Windows - мінімум коду</li>
                    <li><strong>Для production:</strong> Kernel Module (Linux) або WDK Driver (Windows) - максимальна безпека</li>
                    <li><strong>Для embedded:</strong> Пряме програмування без ОС</li>
                  </ul>
                </div>
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>
      </Accordion>

      <Card>
        <CardHeader>
          <CardTitle className="text-primary">2.5. Висновки до розділу 2</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
          <p>
            У другому розділі розглянуто різні методи доступу до портів у сучасних ОС:
          </p>
          <ul className="list-disc ml-6 space-y-1 text-muted-foreground">
            <li>Прямий доступ у реальному режимі (MS-DOS) - найпростіший, але застарілий</li>
            <li>Системні виклики ioperm()/iopl() в Linux - швидкий старт для тестування</li>
            <li>Розробка модулів ядра - професійний підхід з максимальним контролем</li>
            <li>WDK драйвери для Windows - складно, але безпечно та продуктивно</li>
          </ul>
          <p className="mt-3">
            Вибір методу залежить від вимог проекту: для навчання підходять прості методи, 
            для промислового використання необхідні драйвери режиму ядра.
          </p>
        </CardContent>
        </Card>

        <InteractiveQuiz
          title="Тест: Методи доступу до портів"
          description="Перевірте свої знання з практичних методів програмування"
          questions={[
            {
              id: 1,
              question: "Яка Assembly інструкція використовується для запису в порт?",
              options: [
                "IN порт, регістр",
                "OUT регістр, порт",
                "OUT порт, регістр",
                "WRITE порт, значення"
              ],
              correctAnswer: 2,
              explanation: "Правильний синтаксис: OUT порт, регістр. Наприклад: OUT 378h, AL - записати значення з AL в порт 0x378."
            },
            {
              id: 2,
              question: "Яку функцію треба викликати в Linux для отримання дозволу на I/O операції?",
              options: [
                "ioport()",
                "ioperm()",
                "ioaccess()",
                "portopen()"
              ],
              correctAnswer: 1,
              explanation: "У Linux потрібно викликати ioperm(base, num, turn_on) з root привілеями. Наприклад: ioperm(0x378, 3, 1) для доступу до LPT портів 0x378-0x37A."
            },
            {
              id: 3,
              question: "Що означає значення 0xFF записане в Data Port?",
              options: [
                "Всі LED вимкнені",
                "Всі LED увімкнені",
                "Порт скинуто",
                "Помилка"
              ],
              correctAnswer: 1,
              explanation: "0xFF = 11111111b - всі 8 біт встановлені в 1, тому всі LED (D0-D7) будуть увімкнені."
            },
            {
              id: 4,
              question: "Яка послідовність команд потрібна для мигання LED на D0?",
              options: [
                "OUT 378h, 01h -> OUT 378h, 00h",
                "IN 378h, AL -> OUT 378h, AL",
                "MOV 378h, 01h -> MOV 378h, 00h",
                "SET 378h, D0 -> CLEAR 378h, D0"
              ],
              correctAnswer: 0,
              explanation: "Щоб LED мигав: 1) OUT 378h, 01h (увімкнути D0), 2) затримка, 3) OUT 378h, 00h (вимкнути D0), 4) затримка, 5) повторити."
            },
            {
              id: 5,
              question: "Чому в DOS можливий прямий доступ до портів, а в Windows - ні?",
              options: [
                "Windows не підтримує LPT порти",
                "DOS працює в Real Mode без захисту пам'яті",
                "Windows швидший за DOS",
                "У Windows інші адреси портів"
              ],
              correctAnswer: 1,
              explanation: "DOS працює в Real Mode, де Ring 0 = Ring 3, тому всі програми мають повний доступ до апаратури. Windows використовує Protected Mode з Ring-based захистом."
            },
            {
              id: 6,
              question: "Яка функція в C (Linux) використовується для запису в порт?",
              options: [
                "write()",
                "outb()",
                "fprintf()",
                "iowrite()"
              ],
              correctAnswer: 1,
              explanation: "У Linux з <sys/io.h> використовуються функції: outb(value, port) - 8 біт, outw() - 16 біт, outl() - 32 біти."
            }
          ]}
        />
      </div>
    </div>
  );
};
