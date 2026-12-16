# QwenCleo ASR server for Colab (T4 GPU) behind a free Cloudflare quick tunnel.
# Paste this whole file into ONE Colab cell and run it. It prints a public https URL:
# put that URL in the web app's ASR_URL and the printed token in ASR_TOKEN (ASR_PROVIDER=custom).
# The URL changes every time the cell restarts, and dies when Colab disconnects: dev/demo only.

import subprocess, sys, os, re, secrets, threading, time, tempfile

subprocess.run([sys.executable, "-m", "pip", "install", "-q", "qwencleo-asr", "fastapi", "uvicorn", "python-multipart", "nest_asyncio"], check=True)
if not os.path.exists("/usr/local/bin/cloudflared"):
    subprocess.run("wget -q https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 -O /usr/local/bin/cloudflared && chmod +x /usr/local/bin/cloudflared", shell=True, check=True)

from fastapi import FastAPI, UploadFile, File, Header, HTTPException
import uvicorn, nest_asyncio
from qwencleo_asr import QwenCleoASR

TOKEN = secrets.token_urlsafe(24)  # simple shared secret so random visitors can't use your GPU
asr = QwenCleoASR(dtype="float16", max_new_tokens=512)  # T4 has no native bfloat16

# Warm up now (downloads + loads ~4 GB) so the first real request isn't slow.
_warm = os.path.join(tempfile.gettempdir(), "warm.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=16000:cl=mono", "-t", "1", _warm], check=True)
asr.transcribe(_warm)
print("model loaded")

app = FastAPI()

@app.get("/health")
def health():
    return {"ok": True}

@app.post("/transcribe")
async def transcribe(file: UploadFile = File(...), authorization: str | None = Header(None)):
    if authorization != f"Bearer {TOKEN}":
        raise HTTPException(401, "bad token")
    suffix = os.path.splitext(file.filename or "")[1] or ".webm"
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as f:
        f.write(await file.read())
        path = f.name
    try:
        t = time.time()
        r = asr.transcribe(path)
        return {"text": r.text, "seconds": round(time.time() - t, 2)}
    finally:
        os.remove(path)

nest_asyncio.apply()
threading.Thread(target=lambda: uvicorn.run(app, host="127.0.0.1", port=8000, log_level="warning"), daemon=True).start()

tunnel = subprocess.Popen(["cloudflared", "tunnel", "--url", "http://127.0.0.1:8000"], stderr=subprocess.PIPE, text=True)
for line in tunnel.stderr:
    m = re.search(r"https://[a-z0-9-]+\.trycloudflare\.com", line)
    if m:
        print("\nASR_PROVIDER=custom")
        print(f"ASR_URL={m.group(0)}")
        print(f"ASR_TOKEN={TOKEN}\n")
        break
