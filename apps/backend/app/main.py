from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.ws_stream import router as ws_router
from app.api.v1.dataset import router as dataset_router

app = FastAPI(title="AlfaLibras API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ws_router, prefix="/api/v1")
app.include_router(dataset_router, prefix="/api/v1")

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "AlfaLibras Backend v2.0"}