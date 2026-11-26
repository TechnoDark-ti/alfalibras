import os
import time
from typing import List, Dict, Any
import pandas as pd
from app.schemas.landmark_frame import LandmarkFrame

RAW_DATA_DIR = os.getenv("RAW_DATA_DIR", "/app/ml_pipeline/data/raw")

class DatasetRecorder:
    @staticmethod
    def save_sequence(label: str, sequence: List[LandmarkFrame]) -> str:
        """Converte uma sequência de LandmarkFrames em DataFrame e salva em Parquet."""
        rows: List[Dict[str, Any]] = []

        for frame in sequence:
            row = {
                "frame_id": frame.frame_id,
                "timestamp": frame.timestamp,
                "pose": [p.model_dump() for p in frame.pose],
                "left_hand": [p.model_dump() for p in frame.left_hand],
                "right_hand": [p.model_dump() for p in frame.right_hand],
                "face": [p.model_dump() for p in frame.face],
            }
            rows.append(row)

        df = pd.DataFrame(rows)
        
        target_dir = os.path.join(RAW_DATA_DIR, label.upper().strip())
        os.makedirs(target_dir, exist_ok=True)

        filename = f"{label.upper()}_{int(time.time() * 1000)}.parquet"
        file_path = os.path.join(target_dir, filename)

        df.to_parquet(file_path, engine="pyarrow", index=False)
        return file_path