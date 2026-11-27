from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache
from typing import Literal


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=True,
    )

    # App
    # Defaults to production so a deployment that forgets to set this never
    # silently enables the development auth bypass. Local .env sets "development".
    ENVIRONMENT: Literal["development", "production"] = "production"
    FRONTEND_URL: str = "http://localhost:3000"
    BACKEND_URL: str = "http://localhost:8000"
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"
    LOG_LEVEL: str = "INFO"

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://postgres:password@localhost:5432/legalsaathi"

    # Auth
    AUTH_SECRET: str = "change-me-in-production"

    # Supabase
    SUPABASE_URL: str = ""
    SUPABASE_ANON_KEY: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""
    # Legacy HS256 projects: Project Settings → API → JWT Secret.
    # Projects on asymmetric signing keys are verified via the JWKS endpoint instead.
    SUPABASE_JWT_SECRET: str = ""

    # Payments — checkout is refused unless a real gateway is configured.
    PAYMENT_GATEWAY: Literal["none", "razorpay"] = "none"
    # Seed / demo-data endpoints. Never enable in production.
    ENABLE_SEED_ENDPOINTS: bool = False

    # LLM
    LLM_PROVIDER: Literal["openai", "mock"] = "mock"
    LLM_API_KEY: str = ""
    LLM_MODEL: str = "gpt-4o"
    LLM_API_BASE: str = "https://api.openai.com/v1"

    # Embeddings
    EMBEDDING_PROVIDER: Literal["openai", "mock"] = "mock"
    EMBEDDING_MODEL: str = "text-embedding-3-small"
    EMBEDDING_DIMENSIONS: int = 1536

    # OCR
    OCR_PROVIDER: Literal["tesseract", "mock"] = "tesseract"

    # Storage
    STORAGE_PROVIDER: Literal["supabase", "local"] = "local"
    STORAGE_BUCKET: str = "documents"
    STORAGE_ENDPOINT: str = ""

    # File upload
    MAX_FILE_SIZE_MB: int = 20
    ALLOWED_EXTENSIONS: str = "pdf,docx,png,jpg,jpeg"

    @property
    def allowed_extensions_list(self) -> list[str]:
        return [ext.strip().lower() for ext in self.ALLOWED_EXTENSIONS.split(",") if ext.strip()]

    @property
    def allowed_cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    @property
    def max_file_size_bytes(self) -> int:
        return self.MAX_FILE_SIZE_MB * 1024 * 1024

    @property
    def is_development(self) -> bool:
        return self.ENVIRONMENT == "development"

    @property
    def dev_auth_bypass(self) -> bool:
        """Single shared dev user — only when explicitly in development without Supabase."""
        return self.is_development and not self.SUPABASE_URL

    def production_config_errors(self) -> list[str]:
        """Settings that must be present before the API may serve production traffic."""
        if self.is_development:
            return []
        errors = []
        if not self.SUPABASE_URL:
            errors.append("SUPABASE_URL is required in production (authentication).")
        if "password@" in self.DATABASE_URL:
            errors.append("DATABASE_URL still uses the default development password.")
        return errors


@lru_cache
def get_settings() -> Settings:
    return Settings()
