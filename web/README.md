# حكاية — web app

شوف [README الأساسي](../README.md) للفكرة والتفاصيل كلها.

## الدكتور يحكي والفورم تكتب نفسها (prototype)

الدكتور يحكي الكشف بالعامية، والموقع يحوّل الصوت لنص، ويملا فورم المريض، ويعلّم على الأرقام والأدوية المشكوك فيها عشان الدكتور يراجعها.

```
Next.js page ──► /api/process ──► Groq Whisper (صوت → نص)
                               ──► numbers.ts (الأرقام بالكلام → أرقام، بالكود)
                               ──► Groq LLM (نص → فورم، strict JSON schema)
                               ──► validate.ts (جرعات، وحدات، أرقام متقالتش)
Ask section    ──► /api/ask     ──► Groq LLM (سؤال + الكشوفات المحفوظة → أرقام الكشوفات المطلوبة)
```

الكشوفات المحفوظة بتتخزن في المتصفح بس (localStorage)، ومفيش قاعدة بيانات.

## Run locally

```bash
cp .env.example .env.local   # then put GROQ_API_KEY in it
bun install
bun run dev                  # http://localhost:3000
```

Without a key, "مش معاك مايك؟ شوف مثال جاهز" shows the review screen with a real benchmark output.

## Deploy to Vercel

1. Push this folder to GitHub, then on vercel.com: Add New → Project → import the repo, Root Directory = `web`.
2. In Project Settings → Environment Variables add `GROQ_API_KEY`.
3. Deploy. Keys stay on the server (`/api/process`, `/api/ask`); never put them in client code.

## Notes

- `lib/validate.ts` dose ranges are rough prototype values and must be reviewed by a pharmacist or doctor.
- Prototype only: use made-up patient stories, not real patient data.
