from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "sqlite:///./liberty_plaza.db"
    groq_api_key: str = ""
    groq_model: str = "llama-3.1-8b-instant"
    cors_origins: str = "http://localhost:5173"

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()