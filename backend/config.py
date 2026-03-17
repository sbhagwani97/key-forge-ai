from pydantic_settings import BaseSettings
from typing import Literal

class Settings(BaseSettings):
    # Core
    DATABASE_URL: str = "sqlite+aiosqlite:///keyforge.db"
    JWT_SECRET: str = "super_secret_temporary_key_for_local_dev"
    ENCRYPTION_KEY: str = "super_secret_temporary_encryption_for_local"

    # Instance config
    KEYFORGE_MODE: Literal["org", "agency"] = "org"
    KEYFORGE_INSTANCE_NAME: str = "KeyForge Local"

    # Security
    JWT_EXPIRY_HOURS: int = 24

    # CORS
    ALLOWED_ORIGINS: list[str] = [
        "http://localhost:5001", 
        "http://localhost:4400", 
        "http://127.0.0.1:4400",
        "http://localhost:3000"
    ]

    class Config:
        env_file = ".env"

settings = Settings()
