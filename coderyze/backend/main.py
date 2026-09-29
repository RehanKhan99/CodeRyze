import base64
import os

import httpx
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()
JUDGE0 = os.getenv("JUDGE0_URL", "http://judge0:2358")
JUDGE0_HEADERS = {
    "X-Auth-Token": os.getenv("JUDGE0_API_KEY", ""),
}

LANG_IDS = {"javascript": 63, "cpp": 54, "java": 62, "python": 71}   # verify via GET /languages

class RunRequest(BaseModel):
    language: str
    code: str = Field(max_length=50_000)
    stdin: str = Field(default="", max_length=10_000)

def b64(s: str) -> str:
    return base64.b64encode(s.encode()).decode()

@app.post("/api/run")
async def run(req: RunRequest):
    if req.language not in LANG_IDS:
        raise HTTPException(400, "Unsupported language")
    payload = {
        "language_id": LANG_IDS[req.language],
        "source_code": b64(req.code),
        "stdin": b64(req.stdin),
        "cpu_time_limit": 2,
        "memory_limit": 128_000,   # KB
    }
    async with httpx.AsyncClient() as c:
        r = await c.post(
            f"{JUDGE0}/submissions?base64_encoded=true&wait=false",
            headers=JUDGE0_HEADERS,
            json=payload,
        )
        r.raise_for_status()
    return {"token": r.json()["token"]}

@app.get("/api/run/{token}")
async def result(token: str):
    async with httpx.AsyncClient() as c:
        r = await c.get(
            f"{JUDGE0}/submissions/{token}?base64_encoded=true"
            "&fields=status,stdout,stderr,compile_output,time,memory",
            headers=JUDGE0_HEADERS,
        )
    d = r.json()
    dec = lambda x: base64.b64decode(x).decode(errors="replace") if x else ""
    return {
        "status": d["status"]["description"],
        "done": d["status"]["id"] > 2,          # 1 = queued, 2 = processing
        "stdout": dec(d.get("stdout")),
        "stderr": dec(d.get("stderr")),
        "compile_output": dec(d.get("compile_output")),
        "time": d.get("time"),
        "memory": d.get("memory"),
    }