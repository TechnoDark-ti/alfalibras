import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from pydantic import ValidationError
from app.schemas.landmark_frame import LandmarkFrame
from app.services.buffer_manager import BufferManager

router = APIRouter()
buffer = BufferManager(max_frames=60)

@router.websocket("/ws_stream")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            raw_data = await websocket.receive_text()
            data_dict = json.loads(raw_data)
            
            # Validação via Pydantic
            frame = LandmarkFrame(**data_dict)
            buffer.add_frame(frame)
            
            # Resposta de confirmação e estado do buffer
            response = {
                "status": "ack",
                "received_frame_id": frame.frame_id,
                "buffer_size": len(buffer.get_sequence()),
                "buffer_ready": buffer.is_ready()
            }
            await websocket.send_json(response)
            
    except WebSocketDisconnect:
        buffer.clear()
    except ValidationError as e:
        await websocket.send_json({"status": "error", "message": "Payload inválido", "details": e.errors()})
    except Exception as e:
        await websocket.send_json({"status": "error", "message": str(e)})