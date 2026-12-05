import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from avatar import router as avatar_router
from conversation import router as conversation_router
from users import router as user_router


def create_app() -> FastAPI:
    app = FastAPI(title="NexusChat API")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://127.0.0.1:5500",
            "http://localhost:5500",
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.include_router(user_router, tags=["users"])
    app.include_router(conversation_router, tags=["conversations"])
    app.include_router(avatar_router, tags=["avatar"])

    @app.get("/")
    def root():
        return {"message": "Les APIS Nexuschat sont entrain de tournées :)"}

    @app.get("/config/giphy")
    def giphy_config():
        return {"apiKey": os.getenv("GIPHY_API_KEY", "").strip()}

    return app


app = create_app()
