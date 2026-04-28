from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import SQLAlchemyError
from database import engine
import models.models as models
from routers import auth, items, chat

app = FastAPI(title="FOUND API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(items.router)
app.include_router(chat.router)

@app.on_event("startup")
def create_tables():
    try:
        models.Base.metadata.create_all(bind=engine)
    except SQLAlchemyError as exc:
        print(f"Database startup warning: could not create tables: {exc}")

@app.get("/")
def root():
    return {"message": "FOUND API is running!"}
