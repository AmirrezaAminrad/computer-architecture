import type { ReactNode } from "react";

/** Farsi strings for the I/O module (06) and the new Memory (04) sections. Keys are the exact English strings used in the components. */
export const FA_IO: Record<string, ReactNode> = {
  "Input / Output": "ورودی / خروجی",
  "I/O": "ورودی/خروجی",
  "How the CPU talks to keyboards, disks and the outside world": "پردازنده چگونه با صفحه‌کلید، دیسک و دنیای بیرون حرف می‌زند",
  "How does data get in and out?": "داده چگونه وارد و خارج می‌شود؟",
  "A CPU is only useful if data can reach it. This module follows a byte from a device to memory: how I/O is addressed, how two clocks agree on a transfer, how serial lines frame bits, and how interrupts and DMA free the CPU from waiting.":
    "پردازنده فقط وقتی به کار می‌آید که داده به آن برسد. این ماژول یک بایت را از دستگاه تا حافظه دنبال می‌کند: آدرس‌دهی ورودی/خروجی، توافق دو کلاک برای یک انتقال، قاب‌بندی بیت‌ها روی خط سریال، و این‌که وقفه و DMA چطور پردازنده را از انتظار آزاد می‌کنند.",
  "Devices are slow and unpredictable. Flags, handshakes, interrupts and DMA let the CPU exchange data with them without wasting its time waiting.":
    "دستگاه‌ها کند و پیش‌بینی‌ناپذیرند. پرچم‌ها، دست‌دهی، وقفه و DMA به پردازنده اجازه می‌دهند بدون هدر دادن وقتش در انتظار، با آن‌ها داده مبادله کند.",

  /* ── Memory 04 · section titles and leads ───────────────── */
  "Main memory: chips and the address map": "حافظهٔ اصلی: تراشه‌ها و نقشهٔ آدرس",
  "Main memory is built from many small RAM chips plus a ROM. A few high address lines feed a decoder that switches on exactly one chip; the low lines pick the word inside it. Writing this out as a table, the address map, is how designers give each chip its range.":
    "حافظهٔ اصلی از چند تراشهٔ کوچک RAM به‌اضافهٔ یک ROM ساخته می‌شود. چند خط بالای آدرس به یک دیکدر می‌روند که دقیقاً یک تراشه را روشن می‌کند؛ خطوط پایین کلمهٔ درون آن تراشه را انتخاب می‌کنند. طراحان با نوشتن این‌ها در یک جدول، یعنی نقشهٔ آدرس، بازهٔ هر تراشه را مشخص می‌کنند.",
  "Memory interleaving": "برگ‌برگ‌سازی حافظه (interleaving)",
  "One memory chip needs a full cycle to recover after every access. Split memory into banks that work in parallel and a stream of accesses can overlap, as long as consecutive addresses land in different banks. Which address bits choose the bank decides that.":
    "هر تراشهٔ حافظه بعد از هر دسترسی یک چرخهٔ کامل لازم دارد تا آماده شود. اگر حافظه را به بانک‌هایی تقسیم کنیم که موازی کار می‌کنند، دسترسی‌های پشت‌سرهم می‌توانند هم‌پوشانی کنند، به شرطی که آدرس‌های متوالی در بانک‌های متفاوت بیفتند. این‌که کدام بیت‌های آدرس بانک را انتخاب کنند، همین را تعیین می‌کند.",
  "Auxiliary memory: disk access time": "حافظهٔ کمکی: زمان دسترسی دیسک",
  "Below main memory sits storage with moving parts. A magnetic disk must swing its arm to the right track (seek) and wait for the sector to spin under the head (rotational latency) before a single byte arrives. Those milliseconds are a million times slower than a cache hit.":
    "زیر حافظهٔ اصلی، حافظه‌ای با قطعات متحرک قرار دارد. دیسک مغناطیسی پیش از رسیدن حتی یک بایت باید بازویش را به شیار درست ببرد (جست‌وجو) و صبر کند تا سکتور زیر هد بچرخد (تأخیر چرخشی). این میلی‌ثانیه‌ها میلیون‌ها بار کندتر از یک برخورد در کش‌اند.",
  "Associative memory (CAM)": "حافظهٔ انجمنی (CAM)",
  "Ordinary memory answers “what is stored at this address?”. An associative memory answers “where is this value stored?”: every word compares itself with a search argument at once. It is the hardware behind fully associative caches and the TLB.":
    "حافظهٔ معمولی به این پرسش جواب می‌دهد: «در این آدرس چه ذخیره شده؟». حافظهٔ انجمنی جواب می‌دهد: «این مقدار کجا ذخیره شده؟»: همهٔ کلمه‌ها هم‌زمان خود را با آرگومان جست‌وجو مقایسه می‌کنند. این سخت‌افزارِ پشت کش‌های تمام‌انجمنی و TLB است.",
  "Cache performance": "کارایی کش",
  "A hit ratio means little on its own. What matters is the average access time it buys, how writes are handled, and how many cycles per instruction the misses add. Change one number and watch the others respond.":
    "نرخ برخورد به‌تنهایی معنای زیادی ندارد. مهم این است که چه میانگین زمان دسترسی‌ای به دست می‌دهد، نوشتن‌ها چطور انجام می‌شوند و نقصان‌ها چند چرخه به هر دستور اضافه می‌کنند. یک عدد را عوض کنید و واکنش بقیه را ببینید.",
  "Page replacement": "جایگزینی صفحه",
  "When a page fault finds every frame full, the operating system must evict a page. Which one it picks decides how many more faults follow. Edit the reference string, change the number of frames, and compare the classic policies.":
    "وقتی در یک نقص صفحه همهٔ قاب‌ها پر باشند، سیستم‌عامل باید صفحه‌ای را بیرون کند. انتخاب آن صفحه تعیین می‌کند چند نقص دیگر در پی بیاید. رشتهٔ ارجاع را ویرایش کنید، تعداد قاب‌ها را تغییر دهید و سیاست‌های کلاسیک را مقایسه کنید.",

  /* ── Memory address map ──────────────────────────────────── */
  "Memory address map": "نقشهٔ آدرس حافظه",
  "{n} RAM chips": "{n} تراشهٔ RAM",
  "CPU address": "آدرس پردازنده",
  "line {n}": "خط {n}",
  "= 1: enables the ROM, disables the RAM decoder": "= ۱: ROM را فعال و دیکدر RAM را غیرفعال می‌کند",
  "= 0: enables the RAM decoder, disables the ROM": "= ۰: دیکدر RAM را فعال و ROM را غیرفعال می‌کند",
  "{n}-to-{m} decoder": "دیکدر {n} به {m}",
  "not used (ROM selected)": "استفاده نمی‌شود (ROM انتخاب شده)",
  "output {c} selects RAM {d} (CS)": "خروجی {c} تراشهٔ RAM {d} را انتخاب می‌کند (CS)",
  "inside the chip": "درون تراشه",
  "word {w} of {n}": "کلمهٔ {w} از {n}",
  "A ROM has no write input: the write is ignored. The ROM half usually holds the boot program.":
    "ROM ورودی نوشتن ندارد: نوشتن نادیده گرفته می‌شود. نیمهٔ ROM معمولاً برنامهٔ راه‌اندازی را نگه می‌دارد.",
  "Exactly one chip sees chip-select = 1; all others keep their data outputs in high impedance, so they can share one data bus.":
    "فقط یک تراشه انتخاب تراشه = ۱ را می‌بیند؛ بقیه خروجی‌های داده‌شان را در امپدانس بالا نگه می‌دارند تا بتوانند یک گذرگاه داده را با هم شریک باشند.",

  /* ── Interleaving ────────────────────────────────────────── */
  "Banks and address bits": "بانک‌ها و بیت‌های آدرس",
  "Banks": "بانک‌ها",
  "Bank select bits": "بیت‌های انتخاب بانک",
  "low-order": "مرتبه‌پایین",
  "high-order": "مرتبه‌بالا",
  "pick bits": "انتخاب بیت‌ها",
  "lowest select bit": "پایین‌ترین بیت انتخاب",
  "highlighted bits pick the bank, the rest pick the word inside it": "بیت‌های پررنگ بانک را انتخاب می‌کنند و بقیه کلمهٔ درون آن را",
  "Access stream": "جریان دسترسی",
  "start address": "آدرس شروع",
  "stride": "گام",
  "accesses": "دسترسی‌ها",
  "bank busy time": "زمان اشغال بانک",
  "total time": "زمان کل",
  "cycles until the last word is back": "چرخه تا برگشتن آخرین کلمه",
  "bank conflicts": "تداخل بانک",
  "accesses that had to wait": "دسترسی‌هایی که مجبور به انتظار شدند",
  "vs one bank": "در برابر یک بانک",
  "one bank needs {n} cycles": "یک بانک {n} چرخه لازم دارد",
  "Low-order interleaving sends consecutive words to different banks, so a sequential stream overlaps perfectly. A stride that is a multiple of the bank count hits one bank every time. High-order keeps each bank a contiguous block: no overlap for one stream, but a broken bank only loses one region. Picking middle bits fits a known stride, such as walking a column of a row-major matrix.":
    "برگ‌برگ‌سازی مرتبه‌پایین کلمه‌های متوالی را به بانک‌های مختلف می‌فرستد، پس یک جریان ترتیبی کاملاً هم‌پوشانی می‌کند. گامی که مضربی از تعداد بانک‌ها باشد هر بار به یک بانک می‌خورد. مرتبه‌بالا هر بانک را یک بلوک پیوسته نگه می‌دارد: برای یک جریان هم‌پوشانی ندارد، اما خرابی یک بانک فقط یک ناحیه را از بین می‌برد. انتخاب بیت‌های میانی برای گامی معلوم مناسب است، مثل پیمودن یک ستون از ماتریسی که سطری ذخیره شده.",

  /* ── Disk ────────────────────────────────────────────────── */
  "Disk access time": "زمان دسترسی دیسک",
  "average seek": "میانگین جست‌وجو",
  "sectors per track": "سکتور در هر شیار",
  "sectors to read": "سکتورهای خواندنی",
  "controller overhead": "سربار کنترل‌گر",
  "seek": "جست‌وجو",
  "rotational latency": "تأخیر چرخشی",
  "transfer": "انتقال",
  "controller": "کنترل‌گر",
  "access time": "زمان دسترسی",
  "peak transfer rate": "حداکثر نرخ انتقال",
  "one track per revolution": "یک شیار در هر دور",
  "effective rate": "نرخ مؤثر",
  "for this request size": "برای این اندازهٔ درخواست",
  "Moving the arm and waiting for the sector dominate small reads: here {p}% of the time is mechanical. That is why disks read whole blocks, file systems keep files contiguous, and the CPU hands the transfer to DMA.":
    "در خواندن‌های کوچک، حرکت بازو و انتظار برای سکتور غالب است: این‌جا {p}٪ زمان مکانیکی است. به همین دلیل دیسک‌ها بلوک کامل می‌خوانند، سیستم فایل فایل‌ها را پیوسته نگه می‌دارد و پردازنده انتقال را به DMA می‌سپارد.",

  /* ── CAM ─────────────────────────────────────────────────── */
  "Content-addressable memory": "حافظهٔ آدرس‌پذیر با محتوا",
  "{n} match": "{n} تطابق",
  "Argument A": "آرگومان A",
  "Key K": "کلید K",
  "word": "کلمه",
  "tag": "برچسب",
  "Every word compares itself with the argument register at the same time. Only bit positions where the key register holds 1 take part; the others are masked out. A word whose unmasked bits all agree sets its bit in the match register M.":
    "همهٔ کلمه‌ها هم‌زمان خود را با ثبات آرگومان مقایسه می‌کنند. فقط مکان‌هایی شرکت دارند که ثبات کلید در آن‌ها ۱ است؛ بقیه پوشانده می‌شوند. کلمه‌ای که همهٔ بیت‌های پوشانده‌نشده‌اش برابر باشد، بیت خود را در ثبات تطابق M یک می‌کند.",
  "Read matches": "خواندن تطابق‌ها",
  "Write A": "نوشتن A",
  "Delete matches": "حذف تطابق‌ها",
  "Read out {n} matching word(s): {list}": "{n} کلمهٔ مطابق خوانده شد: {list}",
  "No word matches, nothing is read.": "هیچ کلمه‌ای مطابق نیست؛ چیزی خوانده نمی‌شود.",
  "Every word is valid: delete one first (its tag bit goes to 0).": "همهٔ کلمه‌ها معتبرند: اول یکی را حذف کنید (بیت برچسبش ۰ می‌شود).",
  "A was written into word {i}, the first one whose tag bit was 0. No address was needed.": "A در کلمهٔ {i} نوشته شد، نخستین کلمه‌ای که بیت برچسبش ۰ بود. هیچ آدرسی لازم نبود.",
  "Cleared the tag bit of {n} matching word(s).": "بیت برچسب {n} کلمهٔ مطابق صفر شد.",
  "Click any bit to change it. Green = compared and equal, red = compared and different, grey = masked. Searching costs one cycle no matter how many words there are, but every cell needs its own comparator, which is why CAMs stay small: TLBs and fully associative caches.":
    "روی هر بیت کلیک کنید تا عوض شود. سبز = مقایسه‌شده و برابر، قرمز = مقایسه‌شده و متفاوت، خاکستری = پوشانده. جست‌وجو هر تعداد کلمه که باشد یک چرخه طول می‌کشد، اما هر خانه مقایسه‌گر خودش را لازم دارد؛ به همین دلیل CAMها کوچک می‌مانند: TLB و کش‌های تمام‌انجمنی.",

  /* ── Cache simulator additions ───────────────────────────── */
  "Read-modify-write sweep": "پیمایش خواندن-تغییر-نوشتن",
  "Read each word, then write it back (x[i] += 1). Write-through sends every store to memory; write-back only copies a block back when it is evicted.":
    "هر کلمه را بخوان و دوباره بنویس (x[i] += 1). نوشتن مستقیم هر ذخیره را به حافظه می‌فرستد؛ نوشتن معوق بلوک را فقط هنگام بیرون‌رانده‌شدن به حافظه برمی‌گرداند.",
  "Stores to a hot block": "ذخیره در یک بلوک داغ",
  "Write the same few bytes again and again. Write-back absorbs all of them in the cache (dirty bit); write-through pays a memory write every time.":
    "همان چند بایت را بارها بنویس. نوشتن معوق همه را در کش جذب می‌کند (بیت کثیف)؛ نوشتن مستقیم هر بار هزینهٔ یک نوشتن در حافظه را می‌پردازد.",
  "FIFO vs LRU": "FIFO در برابر LRU",
  "Fully associative (pick 4-way, 4 lines): block 0 is reused constantly. LRU keeps it; FIFO throws it out just because it arrived first.":
    "تمام‌انجمنی (۴-راهه و ۴ خط را انتخاب کنید): بلوک ۰ مدام دوباره به کار می‌رود. LRU آن را نگه می‌دارد؛ FIFO فقط چون اول آمده بیرونش می‌اندازد.",
  "Replacement": "جایگزینی",
  "random": "تصادفی",
  "Re-roll the random choices": "انتخاب‌های تصادفی را دوباره بچرخان",
  "Write hit": "برخورد در نوشتن",
  "Write miss": "نقصان در نوشتن",
  "write-through": "نوشتن مستقیم",
  "write-back": "نوشتن معوق",
  "write-allocate": "تخصیص در نوشتن",
  "no-write-allocate": "بدون تخصیص در نوشتن",
  "Add w for a store, e.g. 12w.": "برای ذخیره w اضافه کنید، مثلاً 12w.",
  "dirty bit": "بیت کثیف",
  "Store to {addr} misses and no-write-allocate is on: the word goes straight to memory and the cache is left alone.":
    "ذخیره در {addr} نقصان دارد و «بدون تخصیص» روشن است: کلمه مستقیم به حافظه می‌رود و کش دست نمی‌خورد.",
  "The evicted block was dirty, so it is first written back to memory.": "بلوک بیرون‌رانده کثیف بود، پس اول به حافظه بازنویسی می‌شود.",
  "Store: the word is written to the cache and to memory (write-through).": "ذخیره: کلمه هم در کش و هم در حافظه نوشته می‌شود (نوشتن مستقیم).",
  "Store: only the cache is written and the line is marked dirty (write-back).": "ذخیره: فقط کش نوشته می‌شود و خط کثیف علامت می‌خورد (نوشتن معوق).",
  "Memory traffic": "ترافیک حافظه",
  "{n} stores": "{n} ذخیره",
  "blocks read": "بلوک خوانده‌شده",
  "words written": "کلمهٔ نوشته‌شده",
  "write-backs": "بازنویسی‌ها",
  "Bytes moved to or from memory: {b}. A store sent to memory moves one byte; a block read or write-back moves {blk} bytes.":
    "بایت‌های جابه‌جاشده با حافظه: {b}. هر ذخیره‌ای که به حافظه برود یک بایت جابه‌جا می‌کند؛ هر خواندن بلوک یا بازنویسی {blk} بایت.",
  "store": "ذخیره",

  /* ── Cache performance calculator ────────────────────────── */
  "Cache performance calculator": "ماشین‌حساب کارایی کش",
  "Access time": "زمان دسترسی",
  "Write policies": "سیاست‌های نوشتن",
  "CPI & levels": "CPI و سطوح",
  "L1 hit ratio h₁": "نرخ برخورد L1 ‏h₁",
  "L1 time": "زمان L1",
  "Main memory time": "زمان حافظهٔ اصلی",
  "Add an L2 cache": "افزودن کش L2",
  "h₂ is the local hit ratio: the share of L1 misses that L2 catches.": "h₂ نرخ برخورد محلی است: سهمی از نقصان‌های L1 که L2 می‌گیرد.",
  "L2 hit ratio h₂": "نرخ برخورد L2 ‏h₂",
  "L2 time": "زمان L2",
  "Simultaneous access": "دسترسی هم‌زمان",
  "all levels are probed at once; a miss costs only the lower level": "همهٔ سطوح با هم جست‌وجو می‌شوند؛ نقصان فقط هزینهٔ سطح پایین را دارد",
  "Hierarchical access": "دسترسی سلسله‌مراتبی",
  "the next level is tried only after a miss, so a miss pays both": "سطح بعد فقط پس از نقصان امتحان می‌شود، پس نقصان هزینهٔ هر دو را می‌پردازد",
  "Speed-up over memory alone": "تسریع نسبت به حافظهٔ تنها",
  "efficiency": "بازدهی",
  "Hit ratio h": "نرخ برخورد h",
  "Writes w": "نوشتن‌ها w",
  "Dirty on eviction": "کثیف هنگام بیرون‌رانی",
  "Cache time tc": "زمان کش tc",
  "Memory word tm": "کلمهٔ حافظه tm",
  "Words per block": "کلمه در هر بلوک",
  "write-through + allocate": "نوشتن مستقیم + تخصیص",
  "write-through, no allocate": "نوشتن مستقیم، بدون تخصیص",
  "Reads are hierarchical. A write-through store goes to the cache and memory in parallel, so it costs tm instead of tc. Write-back pays nothing per store, but a dirty victim costs a second block transfer.":
    "خواندن‌ها سلسله‌مراتبی‌اند. ذخیره در نوشتن مستقیم هم‌زمان به کش و حافظه می‌رود، پس به جای tc هزینهٔ tm دارد. نوشتن معوق برای هر ذخیره هزینه‌ای ندارد، اما قربانی کثیف یک انتقال بلوک دوم می‌خواهد.",
  "Base CPI (all hits)": "CPI پایه (همه برخورد)",
  "L1 misses per instruction": "نقصان L1 به ازای هر دستور",
  "Misses that reach memory": "نقصان‌هایی که به حافظه می‌رسند",
  "CPI, L1 only": "CPI، فقط L1",
  "miss penalty": "جریمهٔ نقصان",
  "CPI with L2": "CPI با L2",
  "L2 penalty": "جریمهٔ L2",
  "Speed-up from L2": "تسریع حاصل از L2",
  "perfect cache": "کش بی‌نقص",

  /* ── Page replacement ────────────────────────────────────── */
  "Reference string": "رشتهٔ ارجاع",
  "Classic 20 references": "۲۰ ارجاع کلاسیک",
  "Belady's anomaly": "ناهنجاری بلیدی",
  "Loop one page too big": "حلقه‌ای یک صفحه بزرگ‌تر",
  "Page reference string": "رشتهٔ ارجاع صفحه",
  "Frames in memory": "قاب‌های حافظه",
  "{a} with {n} frames": "{a} با {n} قاب",
  "{n} page faults": "{n} نقص صفحه",
  "page": "صفحه",
  "frames": "قاب‌ها",
  "Red = page fault, the page is loaded into that frame; ↑n names the page it replaced. Green = hit. FIFO evicts the page loaded longest ago, LRU the one unused for longest, OPT the one needed furthest in the future (needs to see the future, so it is only a yardstick), LFU the one used least often.":
    "قرمز = نقص صفحه، صفحه در آن قاب بار می‌شود؛ ‎↑n‎ صفحهٔ جایگزین‌شده را نشان می‌دهد. سبز = برخورد. FIFO صفحه‌ای را بیرون می‌کند که زودتر از همه بار شده، LRU صفحه‌ای که مدت بیشتری استفاده نشده، OPT صفحه‌ای که دیرتر از همه در آینده لازم می‌شود (آینده را باید بداند، پس فقط معیار سنجش است) و LFU صفحه‌ای که کمتر از همه به کار رفته.",
  "Faults as memory grows": "نقص‌ها با بزرگ‌شدن حافظه",
  "Belady's anomaly: FIFO makes more faults with {n} frames than with {m}. LRU and OPT never do: the pages they keep with k frames are always a subset of those kept with k + 1 (stack algorithms).":
    "ناهنجاری بلیدی: FIFO با {n} قاب بیشتر از {m} قاب نقص می‌دهد. LRU و OPT هرگز چنین نمی‌کنند: صفحه‌هایی که با k قاب نگه می‌دارند همیشه زیرمجموعهٔ صفحه‌های نگه‌داشته با k + 1 قاب است (الگوریتم‌های پشته‌ای).",
  "More frames normally means fewer faults. Try the Belady preset: FIFO is not a stack algorithm, so adding a frame can make it worse.":
    "معمولاً قاب بیشتر یعنی نقص کمتر. نمونهٔ بلیدی را امتحان کنید: FIFO الگوریتم پشته‌ای نیست، پس افزودن یک قاب می‌تواند بدترش کند.",

  /* ── Virtual memory: segment–page ────────────────────────── */
  "Paging & TLB": "صفحه‌بندی و TLB",
  "Segment–page mapping": "نگاشت قطعه–صفحه",
  "segment overflow": "سرریز قطعه",
  "access granted": "دسترسی مجاز",
  "protection fault": "خطای حفاظت",
  "segment": "قطعه",
  "code": "کد",
  "stack": "پشته",
  "const": "ثابت‌ها",
  "read": "خواندن",
  "write": "نوشتن",
  "fetch instruction": "واکشی دستور",
  "segment table": "جدول قطعه",
  "base": "پایه",
  "length": "طول",
  "rights": "حقوق دسترسی",
  "Page {p} is outside segment {s}, which has only {n} page(s): the hardware traps before touching memory.":
    "صفحهٔ {p} بیرون از قطعهٔ {s} است که فقط {n} صفحه دارد: سخت‌افزار پیش از دست‌زدن به حافظه تله می‌زند.",
  "Rights {r} allow this access.": "حقوق {r} این دسترسی را مجاز می‌کند.",
  "Rights {r} do not allow this access: protection fault, the OS is called.": "حقوق {r} این دسترسی را مجاز نمی‌کند: خطای حفاظت، سیستم‌عامل فراخوانده می‌شود.",
  "Segments are the program's logical pieces (code, data, stack) and may grow or shrink; each carries its own length and access rights. Pages split every segment into fixed-size pieces, so physical memory has no holes to manage. The length check and the rights check run in parallel with the lookup.":
    "قطعه‌ها بخش‌های منطقی برنامه‌اند (کد، داده، پشته) و می‌توانند بزرگ یا کوچک شوند؛ هرکدام طول و حقوق دسترسی خود را دارد. صفحه‌ها هر قطعه را به تکه‌های هم‌اندازه می‌شکنند، پس در حافظهٔ فیزیکی حفره‌ای برای مدیریت نمی‌ماند. بررسی طول و بررسی حقوق هم‌زمان با جست‌وجو انجام می‌شوند.",

  /* ── I/O 06 · section titles and leads ───────────────────── */
  "I/O interface and addressing": "واسط ورودی/خروجی و آدرس‌دهی",
  "Devices do not sit on the bus directly: each one hides behind an interface with a few registers. The CPU reaches those registers either through the memory address space or through a separate I/O space.":
    "دستگاه‌ها مستقیم روی گذرگاه نمی‌نشینند: هرکدام پشت واسطی با چند ثبات است. پردازنده یا از راه فضای آدرس حافظه به این ثبات‌ها می‌رسد یا از راه فضای جداگانهٔ ورودی/خروجی.",
  "Asynchronous data transfer": "انتقال دادهٔ ناهمگام",
  "A device and the CPU run on different clocks, so neither can assume when the other is ready. Control signals carry the timing instead: a single strobe, or a two-wire handshake where every step is answered.":
    "دستگاه و پردازنده با کلاک‌های متفاوت کار می‌کنند، پس هیچ‌کدام نمی‌تواند فرض کند دیگری کی آماده است. به جای آن سیگنال‌های کنترلی زمان‌بندی را حمل می‌کنند: یک سیگنال strobe، یا دست‌دهی دوسیمه که به هر گام پاسخ داده می‌شود.",
  "Asynchronous serial transfer": "انتقال سریال ناهمگام",
  "Over a single wire there is no room for a strobe. Instead each character travels in a frame: a start bit announces it, the data bits follow least significant first, and stop bits return the line to rest.":
    "روی یک سیم جایی برای strobe نیست. به جای آن هر نویسه در یک قاب سفر می‌کند: بیت شروع آن را اعلام می‌کند، بیت‌های داده از کم‌ارزش‌ترین دنبالش می‌آیند و بیت‌های توقف خط را به حالت سکون برمی‌گردانند.",
  "Modes of transfer": "شیوه‌های انتقال",
  "Who moves the data, and who waits? With programmed I/O the CPU does everything; with interrupts it is called only when a word is ready; with DMA a controller takes over the bus and the CPU only starts and finishes the job.":
    "چه کسی داده را جابه‌جا می‌کند و چه کسی منتظر می‌ماند؟ در ورودی/خروجی برنامه‌ریزی‌شده پردازنده همه کار را می‌کند؛ با وقفه فقط وقتی صدا زده می‌شود که کلمه‌ای آماده باشد؛ با DMA یک کنترل‌گر گذرگاه را در دست می‌گیرد و پردازنده فقط کار را شروع و تمام می‌کند.",
  "Priority interrupt": "وقفهٔ اولویت‌دار",
  "When several devices interrupt at once, the CPU must pick one and find its service routine. Hardware does both: a daisy chain decides by position, a parallel priority circuit decides with an encoder and lets software mask devices.":
    "وقتی چند دستگاه هم‌زمان وقفه می‌دهند، پردازنده باید یکی را برگزیند و روال سرویسش را پیدا کند. سخت‌افزار هر دو را انجام می‌دهد: زنجیرهٔ daisy با جایگاه تصمیم می‌گیرد، مدار اولویت موازی با یک انکودر تصمیم می‌گیرد و به نرم‌افزار اجازهٔ پوشاندن دستگاه‌ها را می‌دهد.",
  "Bus arbitration": "داوری گذرگاه",
  "A CPU, DMA controllers and I/O processors may all want the system bus. Only one can drive it at a time, so an arbiter grants it: by position in a chain, through a priority encoder, or by polling each master in turn.":
    "پردازنده، کنترل‌گرهای DMA و پردازنده‌های ورودی/خروجی ممکن است همه گذرگاه سیستم را بخواهند. در هر لحظه فقط یکی می‌تواند آن را براند، پس داوری آن را واگذار می‌کند: با جایگاه در زنجیره، با انکودر اولویت، یا با سرکشی نوبتی به هر ارباب.",
  "I/O in the basic computer": "ورودی/خروجی در کامپیوتر پایه",
  "Mano's basic computer has one keyboard and one printer, each with a data register and a flag. Six instructions handle them, and a single interrupt flip-flop decides whether the CPU polls or gets interrupted.":
    "کامپیوتر پایهٔ مانو یک صفحه‌کلید و یک چاپگر دارد که هرکدام یک ثبات داده و یک پرچم دارند. شش دستور آن‌ها را اداره می‌کنند و یک فلیپ‌فلاپ وقفه تعیین می‌کند پردازنده سرکشی کند یا وقفه بگیرد.",
  "Input–output processor (IOP)": "پردازندهٔ ورودی–خروجی (IOP)",
  "Large machines give I/O its own processor. The CPU hands it a program of command words and walks away; the IOP runs the transfers and reports back once.":
    "ماشین‌های بزرگ به ورودی/خروجی پردازندهٔ خودش را می‌دهند. پردازنده برنامه‌ای از کلمه‌های فرمان به آن می‌سپارد و می‌رود؛ IOP انتقال‌ها را اجرا می‌کند و یک بار گزارش می‌دهد.",
  "Serial communication protocols": "پروتکل‌های ارتباط سریال",
  "Beyond single characters, data links send whole frames between computers. The frame format must mark where a frame starts and ends, even when the data contains the very pattern used as a marker.":
    "فراتر از تک‌نویسه‌ها، پیوندهای داده قاب‌های کامل را بین کامپیوترها می‌فرستند. قالب قاب باید آغاز و پایان قاب را مشخص کند، حتی وقتی خود داده همان الگوی نشانه را در خود دارد.",

  /* ── 6.1 Addressing ──────────────────────────────────────── */
  "Where do the device registers live?": "ثبات‌های دستگاه کجا قرار دارند؟",
  "memory-mapped": "نگاشت‌شده در حافظه",
  "isolated I/O": "ورودی/خروجی مجزا",
  "memory space": "فضای حافظه",
  "I/O space": "فضای ورودی/خروجی",
  "An interface register answers.": "یک ثبات واسط پاسخ می‌دهد.",
  "A memory word answers.": "یک کلمهٔ حافظه پاسخ می‌دهد.",
  "One address space and one set of read/write lines: ordinary load and store instructions reach the devices, and every addressing mode works on them. The price is a slice of the address space.":
    "یک فضای آدرس و یک دسته خط خواندن/نوشتن: دستورهای معمولی بار و ذخیره به دستگاه‌ها می‌رسند و همهٔ مدهای آدرس‌دهی روی آن‌ها کار می‌کند. بهایش برشی از فضای آدرس است.",
  "Separate read/write lines tell memory and interfaces apart, so the same number can name a memory word and a port. Only the special IN and OUT instructions reach the ports.":
    "خطوط خواندن/نوشتن جداگانه حافظه و واسط‌ها را از هم جدا می‌کنند، پس یک عدد می‌تواند هم یک کلمهٔ حافظه و هم یک درگاه را نام ببرد. فقط دستورهای ویژهٔ IN و OUT به درگاه‌ها می‌رسند.",
  "Inside an I/O interface": "درون یک واسط ورودی/خروجی",
  "Port A (data in)": "درگاه A (ورود داده)",
  "Port B (data out)": "درگاه B (خروج داده)",
  "Control register": "ثبات کنترل",
  "Status register": "ثبات وضعیت",
  "Data input": "ورود داده",
  "Data output": "خروج داده",
  "Status": "وضعیت",
  "The interface hands the CPU the byte it received from the device (for example the key just pressed).": "واسط بایتی را که از دستگاه گرفته به پردازنده می‌دهد (مثلاً کلیدی که همین حالا فشرده شد).",
  "The CPU leaves a byte in the output port; the interface passes it on to the device.": "پردازنده بایتی را در درگاه خروجی می‌گذارد؛ واسط آن را به دستگاه می‌رساند.",
  "The CPU writes a command word: start the motor, choose a mode, rewind the tape. Nothing is transferred yet.": "پردازنده یک کلمهٔ فرمان می‌نویسد: موتور را روشن کن، حالتی را برگزین، نوار را به عقب برگردان. هنوز داده‌ای منتقل نمی‌شود.",
  "The CPU reads flags such as ready, busy or error before deciding what to do next.": "پردازنده پیش از تصمیم دربارهٔ گام بعد، پرچم‌هایی مثل آماده، مشغول یا خطا را می‌خواند.",
  "Chip select (CS) picks the interface from the address; the two register-select lines pick one of its four registers. Data registers carry the bytes, the control register receives commands, and the status register reports flags.":
    "انتخاب تراشه (CS) واسط را از روی آدرس برمی‌گزیند؛ دو خط انتخاب ثبات یکی از چهار ثبات آن را انتخاب می‌کنند. ثبات‌های داده بایت‌ها را حمل می‌کنند، ثبات کنترل فرمان‌ها را می‌گیرد و ثبات وضعیت پرچم‌ها را گزارش می‌دهد.",

  /* ── 6.2 Async transfer ──────────────────────────────────── */
  "Strobe · source-initiated": "Strobe · آغاز از مبدأ",
  "Strobe · destination-initiated": "Strobe · آغاز از مقصد",
  "Handshake · source-initiated": "دست‌دهی · آغاز از مبدأ",
  "Handshake · destination-initiated": "دست‌دهی · آغاز از مقصد",
  "strobe": "strobe",
  "valid": "معتبر",
  "accepted": "پذیرفته",
  "ready": "آماده",
  "data bus": "گذرگاه داده",
  "Source puts the data on the bus.": "مبدأ داده را روی گذرگاه می‌گذارد.",
  "After a short settling delay the source raises the strobe.": "پس از تأخیری کوتاه برای پایدارشدن، مبدأ strobe را فعال می‌کند.",
  "The destination copies the data when the strobe falls; the source drops the strobe.": "مقصد با لبهٔ پایین‌روندهٔ strobe داده را برمی‌دارد؛ مبدأ strobe را غیرفعال می‌کند.",
  "Source removes the data. It never learns whether anyone took it.": "مبدأ داده را برمی‌دارد. هرگز نمی‌فهمد کسی آن را گرفت یا نه.",
  "Destination raises the strobe to ask for data.": "مقصد برای درخواست داده strobe را فعال می‌کند.",
  "Source answers by putting the data on the bus.": "مبدأ با گذاشتن داده روی گذرگاه پاسخ می‌دهد.",
  "Destination copies the data and drops the strobe.": "مقصد داده را برمی‌دارد و strobe را غیرفعال می‌کند.",
  "Source removes the data, guessing that it was taken in time.": "مبدأ داده را برمی‌دارد، با این حدس که به‌موقع برداشته شده.",
  "Source raises data valid.": "مبدأ «داده معتبر» را فعال می‌کند.",
  "Destination takes the data and raises data accepted.": "مقصد داده را برمی‌دارد و «داده پذیرفته شد» را فعال می‌کند.",
  "Source sees the reply, drops data valid and removes the data.": "مبدأ پاسخ را می‌بیند، «داده معتبر» را غیرفعال می‌کند و داده را برمی‌دارد.",
  "Destination drops data accepted: ready for the next word.": "مقصد «داده پذیرفته شد» را غیرفعال می‌کند: آماده برای کلمهٔ بعد.",
  "Destination raises ready for data.": "مقصد «آمادهٔ داده» را فعال می‌کند.",
  "Source puts the data on the bus and raises data valid.": "مبدأ داده را روی گذرگاه می‌گذارد و «داده معتبر» را فعال می‌کند.",
  "Destination takes the data and drops ready for data.": "مقصد داده را برمی‌دارد و «آمادهٔ داده» را غیرفعال می‌کند.",
  "Source drops data valid and removes the data.": "مبدأ «داده معتبر» را غیرفعال می‌کند و داده را برمی‌دارد.",
  "One control line, but no reply: the source cannot tell if the destination was there, ready or fast enough. Typical of a CPU writing to memory (the strobe is the write signal).":
    "یک خط کنترل، اما بی‌پاسخ: مبدأ نمی‌داند مقصد حاضر، آماده یا به‌اندازهٔ کافی سریع بود یا نه. نمونهٔ رایجش نوشتن پردازنده در حافظه است (strobe همان سیگنال نوشتن است).",
  "Now the destination cannot tell whether the source ever put valid data on the bus. Typical of a CPU reading memory (the strobe is the read signal).":
    "حالا مقصد نمی‌داند مبدأ اصلاً دادهٔ معتبری روی گذرگاه گذاشت یا نه. نمونهٔ رایجش خواندن حافظه توسط پردازنده است (strobe همان سیگنال خواندن است).",
  "Every edge is answered by the other side, so both units know where the transfer stands. If a reply never comes, a timeout detects the failure.":
    "به هر لبه طرف مقابل پاسخ می‌دهد، پس هر دو واحد می‌دانند انتقال در چه مرحله‌ای است. اگر پاسخی نیاید، زمان‌سنج انقضا خرابی را تشخیص می‌دهد.",
  "The same four-edge dance, started by the receiver. Ready for data is simply data accepted turned upside down.":
    "همان رقص چهارلبه‌ای، این بار به آغاز گیرنده. «آمادهٔ داده» همان «داده پذیرفته شد» است که وارونه شده.",
  "Source unit": "واحد مبدأ",
  "Destination unit": "واحد مقصد",
  "step {k} / {n}": "گام {k} / {n}",
  "Destination is switched off": "مقصد خاموش است",
  "The source waits for a reply that never comes. After a time-out it reports an error instead of hanging forever.":
    "مبدأ منتظر پاسخی است که هرگز نمی‌آید. پس از انقضای زمان، به جای گیرکردن همیشگی خطا گزارش می‌کند.",
  "Press Step to start the transfer.": "برای شروع انتقال، «گام» را بزنید.",
  "The transfer “finished”, yet the data went nowhere and nobody noticed.": "انتقال «تمام شد»، اما داده به هیچ‌جا نرسید و کسی متوجه نشد.",

  /* ── 6.3 Serial frame ────────────────────────────────────── */
  "Asynchronous serial frame": "قاب سریال ناهمگام",
  "Character": "نویسه",
  "Stop bits": "بیت‌های توقف",
  "none": "هیچ",
  "start bit (0)": "بیت شروع (۰)",
  "data, LSB first": "داده، از کم‌ارزش‌ترین بیت",
  "parity bit": "بیت توازن",
  "stop bit (1)": "بیت توقف (۱)",
  "TxD": "TxD",
  "Baud rate": "نرخ باود",
  "Message length": "طول پیام",
  "{n} characters": "{n} نویسه",
  "bits per character": "بیت در هر نویسه",
  "{d} of them data": "{d} بیتش داده",
  "bit time": "زمان بیت",
  "characters / s": "نویسه در ثانیه",
  "whole message": "کل پیام",
  "efficiency {p}%": "بازدهی {p}٪",
  "The line rests at 1. A falling edge (start bit) wakes the receiver, which then samples each bit in its middle using its own clock; the stop bits guarantee a return to 1 before the next frame. Because each frame resynchronises the receiver, the two clocks only have to agree for about ten bits.":
    "خط در حالت سکون ۱ است. یک لبهٔ پایین‌رونده (بیت شروع) گیرنده را بیدار می‌کند و گیرنده با کلاک خودش هر بیت را در وسطش نمونه می‌گیرد؛ بیت‌های توقف بازگشت به ۱ را پیش از قاب بعدی تضمین می‌کنند. چون هر قاب گیرنده را دوباره هم‌گام می‌کند، دو کلاک فقط باید حدود ده بیت با هم هماهنگ بمانند.",

  /* ── 6.4 Modes of transfer ───────────────────────────────── */
  "Programmed I/O": "ورودی/خروجی برنامه‌ریزی‌شده",
  "Interrupt-initiated": "آغازشده با وقفه",
  "DMA · cycle stealing": "DMA · ربودن چرخه",
  "DMA · burst": "DMA · انفجاری",
  "The CPU loops on the status flag and moves every word itself. Simple, but it can do nothing else while the device is slow.":
    "پردازنده روی پرچم وضعیت حلقه می‌زند و هر کلمه را خودش جابه‌جا می‌کند. ساده است، اما تا دستگاه کند است کار دیگری از دستش برنمی‌آید.",
  "The CPU keeps running its program; the interface interrupts when a word is ready, and a short service routine moves it.":
    "پردازنده به اجرای برنامه‌اش ادامه می‌دهد؛ واسط وقتی کلمه‌ای آماده شد وقفه می‌دهد و یک روال سرویس کوتاه آن را جابه‌جا می‌کند.",
  "After the CPU programs the DMA controller, the controller borrows the bus for one memory cycle per word. One interrupt at the end.":
    "پس از آن‌که پردازنده کنترل‌گر DMA را برنامه‌ریزی کرد، کنترل‌گر برای هر کلمه یک چرخهٔ حافظه گذرگاه را قرض می‌گیرد. در پایان یک وقفه.",
  "The controller keeps the bus for the whole block, back to back. The CPU is locked off the bus for that stretch but loses no more cycles in total.":
    "کنترل‌گر گذرگاه را برای کل بلوک، پشت‌سرهم نگه می‌دارد. در آن بازه پردازنده از گذرگاه محروم است اما در مجموع چرخهٔ بیشتری از دست نمی‌دهد.",
  "words in the block": "کلمه در بلوک",
  "cycles between words": "چرخه بین کلمه‌ها",
  "cycles per interrupt": "چرخه در هر وقفه",
  "DMA set-up cycles": "چرخه‌های آماده‌سازی DMA",
  "CPU runs its own program": "پردازنده برنامهٔ خودش را اجرا می‌کند",
  "CPU busy with I/O": "پردازنده درگیر ورودی/خروجی",
  "bus lent to the DMA controller": "گذرگاه به کنترل‌گر DMA قرض داده شده",
  "bright cell = a word reaches memory · % = CPU time left for useful work": "خانهٔ روشن = رسیدن یک کلمه به حافظه · ٪ = وقت پردازنده برای کار مفید",
  "cycle": "چرخه",
  "cycle stealing": "ربودن چرخه",
  "burst": "انفجاری",
  "DMA controller at cycle {c}": "کنترل‌گر DMA در چرخهٔ {c}",
  "address register": "ثبات آدرس",
  "word count": "شمارندهٔ کلمه",
  "control": "کنترل",
  "interrupt": "وقفه",
  "Programmed I/O leaves the CPU {a}% of this window; DMA leaves {b}%. The slower the device compared with the CPU, the bigger the gap. During a DMA cycle the CPU raises bus grant (BG) in answer to bus request (BR) and floats its address and data lines.":
    "ورودی/خروجی برنامه‌ریزی‌شده {a}٪ این بازه را برای پردازنده باقی می‌گذارد؛ DMA ‏{b}٪. هرچه دستگاه نسبت به پردازنده کندتر باشد، فاصله بیشتر است. در چرخهٔ DMA پردازنده در پاسخ به درخواست گذرگاه (BR) اعطای گذرگاه (BG) را فعال می‌کند و خطوط آدرس و داده‌اش را رها می‌کند.",

  /* ── 6.5 Priority interrupt ──────────────────────────────── */
  "daisy chain": "زنجیرهٔ daisy",
  "parallel priority": "اولویت موازی",
  "interrupt enable flip-flop in the CPU": "فلیپ‌فلاپ فعال‌ساز وقفه در پردازنده",
  "VAD = {v} → {d}": "VAD = {v} ← {d}",
  "Disk": "دیسک",
  "Printer": "چاپگر",
  "Reader": "کارت‌خوان",
  "interrupt register": "ثبات وقفه",
  "mask register": "ثبات ماسک",
  "All devices share one interrupt line. The CPU's acknowledge enters the first device: a device that is not requesting passes it on (PO = PI), one that is requesting keeps it (PO = 0) and puts its vector address on the data bus. Priority is just position in the chain. Click RF to raise a request.":
    "همهٔ دستگاه‌ها یک خط وقفه را شریک‌اند. تصدیق پردازنده وارد نخستین دستگاه می‌شود: دستگاهی که درخواست ندارد آن را رد می‌کند (PO = PI) و دستگاهی که درخواست دارد نگهش می‌دارد (PO = 0) و آدرس برداری‌اش را روی گذرگاه داده می‌گذارد. اولویت فقط جایگاه در زنجیره است. برای ایجاد درخواست روی RF کلیک کنید.",
  "Each device has its own bit in the interrupt register; the mask register lets software switch individual devices off. A priority encoder turns the highest surviving request into two bits x y, which form part of the vector address, and IST = 1 tells the CPU an interrupt is pending.":
    "هر دستگاه بیت خودش را در ثبات وقفه دارد؛ ثبات ماسک به نرم‌افزار امکان خاموش‌کردن تک‌تک دستگاه‌ها را می‌دهد. انکودر اولویت بالاترین درخواستِ باقی‌مانده را به دو بیت x y تبدیل می‌کند که بخشی از آدرس برداری می‌شوند، و IST = 1 به پردازنده خبر می‌دهد وقفه‌ای در انتظار است.",

  /* ── 6.6 Bus arbitration ─────────────────────────────────── */
  "serial (daisy chain)": "سری (زنجیرهٔ daisy)",
  "parallel": "موازی",
  "polling": "سرکشی",
  "master {i}": "ارباب {i}",
  "Grant the bus": "اعطای گذرگاه",
  "rotating priority": "اولویت چرخشی",
  "the last winner drops to the lowest priority": "آخرین برنده به پایین‌ترین اولویت می‌رود",
  "Next grant: master {i}": "اعطای بعدی: ارباب {i}",
  "No master is requesting the bus.": "هیچ اربابی گذرگاه را درخواست نکرده.",
  "grants:": "اعطاها:",
  "poll count:": "شمارش سرکشی:",
  "One bus-grant line runs from master to master. The first one in line that wants the bus keeps the grant and blocks everyone after it, so the master nearest the arbiter always wins. Cheap, but low-priority masters can starve.":
    "یک خط اعطای گذرگاه از اربابی به ارباب دیگر می‌رود. نخستین اربابی در صف که گذرگاه را بخواهد اعطا را نگه می‌دارد و راه بقیه را می‌بندد، پس نزدیک‌ترین ارباب به داور همیشه برنده است. ارزان است، اما اربابان کم‌اولویت ممکن است گرسنه بمانند.",
  "Every master has its own request line into a priority encoder; a decoder sends the grant back on that master's own line. With rotating priority the winner moves to the back of the queue, so everyone is served in turn.":
    "هر ارباب خط درخواست خودش را به یک انکودر اولویت دارد؛ یک دیکدر اعطا را روی خط همان ارباب برمی‌گرداند. با اولویت چرخشی برنده به ته صف می‌رود، پس همه به نوبت سرویس می‌گیرند.",
  "The arbiter puts a count on a few poll lines. The master whose address matches and that wants the bus answers busy; otherwise the count moves on. Starting each round after the last winner makes polling fair, and the order is just a counter that software can change.":
    "داور شماره‌ای را روی چند خط سرکشی می‌گذارد. اربابی که آدرسش مطابق باشد و گذرگاه را بخواهد با «مشغول» پاسخ می‌دهد؛ وگرنه شمارش جلو می‌رود. شروع هر دور پس از آخرین برنده سرکشی را منصفانه می‌کند و ترتیب فقط شمارنده‌ای است که نرم‌افزار می‌تواند عوضش کند.",

  /* ── 6.7 Mano I/O ────────────────────────────────────────── */
  "I/O instructions and the interrupt cycle": "دستورهای ورودی/خروجی و چرخهٔ وقفه",
  "polling echo": "پژواک با سرکشی",
  "interrupt-driven input": "ورودی مبتنی بر وقفه",
  "return address": "آدرس بازگشت",
  "Interrupt cycle ▸": "چرخهٔ وقفه ▸",
  "key": "کلید",
  "Press the key": "کلید را بزن",
  "printer online": "چاپگر روشن",
  "printer:": "چاپگر:",
  "Step through the program, then press the key and watch the flags.": "برنامه را گام‌به‌گام اجرا کنید، بعد کلید را بزنید و پرچم‌ها را تماشا کنید.",
  "R = 1: instead of fetching the next instruction, the CPU runs the interrupt cycle.": "R = 1: پردازنده به جای واکشی دستور بعدی، چرخهٔ وقفه را اجرا می‌کند.",
  "SKI and SKO skip the next instruction when their flag is 1, so each two-instruction loop waits for the device. INP copies INPR into AC and clears FGI; OUT copies AC into OUTR and clears FGO until the printer finishes. Most of the time is spent spinning.":
    "SKI و SKO وقتی پرچمشان ۱ باشد از دستور بعدی می‌پرند، پس هر حلقهٔ دودستوری منتظر دستگاه می‌ماند. INP محتوای INPR را در AC می‌ریزد و FGI را صفر می‌کند؛ OUT محتوای AC را در OUTR می‌ریزد و FGO را تا پایان کار چاپگر صفر می‌کند. بیشتر وقت به چرخیدن در حلقه می‌گذرد.",
  "ION sets IEN. When an instruction ends with IEN = 1 and a flag set, R becomes 1 and the interrupt cycle stores PC in word 0, jumps to word 1 and clears IEN. The service routine saves AC, reads the key, restores AC, turns interrupts back on and returns with BUN 0 I. COUNT is now {c}: the main program keeps working between keys. Put the printer online to see why every device needs its own mask: FGO stays 1 and interrupts never stop.":
    "ION بیت IEN را یک می‌کند. وقتی دستوری با IEN = 1 و یک پرچم فعال تمام شود، R یک می‌شود و چرخهٔ وقفه PC را در کلمهٔ ۰ ذخیره می‌کند، به کلمهٔ ۱ می‌پرد و IEN را صفر می‌کند. روال سرویس AC را ذخیره می‌کند، کلید را می‌خواند، AC را بازمی‌گرداند، وقفه‌ها را دوباره روشن می‌کند و با BUN 0 I برمی‌گردد. COUNT اکنون {c} است: برنامهٔ اصلی بین کلیدها به کارش ادامه می‌دهد. چاپگر را روشن کنید تا ببینید چرا هر دستگاه ماسک خودش را لازم دارد: FGO یک می‌ماند و وقفه‌ها هرگز تمام نمی‌شوند.",
  "key typed? then skip": "کلیدی زده شد؟ پس بپر",
  "no: keep polling": "نه: به سرکشی ادامه بده",
  "printer ready? then skip": "چاپگر آماده است؟ پس بپر",
  "next character": "نویسهٔ بعدی",
  "interrupt vector → service routine": "بردار وقفه ← روال سرویس",
  "enable interrupts": "فعال‌کردن وقفه‌ها",
  "main: AC ← COUNT": "اصلی: AC ← COUNT",
  "loop": "حلقه",
  "save AC": "ذخیرهٔ AC",
  "was it the keyboard?": "صفحه‌کلید بود؟",
  "no: skip input": "نه: از ورودی بگذر",
  "restore AC": "بازگرداندن AC",
  "re-enable interrupts": "فعال‌کردن دوبارهٔ وقفه‌ها",
  "return: PC ← M[0]": "بازگشت: PC ← M[0]",

  /* ── 6.8 IOP ─────────────────────────────────────────────── */
  "CPU and I/O processor": "پردازنده و پردازندهٔ ورودی/خروجی",
  "CPU": "پردازنده",
  "IOP": "IOP",
  "CPU sends a test I/O instruction: is the path to the device free?": "پردازنده دستور آزمون I/O را می‌فرستد: مسیر تا دستگاه آزاد است؟",
  "IOP writes its status word into a fixed memory location.": "IOP کلمهٔ وضعیتش را در خانهٔ ثابتی از حافظه می‌نویسد.",
  "CPU reads the status word. All clear, so it sends start I/O with the address of the I/O program in memory.": "پردازنده کلمهٔ وضعیت را می‌خواند. همه‌چیز درست است، پس دستور شروع I/O را همراه با آدرس برنامهٔ I/O در حافظه می‌فرستد.",
  "CPU goes back to its own programs. From here on it is free.": "پردازنده به برنامه‌های خودش برمی‌گردد. از این‌جا به بعد آزاد است.",
  "IOP fetches command word 1 and moves the block between device and memory, stealing memory cycles.": "IOP کلمهٔ فرمان ۱ را واکشی می‌کند و با ربودن چرخه‌های حافظه، بلوک را بین دستگاه و حافظه جابه‌جا می‌کند.",
  "Command word 1 asked to chain, so the IOP goes straight on to command word 2.": "کلمهٔ فرمان ۱ زنجیره‌سازی خواسته بود، پس IOP مستقیم سراغ کلمهٔ فرمان ۲ می‌رود.",
  "Command word 3 copies the data to tape; this is the last command.": "کلمهٔ فرمان ۳ داده را روی نوار کپی می‌کند؛ این آخرین فرمان است.",
  "IOP requests an interrupt and stores a status word describing how the transfer went.": "IOP وقفه درخواست می‌کند و کلمهٔ وضعیتی دربارهٔ نتیجهٔ انتقال ذخیره می‌کند.",
  "CPU answers the interrupt, reads the status word and checks for errors. One request, three transfers.": "پردازنده به وقفه پاسخ می‌دهد، کلمهٔ وضعیت را می‌خواند و خطاها را بررسی می‌کند. یک درخواست، سه انتقال.",
  "operation": "عمل",
  "device": "دستگاه",
  "memory address": "آدرس حافظه",
  "chain": "زنجیره",
  "A DMA controller moves one block and then needs the CPU again. An I/O processor (a channel) is a small processor of its own: it fetches and runs a list of command words from memory, so the CPU only starts the job and checks the result.":
    "کنترل‌گر DMA یک بلوک را جابه‌جا می‌کند و دوباره به پردازنده نیاز دارد. پردازندهٔ ورودی/خروجی (کانال داده) خودش پردازنده‌ای کوچک است: فهرستی از کلمه‌های فرمان را از حافظه واکشی و اجرا می‌کند، پس پردازنده فقط کار را شروع و نتیجه را بررسی می‌کند.",

  /* ── 6.9 Link protocols ──────────────────────────────────── */
  "bit-oriented": "بیت‌گرا",
  "character-oriented": "نویسه‌گرا",
  "received": "دریافتی",
  "A bit-oriented frame (HDLC, SDLC) starts and ends with the flag 01111110. To keep the flag unique, the sender inserts a 0 after every five 1s in the data ({n} inserted here, in red) and the receiver removes it. Any bit pattern can be sent, at a cost of at most one bit in six.":
    "قاب بیت‌گرا (HDLC، SDLC) با پرچم 01111110 شروع و تمام می‌شود. برای یکتا ماندن پرچم، فرستنده پس از هر پنج ۱ در داده یک ۰ درج می‌کند (این‌جا {n} درج، به رنگ قرمز) و گیرنده آن را حذف می‌کند. هر الگوی بیتی قابل ارسال است، با هزینهٔ حداکثر یک بیت از هر شش بیت.",
  "Fields inside a real frame: address, control, data, and a CRC check.": "فیلدهای درون یک قاب واقعی: آدرس، کنترل، داده و بررسی CRC.",
  "A character-oriented protocol frames text with control characters: SYN characters let the receiver lock onto character boundaries, SOH starts the header, STX and ETX bracket the text, and the block check character (here the XOR of the text bytes) catches errors. The weakness: the text itself must never contain ETX, so binary data needs extra escape characters.":
    "پروتکل نویسه‌گرا متن را با نویسه‌های کنترلی قاب می‌کند: نویسه‌های SYN به گیرنده کمک می‌کنند مرز نویسه‌ها را پیدا کند، SOH سرآیند را آغاز می‌کند، STX و ETX متن را در میان می‌گیرند و نویسهٔ بررسی بلوک (این‌جا XOR بایت‌های متن) خطاها را می‌گیرد. نقطه‌ضعف: خود متن هرگز نباید ETX داشته باشد، پس دادهٔ دودویی به نویسه‌های گریز اضافه نیاز دارد.",
};
