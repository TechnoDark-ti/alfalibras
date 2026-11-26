from collections import deque
from typing import List
from app.schemas.landmark_frame import LandmarkFrame

class BufferManager:
    def __init__(self, max_frames: int = 60):
        self.max_frames = max_frames
        self.buffer: deque[LandmarkFrame] = deque(maxlen=max_frames)

    def add_frame(self, frame: LandmarkFrame) -> None:
        self.buffer.append(frame)

    def is_ready(self) -> bool:  # <--- Corrigido aqui (removido parêntese extra)
        return len(self.buffer) == self.max_frames

    def get_sequence(self) -> List[LandmarkFrame]:
        return list(self.buffer)

    def clear(self) -> None:
        self.buffer.clear()