from datetime import datetime, timezone
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from agent.agent import run_agent_session


class ChatRequest(BaseModel):
    message: str
    session_id: str
    patient_id: str | None = None


class ChatResponse(BaseModel):
    id: str
    role: str
    content: str
    timestamp: str


app = FastAPI(title="Clinic Agent API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    content = run_agent_session(req.message, req.session_id)
    return ChatResponse(
        id=f"agent_{int(datetime.now(tz=timezone.utc).timestamp() * 1000)}",
        role="assistant",
        content=content,
        timestamp=datetime.now(tz=timezone.utc).isoformat(),
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=9000)

