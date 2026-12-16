<div align="center">

<img src="web/public/logo.png" alt="حكاية — Hekaya" width="420" />

### حكاية قبل أي حكاية

**الدكتور يحكي الكشف بصوته، والفورم تكتب نفسها.**

تحت إشراف د. زينب حسن

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)
![Groq](https://img.shields.io/badge/AI-Groq-ff4f12)

</div>

---

> [!WARNING]
> نسخة تجريبية، مش جهاز طبي. استخدم حالات مألّفة بس، ومتدخلش بيانات مريض حقيقي.

## الفكرة

الدكتور بيسمع المريض، وبعدين بيكتب نفس الكلام تاني في الفورم، خانة خانة. وفي النص حاجات بتقع: حساسية اتنست، أو جرعة اتكتبت من الذاكرة.

**حكاية** بتخلّي الدكتور يحكي الكشف بالعامية المصرية، والأدوية بالإنجليزي زي ما بيتكلم عادي. والموقع بيعمل الباقي:

- 🎙️ **صوت → نص**: Groq Whisper، مع قاموس بأسماء الأدوية.
- 🔢 **الأرقام بالكلام → أرقام**: «مية وستين على مية» تبقى `160/100`، بالكود مش بالذكاء الاصطناعي.
- 📋 **نص → فورم**: الاسم، والسن، والشكوى، والضغط، والسكر، والأدوية والجرعات، والحساسية، والفحوصات.
- 🛡️ **مراجعة أمان**: جرعة برا المعتاد، أو «مل» لدوا أقراص، أو رقم في الفورم متقالش في التسجيل، كله بيتعلّم بالأحمر.
- ✍️ **تصحيح النص**: اقتراحات لتصحيح أخطاء السمع، والدكتور يوافق أو يرفض كل واحدة.
- 💬 **اسأل عن أي كشف**: «هاتلي كشف أحمد»، والكشف يرجع بالبيانات اللي اتحفظت بالظبط.

## إزاي بيشتغل

```
🎙️ صوت الدكتور
   │
   ▼
/api/process ──► Groq Whisper      (صوت → نص)
             ──► numbers.ts        (الأرقام بالكلام → أرقام)
             ──► Groq LLM          (نص → فورم، strict JSON schema)
             ──► validate.ts       (جرعات، وحدات، أرقام متقالتش)
   │
   ▼
👩‍⚕️ الدكتور يراجع ويحفظ  ──►  /api/ask  (سؤال → الكشوفات المطلوبة)
```

الكشوفات المحفوظة بتتخزن في المتصفح بس (localStorage)، ومفيش قاعدة بيانات.

## تشغيل على جهازك

محتاج [Bun](https://bun.sh) ومفتاح مجاني من [Groq](https://console.groq.com/keys).

```bash
cd web
cp .env.example .env.local   # وحط GROQ_API_KEY جواه
bun install
bun run dev                  # http://localhost:3000
```

من غير مفتاح، زرار «مش معاك مايك؟ شوف مثال جاهز» بيعرض شاشة المراجعة بمثال حقيقي.

## الرفع على Vercel

1. على [vercel.com](https://vercel.com): **Add New → Project** واختار الريبو ده.
2. **Root Directory** = `web`.
3. في **Environment Variables** ضيف `GROQ_API_KEY`.
4. Deploy.

> المفتاح بيفضل على السيرفر بس (`/api/process` و`/api/ask`)، ومتحطوش أبداً في كود المتصفح.

## الملفات المهمة

| الملف | بيعمل إيه |
|---|---|
| [`web/lib/asr.ts`](web/lib/asr.ts) | التحويل من صوت لنص |
| [`web/lib/numbers.ts`](web/lib/numbers.ts) | تحويل الأرقام المصرية بالكلام لأرقام |
| [`web/lib/extract.ts`](web/lib/extract.ts) | استخراج الفورم من النص |
| [`web/lib/validate.ts`](web/lib/validate.ts) | قواعد الأمان: الجرعات والوحدات والأرقام |
| [`web/lib/cases.ts`](web/lib/cases.ts) | حفظ الكشوفات، وأمثلة مألّفة |
| [`web/app/api/`](web/app/api/) | الـ API (السيرفر) |
| [`web/components/`](web/components/) | واجهة الموقع |

## ملاحظات

- جدول الجرعات في `validate.ts` قيم تقريبية للـ prototype، **ولازم صيدلي أو دكتور يراجعه**.
- كل المرضى في الأمثلة شخصيات مألّفة.

---

<div align="center">

صُنع بكل ♥ بواسطة [سرور](https://github.com/sr8r?tab=repositories&q=&type=public&language=&sort=)

</div>
