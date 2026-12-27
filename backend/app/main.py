from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import OUTPUT_DIR, UPLOAD_DIR, API_HOST, API_PORT
from app.api import upload, captions, voice, soundfx, brand, export

app = FastAPI(title="AI Video Platform API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router, prefix="/api")
app.include_router(captions.router, prefix="/api")
app.include_router(voice.router, prefix="/api")
app.include_router(soundfx.router, prefix="/api")
app.include_router(brand.router, prefix="/api")
app.include_router(export.router, prefix="/api")

app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")
app.mount("/outputs", StaticFiles(directory=str(OUTPUT_DIR)), name="outputs")


@app.get("/health")
def health():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=API_HOST, port=API_PORT, reload=True)
