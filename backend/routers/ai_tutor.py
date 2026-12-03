import re
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses import Response
from pydantic import BaseModel, Field
from backend.models.ai_models import AIQueryRequest, AIQueryResponse
from backend.services.supabase_service import get_current_user
from backend.services.groq_service import ask_tutor, narrate_steps, synthesize_speech, transcribe_audio

router = APIRouter()

MAX_AUDIO_BYTES = 10 * 1024 * 1024


class NarrateRequest(BaseModel):
    topic: str = Field(..., max_length=120)
    steps: List[str] = Field(..., min_length=1, max_length=80)


class SpeakRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=400)


@router.post("/query", response_model=AIQueryResponse)
def query(req: AIQueryRequest, current_user=Depends(get_current_user)):
    """Ask the AI Tutor a question (protected). Optionally pass visualization context."""
    context = req.context.model_dump() if req.context else None
    return ask_tutor(req.question, context)


@router.post("/narrate")
def narrate(req: NarrateRequest, current_user=Depends(get_current_user)):
    """Turn raw animation step messages into short spoken lines."""
    steps = [s.strip()[:240] or "Next step." for s in req.steps]
    topic = re.sub(r"[^A-Za-z0-9 _-]", "", req.topic)[:80] or "data structure operation"
    return {"lines": narrate_steps(topic, steps)}


@router.post("/speak")
def speak(req: SpeakRequest, current_user=Depends(get_current_user)):
    """Read one line aloud with the AI voice (WAV)."""
    return Response(content=synthesize_speech(req.text.strip()), media_type="audio/wav")


@router.post("/transcribe")
def transcribe(audio: UploadFile = File(...), current_user=Depends(get_current_user)):
    """Voice input for the tutor: recorded audio to text."""
    data = audio.file.read(MAX_AUDIO_BYTES + 1)
    if not data:
        raise HTTPException(status_code=400, detail="The recording was empty. Hold the mic button and speak.")
    if len(data) > MAX_AUDIO_BYTES:
        raise HTTPException(status_code=413, detail="Keep voice questions under a minute.")
    text = transcribe_audio(audio.filename or "question.webm", data, audio.content_type or "audio/webm")
    if not text:
        raise HTTPException(status_code=422, detail="No speech was heard. Try again a little closer to the mic.")
    return {"text": text}
