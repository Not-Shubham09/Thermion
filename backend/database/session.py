"""
Thermion — Database Session Factory

Creates the async SQLAlchemy engine and session maker.
Used as a FastAPI dependency — inject into route handlers via Depends(get_session).

Owner: Gautam (Backend Engineer)

Usage in a route:
    from backend.database.session import get_session
    from sqlalchemy.ext.asyncio import AsyncSession

    @router.post("/predict")
    async def predict(request: PredictRequest, session: AsyncSession = Depends(get_session)):
        result = await repository.save_telemetry(session, request.model_dump())
        ...
"""

from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from typing import AsyncGenerator
from backend.config.settings import settings
from backend.models.db_models import Base

# Convert postgresql:// → postgresql+asyncpg:// for async driver
_db_url = settings.database_url.replace("postgresql://", "postgresql+asyncpg://", 1)

engine = create_async_engine(
    _db_url,
    echo=settings.backend_debug,   # Log SQL queries in dev mode
    pool_pre_ping=True,             # Verify connection health before use
    pool_size=10,
    max_overflow=20,
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,         # Prevent lazy-load errors after commit
)


async def init_db():
    """
    Create all tables defined in db_models.py.
    Call once on application startup (inside lifespan hook in main.py).
    In production, use Alembic migrations instead.
    """
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def get_session() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency — yields a database session per request."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
