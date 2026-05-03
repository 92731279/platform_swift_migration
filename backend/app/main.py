from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.db.database import Base, engine, ensure_transformations_schema
from app.api.auth import router as auth_router
from app.api.transform import router as transform_router
from app.api.history import router as history_router

# Import models pour que SQLAlchemy les enregistre
import app.models.user
import app.models.transformation

# Création de l'application FastAPI
app = FastAPI(
    title="SWIFT Migration Platform API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Création automatique des tables DB
Base.metadata.create_all(bind=engine)
ensure_transformations_schema()

# Enregistrement des routes
app.include_router(auth_router)
app.include_router(transform_router)
app.include_router(history_router)

@app.get("/")
def root():
    return {
        "message": "API is running"
    }