import type { ReactNode } from "react";

/** Farsi strings for the new Logic (01) and Digital Design (02) sections. Keys are the exact English strings used in the components. */
export const FA_EXT_LOGIC: Record<string, ReactNode> = {
  /* ── Logic 01: section leads ─────────────────────────── */
  "Signed numbers & complements": "اعداد علامت‌دار و متمم‌ها",
  "A bit pattern has no sign of its own — the sign is a convention. Compare the four common readings of one pattern, subtract by adding a complement in any base, and watch the four status flags an ALU raises after every add.":
    "یک الگوی بیتی به‌خودیِ خود علامت ندارد — علامت یک قرارداد است. چهار خوانش رایج از یک الگو را مقایسه کنید، در هر مبنایی با جمع کردن متمم تفریق کنید و چهار پرچم وضعیتی را ببینید که ALU پس از هر جمع تنظیم می‌کند.",
  "Binary codes & error detection": "کدهای دودویی و آشکارسازی خطا",
  "Not every bit pattern is a binary number. Decimal codes store one digit per four bits, Gray code changes one bit per step, and parity and Hamming codes add redundant bits so a receiver can spot — or even repair — a flipped bit.":
    "هر الگوی بیتی یک عدد دودویی نیست. کدهای دهدهی هر رقم را در چهار بیت نگه می‌دارند، کد گری در هر گام فقط یک بیت را عوض می‌کند و کدهای توازن و همینگ بیت‌های اضافه می‌افزایند تا گیرنده بیتِ وارونه‌شده را پیدا — یا حتی اصلاح — کند.",
  "Floating point: IEEE-754": "ممیز شناور: IEEE-754",
  "Fixed-point numbers waste their bits on either very large or very small values. Floating point stores a sign, an exponent and a fraction, like scientific notation in base 2. Click any bit, or type a decimal and see where rounding bites.":
    "اعداد ممیز ثابت بیت‌هایشان را یا برای مقادیر خیلی بزرگ هدر می‌دهند یا برای مقادیر خیلی کوچک. ممیز شناور یک علامت، یک نما و یک کسر نگه می‌دارد — مثل نماد علمی در مبنای ۲. روی هر بیت کلیک کنید یا یک عدد دهدهی بنویسید و ببینید گرد کردن کجا اثر می‌گذارد.",
  "Dividing in hardware": "تقسیم در سخت‌افزار",
  "Division is long division in base 2: shift the remainder left, try subtracting the divisor, and the success or failure of each try is the next quotient bit. Restoring division undoes a failed try; non-restoring division lets the next cycle fix it.":
    "تقسیم همان تقسیم طولانی در مبنای ۲ است: باقی‌مانده را به چپ شیفت بده، تفریق مقسوم‌علیه را امتحان کن؛ موفقیت یا شکست هر تلاش، بیت بعدی خارج‌قسمت است. تقسیم بازیابی‌دار تلاش ناموفق را برمی‌گرداند؛ تقسیم بدون بازیابی اجازه می‌دهد چرخهٔ بعد آن را جبران کند.",

  /* ── Signed.tsx ──────────────────────────────────────── */
  "Signed representations": "نمایش‌های علامت‌دار",
  "Complement subtraction": "تفریق با متمم",
  "N Z C V flags": "پرچم‌های N Z C V",
  "Same bits, four meanings": "بیت‌های یکسان، چهار معنا",
  "Sign-magnitude": "علامت-مقدار",
  "1's complement": "متمم ۱",
  "2's complement": "متمم ۲",
  "every bit has a positive weight": "همهٔ بیت‌ها وزن مثبت دارند",
  "MSB is the sign, the rest is the size": "MSB علامت است و بقیه اندازه",
  "negative = every bit flipped": "منفی = همهٔ بیت‌ها وارونه",
  "negative = flip and add 1; MSB weighs −2ⁿ⁻¹": "منفی = وارونه کن و ۱ اضافه کن؛ وزن MSB برابر −2ⁿ⁻¹ است",
  "{n} bits": "{n} بیت",
  "Flip all (1's comp.)": "وارونه‌سازی همه (متمم ۱)",
  "Flip + 1 (2's comp.)": "وارونه + ۱ (متمم ۲)",
  "System": "سیستم",
  "Value": "مقدار",
  "Range": "بازه",
  "Zeros": "صفرها",
  "Rule": "قاعده",
  "Set only the MSB to see the three signed systems disagree most: sign-magnitude and 1's complement read it as a negative zero or −(2ⁿ⁻¹−1), while 2's complement reads it as the most negative number, which has no positive partner.":
    "فقط MSB را یک کنید تا ببینید سه سیستم علامت‌دار بیشترین اختلاف را دارند: علامت-مقدار و متمم ۱ آن را صفر منفی یا −(2ⁿ⁻¹−1) می‌خوانند، اما متمم ۲ آن را منفی‌ترین عدد می‌خواند که جفت مثبتی ندارد.",
  "{r}'s complement of N": "متمم {r} عدد N",
  "each digit → (r−1) − digit": "هر رقم ← (r−1) منهای رقم",
  "(r−1)'s complement + 1": "متمم (r−1) به‌علاوهٔ ۱",
  "M + complement": "M + متمم",
  "End carry → M ≥ N. Add the carry back into the lowest digit (end-around carry).": "رقم نقلی پایانی ← M ≥ N. نقلی را دوباره به کم‌ارزش‌ترین رقم اضافه کنید (نقلی چرخشی).",
  "End carry → M ≥ N. Drop the carry; what is left is the answer.": "رقم نقلی پایانی ← M ≥ N. نقلی را دور بریزید؛ آنچه می‌ماند جواب است.",
  "No end carry → M < N. The answer is negative: take the (r−1)'s complement of the sum.": "بدون نقلی پایانی ← M < N. جواب منفی است: متمم (r−1) حاصل‌جمع را بگیرید.",
  "No end carry → M < N. The answer is negative: take the r's complement of the sum.": "بدون نقلی پایانی ← M < N. جواب منفی است: متمم r حاصل‌جمع را بگیرید.",
  "Subtract by adding a complement — any base": "تفریق با جمع کردن متمم — در هر مبنا",
  "Base r": "مبنای r",
  "Digits n": "تعداد ارقام n",
  "r's complement": "متمم r",
  "(r−1)'s complement": "متمم (r−1)",
  "Check: {m} − {n} = {d} in decimal.": "بررسی: در دهدهی ‎{m} − {n} = {d}‎.",
  "result's MSB — negative if read as signed": "MSB حاصل — اگر علامت‌دار خوانده شود یعنی منفی",
  "every result bit is 0": "همهٔ بیت‌های حاصل ۰ هستند",
  "carry out of the MSB; for A − B, C = 1 means no borrow (A ≥ B unsigned)": "نقلی خروجی از MSB؛ در A − B، ‏C = 1 یعنی قرضی نبوده (A ≥ B بی‌علامت)",
  "carry out of the MSB — unsigned overflow": "نقلی خروجی از MSB — سرریز بی‌علامت",
  "both operands share a sign the result lacks — signed overflow": "هر دو عملوند هم‌علامت‌اند ولی حاصل نه — سرریز علامت‌دار",
  "Status flags after an 8-bit add or subtract": "پرچم‌های وضعیت پس از جمع یا تفریق ۸ بیتی",
  "unsigned {u} · signed {s}": "بی‌علامت {u} · علامت‌دار {s}",
  "One adder, many meanings": "یک جمع‌کننده، چند معنا",
  "The hardware never knows which reading you intend. It adds bit patterns and raises all four flags; the program then checks C for unsigned results and V for signed ones.":
    "سخت‌افزار هرگز نمی‌داند منظور شما کدام خوانش است. فقط الگوهای بیتی را جمع می‌کند و هر چهار پرچم را تنظیم می‌کند؛ سپس برنامه برای نتایج بی‌علامت C و برای نتایج علامت‌دار V را بررسی می‌کند.",

  /* ── Codes.tsx ───────────────────────────────────────── */
  "8421 (BCD)": "8421 (BCD)",
  "Excess-3": "افزونی ۳",
  "weights 8-4-2-1; codes 1010–1111 are unused": "وزن‌های 8-4-2-1؛ کدهای 1010 تا 1111 استفاده نمی‌شوند",
  "weights 2-4-2-1; self-complementing — flip the bits of d to get 9 − d": "وزن‌های 2-4-2-1؛ خودمتمم — بیت‌های d را وارونه کنید تا 9 − d به دست آید",
  "8421 code of d + 3; also self-complementing, and never all zeros": "کد 8421 عدد d + 3؛ آن هم خودمتمم است و هیچ‌وقت تمام‌صفر نمی‌شود",
  "Decimal digits in four bits": "ارقام دهدهی در چهار بیت",
  "Decimal number": "عدد دهدهی",
  "BCD spends more bits than plain binary but converts to and from decimal display digits with no division at all — calculators, clocks and meters use it for exactly that reason.":
    "BCD بیت بیشتری از دودویی ساده مصرف می‌کند، اما بدون هیچ تقسیمی به ارقام نمایشگر دهدهی تبدیل می‌شود و برعکس — ماشین‌حساب‌ها، ساعت‌ها و نمایشگرهای اندازه‌گیری دقیقاً به همین دلیل از آن استفاده می‌کنند.",
  "Gray code — one bit changes per step": "کد گری — در هر گام فقط یک بیت عوض می‌شود",
  "Gray": "گری",
  "Next step {a} → {b}: binary flips {nb} bit(s), Gray flips {ng}.": "گام بعد {a} ← {b}: در دودویی {nb} بیت و در گری {ng} بیت عوض می‌شود.",
  "Binary → Gray: g = b ⊕ (b ≫ 1), so each Gray bit is the XOR of two neighbouring binary bits. Gray → binary runs the XOR from the MSB down. Shaft encoders and K-map axes use Gray order so that a reading caught mid-change is off by at most one step.":
    "دودویی ← گری: g = b ⊕ (b ≫ 1)، پس هر بیت گری XOR دو بیت مجاور دودویی است. گری ← دودویی، XOR را از MSB به پایین اجرا می‌کند. انکودرهای محور و محورهای نقشهٔ کارنو از ترتیب گری استفاده می‌کنند تا خواندنی که وسط تغییر انجام شود حداکثر یک گام خطا داشته باشد.",
  "Parity — detect a single flipped bit": "توازن — آشکارسازی یک بیت وارونه",
  "even": "زوج",
  "odd": "فرد",
  "Data (7 bits)": "داده (۷ بیت)",
  "Received": "دریافتی",
  "checker = 1 → error detected": "بررسی‌کننده = ۱ ← خطا آشکار شد",
  "checker = 0 → an even number of flips slips through": "بررسی‌کننده = ۰ ← تعداد زوجی خطا از دست می‌رود",
  "checker = 0 → looks fine": "بررسی‌کننده = ۰ ← سالم به نظر می‌رسد",
  "Click bits in the received word to inject noise. The generator and the checker are the same XOR tree: XOR all data bits to get P (inverted for odd parity), XOR every received bit to check. One bit of overhead catches any odd number of errors, but cannot say which bit broke.":
    "روی بیت‌های کلمهٔ دریافتی کلیک کنید تا نویز تزریق شود. مولد و بررسی‌کننده همان درخت XOR هستند: XOR همهٔ بیت‌های داده P را می‌دهد (برای توازن فرد وارونه)، و XOR همهٔ بیت‌های دریافتی بررسی را انجام می‌دهد. یک بیت سربار هر تعداد فرد خطا را آشکار می‌کند، اما نمی‌گوید کدام بیت خراب شده است.",
  "Hamming (7,4) — locate and fix one error": "همینگ (7,4) — پیدا کردن و اصلاح یک خطا",
  "Data d₁d₂d₃d₄": "داده d₁d₂d₃d₄",
  "Parity bits sit at the power-of-two positions 1, 2, 4; data fills 3, 5, 6, 7.": "بیت‌های توازن در مکان‌های توان ۲ یعنی ۱، ۲ و ۴ هستند؛ داده مکان‌های ۳، ۵، ۶ و ۷ را پر می‌کند.",
  "Received word — click a bit to flip it": "کلمهٔ دریافتی — برای وارونه کردن روی یک بیت کلیک کنید",
  "positions whose number has the {p} bit set": "مکان‌هایی که در شماره‌شان بیت {p} یک است",
  "Syndrome C₄C₂C₁": "سندروم C₄C₂C₁",
  "bit {p} is wrong — flip it back; data = {d}": "بیت {p} اشتباه است — برگردانید؛ داده = {d}",
  "syndrome 0 — no single-bit error": "سندروم ۰ — خطای تک‌بیتی وجود ندارد",
  "Each check bit covers the positions whose binary number contains it, so a flip at position k fails exactly the checks that spell k in binary. Two flips give a wrong, non-zero syndrome — adding one overall parity bit (SEC-DED) tells that case apart.":
    "هر بیت بررسی مکان‌هایی را پوشش می‌دهد که شمارهٔ دودویی‌شان آن را دارد؛ پس وارونه شدن مکان k دقیقاً همان بررسی‌هایی را خراب می‌کند که k را به دودویی می‌سازند. دو خطا سندرومی غیرصفر و اشتباه می‌دهد — افزودن یک بیت توازن کلی (SEC-DED) این حالت را تشخیص می‌دهد.",
  "BCD, 2421, excess-3": "BCD، ‏2421، افزونی ۳",
  "Gray code": "کد گری",
  "Parity": "توازن",
  "Hamming code": "کد همینگ",

  /* ── Float.tsx ───────────────────────────────────────── */
  "max": "بیشینه",
  "min normal": "کمینهٔ نرمال",
  "min subnormal": "کمینهٔ زیرنرمال",
  "zero (exponent and fraction all 0)": "صفر (نما و کسر همه ۰)",
  "subnormal — exponent field 0, no hidden 1, exponent fixed at 1 − bias": "زیرنرمال — میدان نما ۰، بدون ۱ پنهان، نما ثابت روی 1 − بایاس",
  "normal — hidden leading 1": "نرمال — ۱ ابتدایی پنهان",
  "infinity (exponent all 1s, fraction 0)": "بی‌نهایت (نما همه ۱، کسر ۰)",
  "NaN — not a number (exponent all 1s, fraction ≠ 0)": "NaN — عدد نیست (نما همه ۱، کسر ≠ ۰)",
  "IEEE-754 bit editor": "ویرایشگر بیتی IEEE-754",
  "half · 16-bit": "نیم‌دقت · ۱۶ بیتی",
  "single · 32-bit": "تک‌دقت · ۳۲ بیتی",
  "Sign": "علامت",
  "Exponent": "نما",
  "Fraction": "کسر",
  "bit = {b}": "بیت = {b}",
  "stored {e} − bias {b} = {u}": "ذخیره‌شده {e} − بایاس {b} = {u}",
  "bias = {b}": "بایاس = {b}",
  "{n} bits after the binary point": "{n} بیت پس از ممیز دودویی",
  "{x} is not exactly representable: stored value is off by {e}% (rounded to nearest, ties to even).": "{x} دقیقاً قابل نمایش نیست: مقدار ذخیره‌شده {e}٪ اختلاف دارد (گرد به نزدیک‌ترین، در تساوی به زوج).",
  "Normalization": "نرمال‌سازی",
  "Every normal number is shifted until its binary point sits just after the first 1, so that 1 never needs storing — a free extra bit of precision. The exponent is stored with a bias (15 for half, 127 for single) so that bigger exponents compare as bigger unsigned integers. The all-0 and all-1 exponent fields are reserved: zeros and subnormals fill the gap near 0, infinities and NaN catch overflow and invalid results.":
    "هر عدد نرمال آن‌قدر شیفت داده می‌شود تا ممیز دودویی درست بعد از اولین ۱ قرار گیرد؛ پس آن ۱ هرگز ذخیره نمی‌شود — یک بیت دقت اضافهٔ رایگان. نما با بایاس ذخیره می‌شود (۱۵ برای نیم‌دقت، ۱۲۷ برای تک‌دقت) تا نماهای بزرگ‌تر مثل اعداد بی‌علامت بزرگ‌تر مقایسه شوند. میدان‌های نمای تمام‌صفر و تمام‌یک رزرو شده‌اند: صفرها و زیرنرمال‌ها فاصلهٔ نزدیک صفر را پر می‌کنند و بی‌نهایت‌ها و NaN سرریز و نتایج نامعتبر را می‌گیرند.",

  /* ── Divide.tsx ──────────────────────────────────────── */
  "Unsigned division, one quotient bit per cycle": "تقسیم بی‌علامت، یک بیت خارج‌قسمت در هر چرخه",
  "Restoring": "بازیابی‌دار",
  "Non-restoring": "بدون بازیابی",
  "Dividend Q": "مقسوم Q",
  "Divisor M": "مقسوم‌علیه M",
  "{n}-bit operands; A has one extra bit for the sign.": "عملوندهای {n} بیتی؛ A یک بیت اضافه برای علامت دارد.",
  "A ended negative, so one last A ← A + M turns it into the true remainder.": "A منفی تمام شد، پس یک A ← A + M پایانی آن را به باقی‌ماندهٔ درست تبدیل می‌کند.",
  "Done: the quotient is in Q, the remainder in A.": "تمام: خارج‌قسمت در Q و باقی‌مانده در A است.",
  "Next: A is negative after the last cycle — add M once to correct the remainder.": "بعدی: A پس از آخرین چرخه منفی است — یک بار M را اضافه کنید تا باقی‌مانده اصلاح شود.",
  "Next: shift A‖Q left, then A ← A − M. If A goes negative, add M back (restore) and set Q₀ = 0; otherwise Q₀ = 1.": "بعدی: A‖Q را به چپ شیفت بده، سپس A ← A − M. اگر A منفی شد، M را برگردان (بازیابی) و Q₀ = 0؛ وگرنه Q₀ = 1.",
  "Next: A ≥ 0, so shift A‖Q left and subtract M. Q₀ = 1 if the new A ≥ 0.": "بعدی: A ≥ 0 است، پس A‖Q را به چپ شیفت بده و M را کم کن. اگر A جدید ≥ 0 باشد Q₀ = 1.",
  "Next: A < 0, so shift A‖Q left and add M instead of restoring. Q₀ = 1 if the new A ≥ 0.": "بعدی: A < 0 است، پس A‖Q را به چپ شیفت بده و به‌جای بازیابی M را اضافه کن. اگر A جدید ≥ 0 باشد Q₀ = 1.",
  "Quotient": "خارج‌قسمت",
  "Remainder": "باقی‌مانده",
  "{x} ÷ {m} = {q}": "‎{x} ÷ {m} = {q}",
  "{x} mod {m} = {r}": "‎{x} mod {m} = {r}",
  "↺ marks a restore: the subtraction went negative, so M was added straight back. That extra add is what non-restoring removes — a negative A is fixed by adding M in the next cycle instead, because 2(A + M) − M = 2A + M.":
    "↺ نشانهٔ بازیابی است: تفریق منفی شد، پس M بلافاصله برگردانده شد. همین جمع اضافه است که روش بدون بازیابی حذف می‌کند — A منفی در چرخهٔ بعد با جمع M اصلاح می‌شود، چون 2(A + M) − M = 2A + M.",
  "No cycle ever restores; the sign of A just picks add or subtract for the next cycle. Exactly one add or subtract per bit, plus at most one correction at the end.":
    "هیچ چرخه‌ای بازیابی نمی‌کند؛ علامت A فقط جمع یا تفریق چرخهٔ بعد را انتخاب می‌کند. دقیقاً یک جمع یا تفریق برای هر بیت، به‌علاوهٔ حداکثر یک اصلاح در پایان.",

  /* ── ShiftAdd.tsx / Booth tabs ───────────────────────── */
  "Shift-and-add — unsigned multiplication": "جمع و شیفت — ضرب بی‌علامت",
  "Done — 4 cycles. The 8-bit product is in A‖Q.": "تمام — ۴ چرخه. حاصل‌ضرب ۸ بیتی در A‖Q است.",
  "Next: Q₀ = 1 → C‖A ← A + B, then shift C‖A‖Q right.": "بعدی: Q₀ = 1 ← C‖A ← A + B، سپس C‖A‖Q را به راست شیفت بده.",
  "Next: Q₀ = 0 → skip the add, just shift C‖A‖Q right.": "بعدی: Q₀ = 0 ← جمع را رد کن و فقط C‖A‖Q را به راست شیفت بده.",
  "{b} × {q} = {p}": "‎{b} × {q} = {p}",
  "Instead of shifting B left as on paper, the hardware shifts the partial product right: the low product bits drop into Q as the multiplier bits leave it, so one n-bit adder and one double-length register do the whole job. C catches the adder's carry so nothing is lost in the shift.":
    "به‌جای شیفت دادن B به چپ مثل روی کاغذ، سخت‌افزار حاصل‌ضرب جزئی را به راست شیفت می‌دهد: بیت‌های پایین حاصل‌ضرب همزمان با خروج بیت‌های مضروب‌فیه وارد Q می‌شوند؛ پس یک جمع‌کنندهٔ n بیتی و یک ثبات دوطول کل کار را انجام می‌دهند. C نقلی جمع‌کننده را نگه می‌دارد تا در شیفت چیزی گم نشود.",
  "Shift-and-add (unsigned)": "جمع و شیفت (بی‌علامت)",
  "Booth (signed)": "بوث (علامت‌دار)",

  /* ── Adders.tsx tabs + AdderVariants.tsx ─────────────── */
  "Adder-subtractor": "جمع‌کننده-تفریق‌کننده",
  "Carry-lookahead": "پیش‌بینی نقلی",
  "BCD adder": "جمع‌کنندهٔ BCD",
  "Subtractor & comparator": "تفریق‌کننده و مقایسه‌گر",
  "One XOR per bit turns the adder into a subtractor.": "یک XOR برای هر بیت، جمع‌کننده را به تفریق‌کننده تبدیل می‌کند.",
  "Compute every carry at once instead of waiting for it to ripple.": "همهٔ نقلی‌ها را یک‌جا محاسبه کن، به‌جای منتظر ماندن برای انتشار موجی.",
  "Decimal digits, added in binary and corrected.": "ارقام دهدهی، جمع‌شده به دودویی و سپس اصلاح‌شده.",
  "Borrow instead of carry; then compare two numbers bit by bit.": "قرضی به‌جای نقلی؛ سپس مقایسهٔ بیت‌به‌بیت دو عدد.",
  "4-bit adder-subtractor": "جمع‌کننده-تفریق‌کنندهٔ ۴ بیتی",
  "M = 1 · subtract": "M = 1 · تفریق",
  "M = 0 · add": "M = 0 · جمع",
  "1 = no borrow (A ≥ B unsigned)": "۱ = بدون قرضی (A ≥ B بی‌علامت)",
  "unsigned carry-out": "نقلی خروجی بی‌علامت",
  "signed overflow — true answer {x}": "سرریز علامت‌دار — جواب واقعی {x}",
  "no signed overflow": "بدون سرریز علامت‌دار",
  "One control line does it all: B ⊕ 0 = B and B ⊕ 1 = B′, so with M = 1 each XOR gate inverts its B bit (the 1's complement) and the same M entering as the first carry adds the final 1 — A + B′ + 1 = A − B in 2's complement.":
    "یک خط کنترل همهٔ کار را می‌کند: B ⊕ 0 = B و B ⊕ 1 = B′؛ پس با M = 1 هر گیت XOR بیت B خود را وارونه می‌کند (متمم ۱) و همان M که به‌عنوان نقلی اول وارد می‌شود، ۱ پایانی را اضافه می‌کند — A + B′ + 1 = A − B در متمم ۲.",
  "Ripple carry": "نقلی موجی",
  "4-bit CLA blocks, rippling": "بلوک‌های CLA چهاربیتی، به‌صورت موجی",
  "One-level lookahead": "پیش‌بینی تک‌سطحی",
  "Carry-lookahead — every carry in two gate levels": "پیش‌بینی نقلی — هر نقلی در دو سطح گیت",
  "Generate: this stage makes a carry on its own. Propagate: it passes an incoming carry along. Expanding Cᵢ₊₁ = Gᵢ + PᵢCᵢ gives every carry as one AND-OR straight from the inputs — the lit term is the one producing the carry.":
    "تولید (G): این طبقه خودش نقلی می‌سازد. انتشار (P): نقلی ورودی را عبور می‌دهد. با بسط Cᵢ₊₁ = Gᵢ + PᵢCᵢ هر نقلی به یک AND-OR مستقیم از ورودی‌ها تبدیل می‌شود — جملهٔ روشن همان جمله‌ای است که نقلی را تولید می‌کند.",
  "Adder width (bits)": "عرض جمع‌کننده (بیت)",
  "Gate levels to the last sum bit (AND-OR = 2 levels, XOR = 1). The one-level design needs AND gates with up to {f} inputs at this width, so real adders use 4-bit lookahead groups and a second lookahead level over the group P and G signals.":
    "تعداد سطح گیت تا آخرین بیت جمع (AND-OR = ۲ سطح، XOR = ۱). طرح تک‌سطحی در این عرض به گیت‌های AND با حداکثر {f} ورودی نیاز دارد؛ برای همین جمع‌کننده‌های واقعی از گروه‌های پیش‌بینی ۴ بیتی و یک سطح دوم پیش‌بینی روی سیگنال‌های P و G گروه‌ها استفاده می‌کنند.",
  "BCD adder — add in binary, correct by 6": "جمع‌کنندهٔ BCD — جمع دودویی، اصلاح با ۶",
  "Digit A": "رقم A",
  "Digit B": "رقم B",
  "carry in = {c}": "نقلی ورودی = {c}",
  "The binary sum is above 9, so it is not a valid BCD digit. Adding 6 skips the six unused codes 1010–1111: the low four bits become the right digit and the carry goes to the next decade.":
    "حاصل‌جمع دودویی از ۹ بیشتر است، پس رقم BCD معتبری نیست. افزودن ۶ از شش کد بلااستفادهٔ 1010 تا 1111 می‌پرد: چهار بیت پایین رقم درست می‌شوند و نقلی به دهگان بعدی می‌رود.",
  "The binary sum is 9 or less — already a valid BCD digit, so the second adder adds 0.": "حاصل‌جمع دودویی ۹ یا کمتر است — از قبل رقم BCD معتبر است، پس جمع‌کنندهٔ دوم ۰ اضافه می‌کند.",
  "A second 4-bit adder adds 0110 when Cout = 1. Chain one such stage per decimal digit.": "یک جمع‌کنندهٔ ۴ بیتی دوم وقتی Cout = 1 باشد 0110 اضافه می‌کند. برای هر رقم دهدهی یکی از این طبقه‌ها را زنجیر کنید.",
  "Full subtractor": "تفریق‌کنندهٔ کامل",
  "Same difference bit as the full adder's sum; the borrow is the carry with x complemented. In practice designers skip it and use the adder-subtractor instead.":
    "بیت تفاضل همان بیت جمع در جمع‌کنندهٔ کامل است؛ قرضی همان نقلی با x متمم‌شده است. در عمل طراحان از آن صرف‌نظر می‌کنند و جمع‌کننده-تفریق‌کننده را به کار می‌برند.",
  "4-bit magnitude comparator": "مقایسه‌گر اندازهٔ ۴ بیتی",
  "Scan from the MSB: the first position where the bits differ decides. Each term says “all higher bits equal, and here A has the 1” (or B has it). The lit term is the deciding position.":
    "از MSB شروع کنید: اولین مکانی که بیت‌ها فرق دارند تصمیم می‌گیرد. هر جمله می‌گوید «همهٔ بیت‌های بالاتر برابرند و این‌جا A مقدار ۱ را دارد» (یا B). جملهٔ روشن همان مکان تعیین‌کننده است.",

  /* ── Digital 02: section leads ───────────────────────── */
  "Universal gates & two-level forms": "گیت‌های جامع و فرم‌های دوسطحی",
  "A minimal sum of products is an AND-OR circuit, but chips are built from NAND and NOR. De Morgan's law lets you swap every gate of a two-level circuit for one universal type without changing the function. Edit the truth table and watch both forms track it.":
    "یک مجموع حاصل‌ضرب کمینه، مداری AND-OR است، اما تراشه‌ها از NAND و NOR ساخته می‌شوند. قانون دمورگان اجازه می‌دهد همهٔ گیت‌های یک مدار دوسطحی را بدون تغییر تابع با یک نوع گیت جامع عوض کنید. جدول درستی را ویرایش کنید و ببینید هر دو فرم آن را دنبال می‌کنند.",
  "Three-state buffers, delay & hazards": "بافرهای سه‌حالته، تأخیر و مخاطره‌ها",
  "Real gates have a third output state and a finite speed. A three-state buffer can let go of a wire entirely, which is how many sources share one bus. And because every gate takes time, a circuit that is correct on paper can still glitch — a static hazard — while its signals catch up.":
    "گیت‌های واقعی یک حالت خروجی سوم و سرعتی محدود دارند. بافر سه‌حالته می‌تواند سیم را کاملاً رها کند — همین‌طور است که چند منبع یک گذرگاه را به اشتراک می‌گذارند. و چون هر گیت زمان می‌برد، مداری که روی کاغذ درست است ممکن است تا رسیدن سیگنال‌ها پالس ناخواسته (مخاطرهٔ ایستا) بدهد.",
  "Programmable logic: ROM, PLA, PAL": "منطق برنامه‌پذیر: ROM، ‏PLA، ‏PAL",
  "Instead of wiring gates, program an array. Every programmable logic device is an AND array feeding an OR array; they differ in which of the two you are allowed to program.":
    "به‌جای سیم‌کشی گیت‌ها، یک آرایه را برنامه‌ریزی کنید. هر قطعهٔ منطقی برنامه‌پذیر یک آرایهٔ AND است که یک آرایهٔ OR را تغذیه می‌کند؛ تفاوتشان در این است که کدام‌یک را می‌توان برنامه‌ریزی کرد.",
  "Mealy vs Moore machines": "ماشین‌های میلی و مور",
  "A sequential circuit's output can depend on its state alone (Moore) or on its state and the current input (Mealy). Build a detector for any bit pattern, feed it a stream, and compare the two machines' state diagrams, output timing and Verilog.":
    "خروجی یک مدار ترتیبی می‌تواند فقط به حالت وابسته باشد (مور) یا به حالت و ورودی فعلی (میلی). برای هر الگوی بیتی یک آشکارساز بسازید، رشته‌ای به آن بدهید و نمودار حالت، زمان‌بندی خروجی و Verilog دو ماشین را مقایسه کنید.",
  "State reduction": "کاهش حالت",
  "Two states are equivalent if no input sequence can tell them apart: same outputs now, and equivalent next states for every input. Merging them gives a machine with fewer flip-flops. Two classic methods find the merges — an implication table and successive partitioning.":
    "دو حالت هم‌ارزند اگر هیچ دنباله‌ای از ورودی نتواند آن‌ها را از هم تشخیص دهد: خروجی‌های یکسان در لحظه، و حالت‌های بعدی هم‌ارز برای هر ورودی. ادغام آن‌ها ماشینی با فلیپ‌فلاپ‌های کمتر می‌دهد. دو روش کلاسیک ادغام‌ها را پیدا می‌کنند — جدول استلزام و افراز متوالی.",
  "Asynchronous circuits & races": "مدارهای آسنکرون و مسابقه‌ها",
  "Without a clock, a circuit's state lives in feedback loops that settle as fast as their gates allow. When an input change asks two state variables to change at once, they race — and sometimes the winner decides where the circuit ends up.":
    "بدون ساعت، حالت مدار در حلقه‌های فیدبکی است که به سرعت گیت‌هایشان پایدار می‌شوند. وقتی تغییر یک ورودی از دو متغیر حالت می‌خواهد هم‌زمان عوض شوند، با هم مسابقه می‌دهند — و گاهی برنده تعیین می‌کند مدار کجا می‌ایستد.",

  /* ── TwoLevel.tsx ────────────────────────────────────── */
  "Pick the function and the inputs": "تابع و ورودی‌ها را انتخاب کنید",
  "Click a row's F to change the function; click ABC to apply that input.": "روی F هر سطر کلیک کنید تا تابع عوض شود؛ روی ABC کلیک کنید تا آن ورودی اعمال شود.",
  "SOP → NAND-NAND": "SOP ← NAND-NAND",
  "POS → NOR-NOR": "POS ← NOR-NOR",
  "constant function — no first-level gates": "تابع ثابت — بدون گیت سطح اول",
  "Take the minimal sum of products and replace every gate — the ANDs and the OR — with NAND. De Morgan makes it exact: (X′·Y′)′ = X + Y, so a NAND fed by NAND outputs is an OR of the products. A single-literal term needs an inverter instead of a first-level gate.":
    "مجموع حاصل‌ضرب کمینه را بگیرید و همهٔ گیت‌ها — ANDها و OR — را با NAND جایگزین کنید. دمورگان آن را دقیق می‌کند: (X′·Y′)′ = X + Y، پس NAND‌ای که از خروجی NANDها تغذیه می‌شود، OR حاصل‌ضرب‌هاست. جملهٔ تک‌لیترالی به‌جای گیت سطح اول یک وارونگر لازم دارد.",
  "Dually, take the minimal product of sums (group the 0s) and replace every OR and the AND with NOR: (X′ + Y′)′ = X·Y. Same function, one gate type.":
    "به‌طور دوگان، حاصل‌ضرب مجموع‌های کمینه را بگیرید (۰ها را گروه کنید) و همهٔ ORها و AND را با NOR جایگزین کنید: (X′ + Y′)′ = X·Y. همان تابع، یک نوع گیت.",
  "The eight non-degenerate two-level forms reduce to two families: AND-OR = NAND-NAND = OR-NAND = NOR-OR for sums of products, and OR-AND = NOR-NOR = AND-NOR = NAND-AND for products of sums.":
    "هشت فرم دوسطحی غیرتبهگن به دو خانواده خلاصه می‌شوند: AND-OR = NAND-NAND = OR-NAND = NOR-OR برای مجموع حاصل‌ضرب‌ها، و OR-AND = NOR-NOR = AND-NOR = NAND-AND برای حاصل‌ضرب مجموع‌ها.",
  "Why NAND and NOR are universal": "چرا NAND و NOR جامع‌اند",
  "Either gate alone can build NOT, AND and OR, so it can build anything. In CMOS a NAND or NOR takes four transistors while AND and OR need six, which is why real chips are made mostly of them.":
    "هر کدام از این گیت‌ها به‌تنهایی می‌تواند NOT، ‏AND و OR را بسازد، پس هر چیزی را می‌سازد. در CMOS یک NAND یا NOR چهار ترانزیستور می‌خواهد ولی AND و OR شش‌تا؛ برای همین تراشه‌های واقعی بیشتر از آن‌ها ساخته می‌شوند.",

  /* ── Hazards.tsx ─────────────────────────────────────── */
  "Three-state buffers driving one bus": "بافرهای سه‌حالته روی یک گذرگاه",
  "Enables from a 2×4 decoder": "فعال‌سازها از یک دیکدر ۲×۴",
  "Two enabled buffers drive opposite values: one pulls the wire up while the other pulls it down. The level is undefined and a large current flows — real chips can overheat. Never enable more than one driver.":
    "دو بافر فعال مقدارهای مخالف می‌رانند: یکی سیم را بالا می‌کشد و دیگری پایین. سطح نامعین است و جریان زیادی برقرار می‌شود — تراشه‌های واقعی ممکن است داغ کنند. هرگز بیش از یک راننده را فعال نکنید.",
  "No buffer is enabled, so every output is high impedance — electrically disconnected. The bus floats at no defined level.":
    "هیچ بافری فعال نیست، پس همهٔ خروجی‌ها امپدانس بالا هستند — از نظر الکتریکی قطع. گذرگاه در هیچ سطح مشخصی نیست (شناور است).",
  "Exactly one buffer is enabled; the others are in the high-impedance state and behave like open switches, so its value owns the bus. A decoder guarantees this by enabling exactly one buffer.":
    "دقیقاً یک بافر فعال است؛ بقیه در حالت امپدانس بالا مثل کلید باز رفتار می‌کنند، پس مقدار آن گذرگاه را در اختیار دارد. دیکدر با فعال کردن دقیقاً یک بافر این را تضمین می‌کند.",
  "Click the C buttons to enable buffers by hand — try enabling two with different data.": "روی دکمه‌های C کلیک کنید تا بافرها را دستی فعال کنید — دو بافر با دادهٔ متفاوت را امتحان کنید.",
  "Static-1 hazard: a glitch from unequal delays": "مخاطرهٔ ایستای ۱: پالس ناخواسته از تأخیرهای نابرابر",
  "Hazard between cells:": "مخاطره بین خانه‌ها:",
  "Every pair of adjacent 1s shares a product term — this cover is hazard-free.": "هر جفت ۱ مجاور در یک جملهٔ حاصل‌ضرب مشترک‌اند — این پوشش بدون مخاطره است.",
  "Add the consensus term": "افزودن جملهٔ اجماع",
  "Inverter delay (gate delays)": "تأخیر وارونگر (برحسب تأخیر گیت)",
  "F should stay 1, but drops to 0 for {w} gate delays.": "F باید ۱ بماند، اما به مدت {w} تأخیر گیت به ۰ می‌افتد.",
  "F stays at 1 throughout the change.": "F در تمام مدت تغییر ۱ می‌ماند.",
  "{v} falls while the other inputs hold. One product term needs {v}, the other needs {v}′, and {v}′ arrives late through the inverter — for a moment neither term is 1. On the K-map the two cells are adjacent but sit in different loops. The consensus term covers both cells and does not depend on {v}, so it holds F at 1 across the change. It is logically redundant, which is exactly why minimization drops it.":
    "{v} پایین می‌آید در حالی که ورودی‌های دیگر ثابت‌اند. یک جملهٔ حاصل‌ضرب به {v} نیاز دارد و دیگری به {v}′، و {v}′ از طریق وارونگر دیر می‌رسد — برای لحظه‌ای هیچ جمله‌ای ۱ نیست. روی نقشهٔ کارنو دو خانه مجاورند ولی در حلقه‌های جدا. جملهٔ اجماع هر دو خانه را می‌پوشاند و به {v} وابسته نیست، پس F را در طول تغییر ۱ نگه می‌دارد. این جمله از نظر منطقی زائد است و دقیقاً به همین دلیل ساده‌سازی آن را حذف می‌کند.",
  "Click K-map cells to make a function with two adjacent groups — for example the default A′C + AB.": "روی خانه‌های نقشهٔ کارنو کلیک کنید تا تابعی با دو گروه مجاور بسازید — مثلاً همان پیش‌فرض A′C + AB.",
  "Three-state buffers": "بافرهای سه‌حالته",
  "Delay & hazards": "تأخیر و مخاطره‌ها",
  "Gates are not instant": "گیت‌ها آنی نیستند",
  "Every gate needs a few nanoseconds — its propagation delay — before its output reflects its inputs. Different paths through a circuit have different delays, so outputs can briefly show wrong values while signals catch up. In a clocked circuit the flip-flops only sample after things settle; in asynchronous logic those glitches can do real damage.":
    "هر گیت چند نانوثانیه — تأخیر انتشارش — لازم دارد تا خروجی‌اش ورودی‌ها را نشان دهد. مسیرهای مختلف یک مدار تأخیرهای متفاوتی دارند، پس خروجی‌ها ممکن است تا رسیدن سیگنال‌ها لحظه‌ای مقدار اشتباه نشان دهند. در مدار ساعت‌دار فلیپ‌فلاپ‌ها فقط پس از پایداری نمونه می‌گیرند؛ در منطق آسنکرون این پالس‌ها می‌توانند واقعاً خرابی به بار آورند.",

  /* ── Encoders.tsx ────────────────────────────────────── */
  "8×3 encoder — three OR gates": "انکودر ۸×۳ — سه گیت OR",
  "What the encoder does": "انکودر چه می‌کند",
  "Exactly one input is 1, so the output is its index in binary.": "دقیقاً یک ورودی ۱ است، پس خروجی شمارهٔ آن به دودویی است.",
  "No input is active, yet the output reads 000 — the same as D₀. A plain encoder cannot tell these apart.": "هیچ ورودی فعال نیست، ولی خروجی 000 است — همان D₀. انکودر ساده نمی‌تواند این دو را از هم تشخیص دهد.",
  "Two or more inputs are active: the outputs OR their codes together and name an input that may not even be on.": "دو ورودی یا بیشتر فعال‌اند: خروجی‌ها کدهایشان را OR می‌کنند و ورودی‌ای را نام می‌برند که شاید اصلاً روشن نباشد.",
  "An encoder is a decoder run backwards: 2ⁿ input lines in, the n-bit number of the active line out. Each output bit is just the OR of the inputs whose index has that bit set. Try turning on two inputs to see why the next tab exists.":
    "انکودر یک دیکدرِ وارونه است: 2ⁿ خط ورودی، و شمارهٔ n بیتی خط فعال در خروجی. هر بیت خروجی فقط OR ورودی‌هایی است که آن بیت در شماره‌شان یک است. دو ورودی را روشن کنید تا ببینید چرا زبانهٔ بعدی وجود دارد.",
  "4×2 priority encoder": "انکودر اولویت ۴×۲",
  "The highest-numbered active input wins; every lower input is a don't-care. V = 1 says the code is real.": "ورودی فعال با بیشترین شماره برنده است؛ همهٔ ورودی‌های پایین‌تر بی‌اهمیت‌اند. V = 1 یعنی کد معتبر است.",
  "No input is active: V = 0 marks the output as meaningless, which fixes the plain encoder's 000 ambiguity.": "هیچ ورودی فعال نیست: V = 0 خروجی را بی‌معنا علامت می‌زند و ابهام 000 انکودر ساده را رفع می‌کند.",
  "Condensed truth table": "جدول درستی فشرده",
  "Five rows cover all sixteen input combinations thanks to the X entries. Interrupt controllers use exactly this circuit to pick the most urgent request.": "به لطف خانه‌های X، پنج سطر همهٔ شانزده ترکیب ورودی را پوشش می‌دهند. کنترل‌کننده‌های وقفه دقیقاً از همین مدار برای انتخاب فوری‌ترین درخواست استفاده می‌کنند.",
  "1×4 demultiplexer": "دی‌مالتی‌پلکسر ۱×۴",
  "One input, routed to the selected output": "یک ورودی، هدایت‌شده به خروجی انتخاب‌شده",
  "Compare the equations with a 2×4 decoder with enable: they are identical once you rename the enable as the data input. That is why chip catalogues sell one part as a “decoder/demultiplexer” — feed data into E and the select lines choose which output carries it.":
    "معادله‌ها را با یک دیکدر ۲×۴ دارای فعال‌ساز مقایسه کنید: اگر فعال‌ساز را ورودی داده بنامید، یکسان‌اند. برای همین کاتالوگ‌های تراشه یک قطعه را «دیکدر/دی‌مالتی‌پلکسر» می‌فروشند — داده را به E بدهید و خطوط انتخاب تعیین می‌کنند کدام خروجی آن را حمل کند.",
  "Priority encoder": "انکودر اولویت",

  /* ── Pld.tsx ─────────────────────────────────────────── */
  "ROM: fixed AND, programmable OR": "ROM: آرایهٔ AND ثابت، OR برنامه‌پذیر",
  "PLA: both programmable": "PLA: هر دو برنامه‌پذیر",
  "PAL: programmable AND, fixed OR": "PAL: آرایهٔ AND برنامه‌پذیر، OR ثابت",
  "Fuse map — click a crossing to program it": "نقشهٔ فیوز — برای برنامه‌ریزی روی یک تقاطع کلیک کنید",
  "decoder": "دیکدر",
  "Resulting functions": "توابع حاصل",
  "A ROM's AND array is a full decoder: one fixed line per minterm. You only program the OR side, so any function fits, but the array doubles with every extra input.":
    "آرایهٔ AND در ROM یک دیکدر کامل است: یک خط ثابت برای هر مینترم. فقط سمت OR را برنامه‌ریزی می‌کنید، پس هر تابعی جا می‌شود، اما آرایه با هر ورودی اضافه دو برابر می‌شود.",
  "A PLA programs both arrays, so a product term can be shared: here AC feeds both outputs. You pay for the flexibility with slower, larger fuse arrays.":
    "PLA هر دو آرایه را برنامه‌ریزی می‌کند، پس یک جملهٔ حاصل‌ضرب می‌تواند مشترک باشد: این‌جا AC هر دو خروجی را تغذیه می‌کند. بهای این انعطاف، آرایه‌های فیوز بزرگ‌تر و کندتر است.",
  "A PAL fixes which product terms reach each OR gate. It is cheaper and faster than a PLA, but terms cannot be shared — AC has to be programmed twice.":
    "در PAL اینکه کدام جمله‌ها به هر گیت OR برسند ثابت است. از PLA ارزان‌تر و سریع‌تر است، اما جمله‌ها نمی‌توانند مشترک باشند — AC باید دو بار برنامه‌ریزی شود.",
  "✕ = connected. A product term with no connections is treated as unused (0).": "✕ = متصل. جمله‌ای که هیچ اتصالی ندارد بلااستفاده (۰) در نظر گرفته می‌شود.",
  "From fuses to FPGAs": "از فیوز تا FPGA",
  "The same idea grew up: CPLDs put many PAL blocks on one chip, and FPGAs replace the AND-OR arrays with small lookup tables — tiny ROMs — plus programmable wiring between them.":
    "همین ایده بزرگ شد: CPLDها بلوک‌های PAL زیادی را روی یک تراشه می‌گذارند و FPGAها آرایه‌های AND-OR را با جدول‌های جست‌وجوی کوچک — ROMهای ریز — به‌علاوهٔ سیم‌کشی برنامه‌پذیر بینشان جایگزین می‌کنند.",

  /* ── FlipFlopExtras.tsx ──────────────────────────────── */
  "SR latch": "لچ SR",
  "Latch vs master-slave vs edge": "لچ، ارباب-برده و لبه",
  "Preset & clear": "پیش‌تنظیم و پاک‌سازی",
  "Setup & hold": "زمان برپایی و نگهداری",
  "Conversion": "تبدیل",
  "reset, Q = 0": "بازنشانی، Q = 0",
  "set, Q = 1": "نشاندن، Q = 1",
  "forbidden: Q = Q′ = 0": "ممنوع: Q = Q′ = 0",
  "forbidden: Q = Q′ = 1": "ممنوع: Q = Q′ = 1",
  "SR latch — two gates holding each other": "لچ SR — دو گیت که یکدیگر را نگه می‌دارند",
  "Both inputs were released together: the two gates raced and the latch fell into a random state. Run it again and it may land the other way.": "هر دو ورودی با هم رها شدند: دو گیت مسابقه دادند و لچ در حالتی تصادفی افتاد. دوباره امتحان کنید؛ شاید طور دیگری بیفتد.",
  "Q and Q′ are equal — the outputs are no longer complements. This is why the combination is forbidden.": "Q و Q′ برابرند — خروجی‌ها دیگر متمم هم نیستند. به همین دلیل این ترکیب ممنوع است.",
  "Feedback is what makes it remember: each gate's output is an input of the other, so once set, the pair keeps itself set after the input goes away. The NAND version is the same circuit with active-low inputs. A clocked latch adds two gates in front so S and R only reach the pair while the clock is 1.":
    "فیدبک است که حافظه می‌سازد: خروجی هر گیت ورودی دیگری است، پس وقتی نشانده شد، پس از برداشتن ورودی هم نشانده می‌ماند. نسخهٔ NAND همان مدار با ورودی‌های فعال‌پایین است. لچ ساعت‌دار دو گیت در جلو اضافه می‌کند تا S و R فقط وقتی ساعت ۱ است به جفت برسند.",
  "Level vs edge: same D, three storage elements": "سطح در برابر لبه: یک D، سه عنصر حافظه",
  "Click the D row to draw your own input — try a short pulse while the clock is high.": "روی سطر D کلیک کنید تا ورودی خودتان را بکشید — یک پالس کوتاه وقتی ساعت بالاست امتحان کنید.",
  "D latch": "لچ D",
  "transparent while CLK = 1: every wiggle of D passes straight through, and Q freezes when CLK falls.": "وقتی CLK = 1 شفاف است: هر تغییر D مستقیم عبور می‌کند و Q با پایین آمدن CLK ثابت می‌شود.",
  "Master-slave": "ارباب-برده",
  "the master follows D while CLK = 1, the slave copies the master when CLK falls. Q changes only on the falling edge, showing D's last value before it.": "ارباب وقتی CLK = 1 است D را دنبال می‌کند و برده با پایین آمدن CLK از ارباب کپی می‌گیرد. Q فقط در لبهٔ پایین‌رونده عوض می‌شود و آخرین مقدار D پیش از آن را نشان می‌دهد.",
  "Edge-triggered": "حساس به لبه",
  "samples D only at the rising edge; pulses between edges are ignored completely. Registers in a CPU are built from this kind.": "فقط در لبهٔ بالارونده از D نمونه می‌گیرد؛ پالس‌های بین لبه‌ها کاملاً نادیده گرفته می‌شوند. ثبات‌های CPU از همین نوع ساخته می‌شوند.",
  "preset — no clock needed": "پیش‌تنظیم — بدون نیاز به ساعت",
  "clear — no clock needed": "پاک‌سازی — بدون نیاز به ساعت",
  "normal clocked operation": "کار عادی با ساعت",
  "D flip-flop with asynchronous PRE′ and CLR′": "فلیپ‌فلاپ D با PRE′ و CLR′ آسنکرون",
  "PRE′ or CLR′ is active, so the clock is ignored.": "PRE′ یا CLR′ فعال است، پس ساعت نادیده گرفته می‌شود.",
  "Preset and clear reach the storage latch directly, bypassing the clocked input gates. They are active-low (the bubbles) and are used to force a known state at power-up or reset, before the first clock edge arrives.":
    "پیش‌تنظیم و پاک‌سازی مستقیم به لچ ذخیره می‌رسند و گیت‌های ورودی ساعت‌دار را دور می‌زنند. فعال‌پایین‌اند (حباب‌ها) و برای اجبار یک حالت معلوم هنگام روشن شدن یا بازنشانی، پیش از رسیدن اولین لبهٔ ساعت، به کار می‌روند.",
  "Setup and hold time": "زمان برپایی و نگهداری",
  "D changes at (ns from the edge)": "زمان تغییر D (نانوثانیه نسبت به لبه)",
  "D settled before the window opened: the flip-flop captures the new value 1.": "D پیش از باز شدن پنجره پایدار شد: فلیپ‌فلاپ مقدار جدید ۱ را می‌گیرد.",
  "D changed after the window closed: the flip-flop captured the old value 0, cleanly.": "D پس از بسته شدن پنجره عوض شد: فلیپ‌فلاپ مقدار قدیمی ۰ را بی‌نقص گرفت.",
  "D changed inside the setup/hold window: the flip-flop may go metastable — its output hovers between 0 and 1 for an unpredictable time before falling either way.":
    "D درون پنجرهٔ برپایی/نگهداری عوض شد: فلیپ‌فلاپ ممکن است شبه‌پایدار شود — خروجی‌اش برای مدتی پیش‌بینی‌ناپذیر بین ۰ و ۱ معلق می‌ماند و سپس به یکی از دو سو می‌افتد.",
  "Fastest safe clock": "سریع‌ترین ساعت امن",
  "Logic delay between flip-flops (ns)": "تأخیر منطق بین فلیپ‌فلاپ‌ها (نانوثانیه)",
  "A signal leaving one flip-flop must cross the logic and arrive {s} ns before the next edge. The hold time instead limits how fast the path may be: new data must not arrive within {h} ns after the edge.":
    "سیگنالی که از یک فلیپ‌فلاپ خارج می‌شود باید از منطق بگذرد و {s} نانوثانیه پیش از لبهٔ بعد برسد. زمان نگهداری برعکس محدود می‌کند مسیر چقدر می‌تواند سریع باشد: دادهٔ جدید نباید تا {h} نانوثانیه پس از لبه برسد.",
  "Flip-flop conversion table": "جدول تبدیل فلیپ‌فلاپ",
  "Build a": "ساختن",
  "from a": "از",
  "Pick two different types.": "دو نوع متفاوت انتخاب کنید.",
  "Recipe: list every input combination of the {w} flip-flop with the present state Q, write the next state it demands, then look up in the {h} excitation table which {h} inputs produce that transition. Minimize each column (X = don't care) and the result is the logic to put in front of the {h} flip-flop.":
    "دستور کار: همهٔ ترکیب‌های ورودی فلیپ‌فلاپ {w} را با حالت فعلی Q فهرست کنید، حالت بعدی خواسته‌شده را بنویسید، سپس در جدول تحریک {h} ببینید کدام ورودی‌های {h} آن گذار را ایجاد می‌کنند. هر ستون را ساده کنید (X = بی‌اهمیت)؛ نتیجه منطقی است که جلوی فلیپ‌فلاپ {h} قرار می‌گیرد.",

  /* ── MealyMoore.tsx ──────────────────────────────────── */
  "Sequence detector — Mealy and Moore side by side": "آشکارساز دنباله — میلی و مور کنار هم",
  "Pattern": "الگو",
  "Overlapping matches": "تطابق‌های هم‌پوشان",
  "Feed a bit": "یک بیت بده",
  "Mealy": "میلی",
  "Moore": "مور",
  "{n} states": "{n} حالت",
  "Output timing": "زمان‌بندی خروجی",
  "Moore's output is a property of the state, so it changes only on a clock edge and lasts a full cycle — one cycle after the last pattern bit arrives. Mealy's output is a function of state and input: it rises during the final bit, one cycle earlier and with one fewer state, but it follows every change on x — notice the brief blip right after each edge, before x settles. Feed bits to extend the stream.":
    "خروجی مور ویژگی حالت است، پس فقط در لبهٔ ساعت عوض می‌شود و یک چرخهٔ کامل می‌ماند — یک چرخه پس از رسیدن آخرین بیت الگو. خروجی میلی تابع حالت و ورودی است: در حین آخرین بیت بالا می‌رود، یک چرخه زودتر و با یک حالت کمتر، اما هر تغییر x را دنبال می‌کند — به پالس کوتاه درست بعد از هر لبه، پیش از پایدار شدن x، دقت کنید. برای ادامهٔ رشته بیت بدهید.",
  "The same machine in Verilog": "همان ماشین در Verilog",
  "Current state after {n} bits: {s}.": "حالت فعلی پس از {n} بیت: {s}.",

  /* ── StateReduction.tsx ──────────────────────────────── */
  "Example {n}": "مثال {n}",
  "Click a next state to cycle it, or an output to flip it — the tables recompute.": "روی یک حالت بعدی کلیک کنید تا عوض شود، یا روی یک خروجی تا وارونه شود — جدول‌ها دوباره محاسبه می‌شوند.",
  "State table": "جدول حالت",
  "next state": "حالت بعدی",
  "output": "خروجی",
  "Reduced: {a} → {b} states": "کاهش‌یافته: {a} ← {b} حالت",
  "Implication table": "جدول استلزام",
  "Partition method": "روش افراز",
  "Partitioning": "افراز",
  "Pass 0 · outputs": "گذر ۰ · خروجی‌ها",
  "Pass {k}": "گذر {k}",
  "{a} and {b} give different outputs for the same input, so they can never be equivalent.": "{a} و {b} برای ورودی یکسان خروجی متفاوت می‌دهند، پس هرگز هم‌ارز نیستند.",
  "{a} and {b} have equal outputs and go to the same next states: equivalent outright.": "{a} و {b} خروجی برابر دارند و به همان حالت‌های بعدی می‌روند: بی‌درنگ هم‌ارزند.",
  "{a} ≡ {b} only if every pair written in the cell is also equivalent (outlined in yellow). The cell is crossed out in the pass after one of those pairs is.": "{a} ≡ {b} فقط اگر هر جفتی که در خانه نوشته شده هم هم‌ارز باشد (با حاشیهٔ زرد). خانه در گذرِ پس از خط خوردن یکی از آن جفت‌ها خط می‌خورد.",
  "Crossed in pass {k}.": "در گذر {k} خط خورد.",
  "Each cell compares two states. Pass 0 crosses out pairs whose outputs differ; every later pass crosses out a cell if any pair it depends on is already crossed. When a pass changes nothing, the cells still standing are equivalent pairs. Click a cell to see what it depends on.":
    "هر خانه دو حالت را مقایسه می‌کند. گذر ۰ جفت‌هایی با خروجی متفاوت را خط می‌زند؛ هر گذر بعدی خانه‌ای را خط می‌زند که یکی از جفت‌های وابسته‌اش قبلاً خط خورده باشد. وقتی گذری چیزی را عوض نکند، خانه‌های باقی‌مانده جفت‌های هم‌ارزند. روی یک خانه کلیک کنید تا وابستگی‌هایش را ببینید.",
  "Equivalent classes: {c}": "کلاس‌های هم‌ارزی: {c}",
  "P0 groups states by their output rows. Each next partition splits a block whenever two of its states send the same input to different blocks. When a split changes nothing, each block is one state of the reduced machine — the same answer the implication table reaches.":
    "P0 حالت‌ها را بر اساس سطر خروجی‌شان گروه می‌کند. هر افراز بعدی بلوکی را می‌شکند هرگاه دو حالت آن با ورودی یکسان به بلوک‌های متفاوت بروند. وقتی شکستن چیزی را عوض نکند، هر بلوک یک حالت ماشین کاهش‌یافته است — همان جوابی که جدول استلزام می‌دهد.",

  /* ── CounterExtras.tsx / ShiftCounter tabs ───────────── */
  "Ring & Johnson": "حلقوی و جانسون",
  "Frequency division": "تقسیم فرکانس",
  "Serial adder": "جمع‌کنندهٔ سریال",
  "Ring and Johnson (twisted-ring) counters": "شمارنده‌های حلقوی و جانسون (حلقهٔ پیچ‌خورده)",
  "Ring": "حلقوی",
  "Johnson": "جانسون",
  "Self-correcting feedback": "فیدبک خوداصلاح",
  "A valid state — part of the counting sequence.": "حالتی معتبر — بخشی از دنبالهٔ شمارش.",
  "An unused state, but the feedback steers it back into the valid sequence within a few clocks.": "حالتی بلااستفاده، اما فیدبک آن را در چند پالس ساعت به دنبالهٔ معتبر برمی‌گرداند.",
  "Lock-out: this unused state circles among other unused states forever and never returns to the sequence.": "قفل‌شدگی: این حالت بلااستفاده برای همیشه بین حالت‌های بلااستفادهٔ دیگر می‌چرخد و هرگز به دنباله برنمی‌گردد.",
  "Counting sequence — {n} states": "دنبالهٔ شمارش — {n} حالت",
  "A ring counter circulates a single 1: n flip-flops give n states, already decoded — each output is one timing signal. It wastes states (4 of 16 used) and a power-up glitch into, say, 1100 or 0000 stays wrong forever unless the feedback is made self-correcting.":
    "شمارندهٔ حلقوی یک ۱ تنها را می‌چرخاند: n فلیپ‌فلاپ n حالتِ از پیش دیکدشده می‌دهند — هر خروجی یک سیگنال زمان‌بندی است. حالت‌ها را هدر می‌دهد (۴ از ۱۶) و اگر هنگام روشن شدن مثلاً در 1100 یا 0000 بیفتد، برای همیشه اشتباه می‌ماند مگر اینکه فیدبک خوداصلاح شود.",
  "Feeding back Q′ instead of Q doubles the sequence: n flip-flops give 2n states, and each state is decoded by a single 2-input AND gate. 8 of the 16 states are unused and form a second loop — click 0100 to fall into it, then turn on the corrected feedback.":
    "فیدبک Q′ به‌جای Q دنباله را دو برابر می‌کند: n فلیپ‌فلاپ 2n حالت می‌دهند و هر حالت با یک گیت AND دوورودی دیکد می‌شود. ۸ حالت از ۱۶ بلااستفاده‌اند و حلقهٔ دومی می‌سازند — 0100 را بزنید تا در آن بیفتید، سپس فیدبک اصلاح‌شده را روشن کنید.",
  "Frequency division — a counter as a clock divider": "تقسیم فرکانس — شمارنده به‌عنوان تقسیم‌کنندهٔ ساعت",
  "Divide by N": "تقسیم بر N",
  "N = 16: the counter runs freely. Each Q is a square wave at half the frequency of the one before — f/2, f/4, f/8, f/16.": "N = 16: شمارنده آزادانه می‌شمارد. هر Q موجی مربعی با نصف فرکانس قبلی است — f/2، ‏f/4، ‏f/8، ‏f/16.",
  "Carry-out CO = 1 at 1111 drives LOAD, so the next edge loads {l} instead of rolling over to 0000. The counter cycles through {n} states and CO pulses once every {n} clocks: f/{n}.":
    "نقلی خروجی CO = 1 در 1111 خط LOAD را فعال می‌کند، پس لبهٔ بعد به‌جای برگشتن به 0000 مقدار {l} را بار می‌کند. شمارنده در {n} حالت می‌چرخد و CO هر {n} پالس یک بار فعال می‌شود: f/{n}.",
  "Synchronous binary counter: every flip-flop shares the clock and toggles when all lower bits are 1 (Tᵢ = EN·Q₀Q₁…Qᵢ₋₁), so all outputs change together on the edge — no ripple skew. LOAD overrides counting with the parallel inputs.":
    "شمارندهٔ دودویی سنکرون: همهٔ فلیپ‌فلاپ‌ها ساعت مشترک دارند و وقتی همهٔ بیت‌های پایین‌تر ۱ باشند وارونه می‌شوند (Tᵢ = EN·Q₀Q₁…Qᵢ₋₁)، پس همهٔ خروجی‌ها با هم در لبه عوض می‌شوند — بدون تأخیر موجی. LOAD شمارش را با ورودی‌های موازی جایگزین می‌کند.",
  "Serial adder — one full adder, four clocks": "جمع‌کنندهٔ سریال — یک جمع‌کنندهٔ کامل، چهار پالس ساعت",
  "A (sum shifts in)": "A (جمع واردش می‌شود)",
  "Next clock: S = x ⊕ y ⊕ Q = {s} shifts into A, the carry {c} is stored in Q.": "پالس بعد: S = x ⊕ y ⊕ Q = {s} وارد A می‌شود و نقلی {c} در Q ذخیره می‌شود.",
  "Done: A = {a} = {x} + {y} (mod 16), final carry Q = {c}.": "تمام: A = {a} = {x} + {y} (به پیمانهٔ ۱۶)، نقلی نهایی Q = {c}.",
  "A parallel adder needs n full adders; the serial adder reuses one, feeding it a bit pair per clock from the right ends of two shift registers. The D flip-flop holds the carry for the next bit pair, and the sum bits shift into the space A frees up. It is n times slower but its hardware does not grow with the word length.":
    "جمع‌کنندهٔ موازی n جمع‌کنندهٔ کامل می‌خواهد؛ جمع‌کنندهٔ سریال یکی را بارها به کار می‌برد و در هر پالس یک جفت بیت از انتهای راست دو ثبات شیفت به آن می‌دهد. فلیپ‌فلاپ D نقلی را برای جفت بعدی نگه می‌دارد و بیت‌های جمع در فضایی که A آزاد می‌کند شیفت می‌خورند. n برابر کندتر است اما سخت‌افزارش با طول کلمه بزرگ نمی‌شود.",

  /* ── Races.tsx ───────────────────────────────────────── */
  "Races in an asynchronous circuit": "مسابقه در مدار آسنکرون",
  "Non-critical race": "مسابقهٔ غیربحرانی",
  "Critical race": "مسابقهٔ بحرانی",
  "Fixed with a cycle": "رفع‌شده با یک چرخه",
  "Set x = 0": "x = 0 کن",
  "Set x = 1": "x = 1 کن",
  "y₁ is faster": "y₁ سریع‌تر است",
  "y₂ is faster": "y₂ سریع‌تر است",
  "Each entry is the next value Y₁Y₂ the feedback loops will settle toward; circled entries are stable (Y = y). From the stable state 00, set x = 1: the table asks for 11, so both state variables must change. Real gates never switch at exactly the same instant — whichever is faster moves first, and the circuit passes through 10 or 01 on the way.":
    "هر خانه مقدار بعدی Y₁Y₂ است که حلقه‌های فیدبک به سمتش پایدار می‌شوند؛ خانه‌های دایره‌ای پایدارند (Y = y). از حالت پایدار 00، x = 1 کنید: جدول 11 را می‌خواهد، پس هر دو متغیر حالت باید عوض شوند. گیت‌های واقعی هرگز دقیقاً هم‌زمان کلید نمی‌زنند — هر کدام سریع‌تر باشد اول حرکت می‌کند و مدار در مسیر از 10 یا 01 می‌گذرد.",
  "No race: 00 is sent to 01 first and 01 then to 11. Only one variable changes at a time, so the order of gate delays no longer matters.": "بدون مسابقه: 00 اول به 01 و سپس 01 به 11 فرستاده می‌شود. هر بار فقط یک متغیر عوض می‌شود، پس ترتیب تأخیر گیت‌ها دیگر مهم نیست.",
  "Critical race: if y₂ wins, the circuit lands in the stable state 01 and stays there — the final state depends on which gate was faster. Try both orders.": "مسابقهٔ بحرانی: اگر y₂ ببرد، مدار در حالت پایدار 01 می‌افتد و همان‌جا می‌ماند — حالت نهایی به اینکه کدام گیت سریع‌تر بود بستگی دارد. هر دو ترتیب را امتحان کنید.",
  "Non-critical race: both orders end in the same stable state 11, so the race is harmless.": "مسابقهٔ غیربحرانی: هر دو ترتیب به همان حالت پایدار 11 می‌رسند، پس مسابقه بی‌ضرر است.",
  "Fixes: choose a state assignment in which every required transition changes only one variable, or insert a cycle through unused states, as in the third table.": "راه‌حل‌ها: تخصیص حالتی انتخاب کنید که در آن هر گذار لازم فقط یک متغیر را عوض کند، یا مثل جدول سوم یک چرخه از میان حالت‌های بلااستفاده بگذارید.",
};
