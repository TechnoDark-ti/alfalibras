from typing import List
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.schemas.landmark_frame import LandmarkFrame
from app.services.dataset_recorder import DatasetRecorder

router = APIRouter()

class RecordSequencePayload(BaseModel):
    label: str
    sequence: List[LandmarkFrame]

@router.post("/dataset/save")
async def save_dataset_sample(payload: RecordSequencePayload):
    if not payload.sequence:
        raise HTTPException(status_code=400, detail="A sequência de frames não pode estar vazia.")
    
    try:
        saved_path = DatasetRecorder.save_sequence(payload.label, payload.sequence)
        return {
            "status": "success",
            "saved_path": saved_path,
            "frames_count": len(payload.sequence)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao salvar amostra: {str(e)}")