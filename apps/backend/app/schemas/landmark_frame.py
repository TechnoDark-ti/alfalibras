from typing import List, Optional
from pydantic import BaseModel, Field

class Landmark3D(BaseModel):
    x: float
    y: float
    z: float
    visibility: Optional[float] = None

class LandmarkFrame(BaseModel):
    frame_id: int = Field(..., description="Identificador sequencial do frame")
    timestamp: float = Field(..., description="Timestamp de captura no cliente")
    pose: List[Landmark3D] = Field(default_factory=list)
    left_hand: List[Landmark3D] = Field(default_factory=list)
    right_hand: List[Landmark3D] = Field(default_factory=list)
    face: List[Landmark3D] = Field(default_factory=list)