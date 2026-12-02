<div align="center">

# معماری کامپیوتر

**با بازی کردن با کامپیوتر آن را یاد بگیرید، سپس یک سخت‌افزار واقعی را اندازه بگیرید.**

[![CI](https://github.com/AmirrezaAminrad/computer-architecture/actions/workflows/ci.yml/badge.svg)](https://github.com/AmirrezaAminrad/computer-architecture/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[English](README.md) · **فارسی** · [نسخهٔ آنلاین](https://amirrezaaminrad.github.io/computer-architecture/)

</div>

<div dir="rtl">

این مخزن دو پروژه دارد که یک موضوع را از دو طرف آموزش می‌دهند:

| پروژه | چیست | شروع از |
|---|---|---|
| **ArchLab** | یک برنامهٔ وب تعاملی. گیت‌ها را تغییر می‌دهید، یک CPU را گام‌به‌گام اجرا می‌کنید، کش را امتحان می‌کنید، مخاطرات خط لوله را می‌سازید و نتیجه را می‌بینید. رابط به دو زبان انگلیسی و فارسی (راست‌به‌چپ) است. | [پوشهٔ webapp](webapp/) |
| **cpu-cache-lab** | یک آزمایشگاه اندازه‌گیری. ریزبنچمارک‌های C++ و شبیه‌سازهای پایتون که سلسله‌مراتب کش، TLB، پیش‌بینی انشعاب، بهینه‌سازی ضرب ماتریس و false sharing را روی سخت‌افزار واقعی نشان می‌دهند. هر عدد از یک اجرای ثبت‌شده می‌آید، نه از فرض. | [پوشهٔ cpu-cache-lab](cpu-cache-lab/) |

این دو به هم کمک می‌کنند. فایل‌های `results/*.csv` آزمایشگاه به ArchLab منتقل می‌شوند؛
بنابراین صفحات سلسله‌مراتب حافظه می‌توانند بین اعداد کتاب درسی و اعداد اندازه‌گیری‌شده
روی یک ماشین واقعی جابه‌جا شوند، و ArchLab به شرح آزمایش پشت هر ادعا لینک می‌دهد.

صفحهٔ **کارگاه شبیه‌ساز منطقی** در ArchLab همان پروژهٔ [Logic Design Sim](https://github.com/AmirrezaAminrad/logic-design-sim)
است که به‌صورت زیرماژول git در پوشهٔ `Logic Sim/` آمده است. این دو یک مجموعه برنامهٔ مشترک برای کامپیوتر پایهٔ Mano دارند:
ArchLab آن‌ها را روی یک ماشین در سطح ثبات اجرا می‌کند و کارگاه روی یک ماشین در سطح گیت، و از هر کدام می‌توان به دیگری رفت.

## شروع سریع

### اجرای ArchLab

به [Node.js](https://nodejs.org) نسخهٔ ۲۰ یا بالاتر و git نیاز دارید. مخزن را همراه با زیرماژول (Logic Sim) کلون کنید:

</div>

```bash
git clone --recurse-submodules https://github.com/AmirrezaAminrad/computer-architecture.git
cd computer-architecture
./start.sh        # macOS / Linux  (on Windows: double-click start.bat)
```

<div dir="rtl">

اسکریپت در اولین اجرا وابستگی‌ها را نصب می‌کند، سرور توسعه را بالا می‌آورد و
<http://localhost:5180> را باز می‌کند. اگر ترجیح می‌دهید دستی انجام دهید:

</div>

```bash
git submodule update --init   # if you cloned without --recurse-submodules
cd webapp
npm install
npm run dev          # dev server with hot reload
npm run build        # one self-contained dist/index.html
```

<div dir="rtl">

### اجرای آزمایشگاه

به کامپایلر C++17، GNU make و Python 3.10 یا بالاتر نیاز دارید (برای رسم نمودار `matplotlib` و `numpy` هم لازم است).

</div>

```bash
cd cpu-cache-lab
make            # build all benchmarks into build/bin/
make test       # self-tests (correctness only)
make run        # measure; writes results/*.csv
make plot       # draw PNGs from the CSVs
```

<div dir="rtl">

کاربران ویندوز: از `g++` در MSYS2 UCRT64 استفاده کنند و دستورها را در MSYS2 یا Git Bash بزنند.
جزئیات، گزینه‌ها و راهنمای CMake در [README آزمایشگاه](cpu-cache-lab/README.md) (انگلیسی) آمده است.

بعد از اندازه‌گیری دوباره، با `npm run lab:data` اعداد نمایش‌داده‌شده در ArchLab را به‌روز کنید.

## ماژول‌های ArchLab

| # | ماژول | موضوعات |
|---|---|---|
| ۱ | منطق و سیستم‌های عددی | گیت‌ها و جدول درستی، جمع‌کننده‌ها، تبدیل مبنا، مکمل ۲، ضرب Booth |
| ۲ | طراحی دیجیتال | جبر بول، نقشهٔ کارنو و کوئین–مک‌کلاسکی، مالتی‌پلکسر و دیکودر، فلیپ‌فلاپ، ثبات‌های شیفت و شمارنده، RAM و ROM |
| ۳ | CPU | انتقال ثبات و گذرگاه مشترک، ALU، مسیر داده واکشی-رمزگشایی-اجرا، یک اسمبلر کوچک، نمودار ASM و طراحی کنترل |
| ۴ | حافظه | سلسله‌مراتب حافظه (کتاب درسی و اندازه‌گیری‌شده)، شبیه‌ساز کش، محلیت، حافظهٔ مجازی و TLB، همدوسی MSI/MESI |
| ۵ | خط لوله | مخاطرات، فورواردینگ، توقف و مدیریت انشعاب روی نمودار گانت |
| ۶ | انیمیشن‌ها | انیمیشن‌های کوتاهی که زنده در مرورگر از روی کد کشیده می‌شوند (بدون فایل ویدیو) |

## آزمایشگاه چه چیزهایی را اندازه می‌گیرد

| آزمایش | به چه پرسشی پاسخ می‌دهد |
|---|---|
| Pointer chase | با بزرگ‌تر شدن مجموعهٔ کاری از L1 و L2 و L3، تأخیر چگونه رشد می‌کند؟ |
| اندازهٔ خط کش، associativity، TLB | اندازهٔ خط کش و associativity سطح L1 چقدر است و ترجمهٔ آدرس چه هزینه‌ای دارد؟ |
| پیش‌بینی انشعاب، تأخیر دستور | پیش‌بینی غلط چقدر هزینه دارد و تأخیر با توان عملیاتی چه فرقی دارد؟ |
| نردبان ضرب ماتریس | ترتیب حلقه، کاشی‌بندی، SIMD، بلوک‌بندی و نخ‌ها چقدر کمک می‌کنند؟ (روی ماشین مرجع از ۰٫۷ تا ۲۲ گیگافلاپس) |
| شبیه‌سازهای کش و همدوسی | آیا افت نرخ برخورد در شبیه‌ساز با اندازهٔ کش واقعی می‌خواند؟ false sharing چقدر ترافیک می‌سازد؟ |
| false sharing و roofline | padding روی نخ‌های واقعی چه سودی دارد و هر هسته کجای محدودیت‌های ماشین قرار می‌گیرد؟ |

راهنمای هر آزمایش در [فهرست راهنماهای آزمایشگاه](cpu-cache-lab/docs/README.md) است (به انگلیسی).

## ارتباط با کتاب درسی

محتوا از کتاب *Computer System Architecture* چاپ سوم، نوشتهٔ M. Morris Mano پیروی می‌کند.

| فصل | کجا پوشش داده شده |
|---|---|
| ۱ مدارهای منطقی دیجیتال | ماژول‌های ۱ و ۲ در ArchLab |
| ۲ اجزای دیجیتال | ماژول ۳ در ArchLab (ثبات‌ها و حافظه روی گذرگاه) |
| ۳ نمایش داده | ماژول ۱ در ArchLab (تبدیل مبنا، مکمل ۲) |
| ۴ انتقال ثبات و ریزعمل‌ها | ماژول ۳ در ArchLab (گذرگاه، ALU، شیفت) |
| ۵ سازمان و طراحی کامپیوتر پایه | ماژول ۳ در ArchLab (مسیر داده، نمودار ASM، کنترل) |
| ۶ برنامه‌نویسی کامپیوتر پایه | ماژول ۳ در ArchLab (اسمبلر و برنامه‌های نمونه) |
| ۷ کنترل ریزبرنامه‌ای | ماژول ۳ در ArchLab (جدول حالت و کنترل با MUX؛ حافظهٔ ریزبرنامه فقط ذکر شده) |
| ۸ واحد پردازش مرکزی | ماژول ۳ در ArchLab (ALU، مرجع ISA؛ حالت‌های آدرس‌دهی و پشته پوشش داده نشده) |
| ۹ خط لوله و پردازش برداری | ماژول ۵ در ArchLab؛ نردبان ضرب ماتریس در آزمایشگاه |
| ۱۰ محاسبات کامپیوتری | ماژول ۱ در ArchLab (الگوریتم Booth؛ تقسیم و ممیز شناور پوشش داده نشده) |
| ۱۱ سازمان ورودی-خروجی | پوشش داده نشده |
| ۱۲ سازمان حافظه | ماژول‌های ۲ و ۴ در ArchLab؛ مراحل ۱ تا ۴ آزمایشگاه |
| ۱۳ چندپردازنده‌ها | ماژول ۴ در ArchLab (MSI/MESI، false sharing)؛ مرحلهٔ ۵ آزمایشگاه |

## پشتیبانی از فارسی

با کلید **EN | فا** در نوار کناری، کل رابط ترجمه می‌شود. چیدمان راست‌به‌چپ می‌شود، از فونت
Vazirmatn استفاده می‌شود و انتخاب شما به خاطر سپرده می‌شود. نمودارها و برچسب‌های فنی
(نام ثبات‌ها، mnemonicها، مبنای ۱۶) عمداً چپ‌به‌راست و لاتین می‌مانند.

## دستورهای مفید

از ریشهٔ مخزن اجرا کنید:

| دستور | کار |
|---|---|
| `npm start` | سرور توسعهٔ ArchLab |
| `npm run build` | ساخت سایت تک‌فایلی در `webapp/dist/index.html` |
| `npm run preview` | سرو محلی سایت ساخته‌شده |
| `npm run typecheck` | بررسی TypeScript |
| `npm run i18n:check` | یافتن ترجمه‌های فارسی جاافتاده یا تکراری |
| `npm test` | اجرای آزمون‌های کمینه‌ساز کوئین–مک‌کلاسکی |
| `npm run ci` | typecheck، بررسی i18n و build (آنچه CI برای وب‌اپ اجرا می‌کند) |
| `npm run lab:build`، `lab:test`، `lab:run`، `lab:plot` | ساخت، آزمون، اندازه‌گیری و رسم آزمایشگاه |
| `npm run lab:data` | انتقال نتایج آزمایشگاه به ArchLab |

## ساختار مخزن

</div>

```text
webapp/            ArchLab: Vite, React 19, Tailwind 4, TypeScript
  src/modules/     one folder per module (logic, digital, cpu, memory, pipeline)
  src/reels/       motion reels drawn on canvas
  src/lib/strings/ Persian dictionary (the English text is the key)
cpu-cache-lab/     C++ benchmarks, Python simulators, results/, docs/
.github/           CI, GitHub Pages deploy, issue and PR templates, Dependabot
```

<div dir="rtl">

## مشارکت

هر کمکی خوش‌آمد است؛ چه گزارش اشکال و پیشنهاد (Issue) و چه ارسال تغییر (Pull Request).

- پیش از شروع، [راهنمای مشارکت](CONTRIBUTING.md) را بخوانید (به انگلیسی). در آن آمده است که پروژه چگونه اجرا و آزمایش می‌شود و چه قواعدی دارد.
- لطفاً [آیین‌نامهٔ رفتار](CODE_OF_CONDUCT.md) را رعایت کنید.
- فهرست تغییرات هر نسخه در [یادداشت‌های انتشار](CHANGELOG.md) است.
- برای گزارش مشکل امنیتی، [سیاست امنیتی](SECURITY.md) را ببینید.

## مرجع

کتاب «معماری سیستم‌های کامپیوتری» (*Computer System Architecture*)، چاپ سوم، نوشتهٔ ام. موریس مانو (M. Morris Mano)، انتشارات Pearson.

## مجوز

این پروژه با [مجوز MIT](LICENSE) منتشر شده است. © ۲۰۲۶ امیررضا امین‌راد (Amirreza Aminrad).
کتاب مرجع تحت حق نشر خودش باقی می‌ماند.

</div>
