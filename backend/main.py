from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import settings
from routers import auth, virtual_keys, providers, models, dashboard, logs, proxy, teams

app = FastAPI(
    title="KeyForge API",
    description="LLM Gateway Management API",
    version="1.0.0"
)

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for local dev to avoid port issues
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "ok", "mode": settings.KEYFORGE_MODE, "instance": settings.KEYFORGE_INSTANCE_NAME}

# Routers will be mounted here in future phases
app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
app.include_router(teams.router, prefix="/teams", tags=["teams"])
app.include_router(virtual_keys.router, prefix="/virtual-keys", tags=["virtual_keys"])
app.include_router(providers.router, prefix="/provider-keys", tags=["provider_keys"])
app.include_router(models.router, prefix="/models", tags=["models"])
app.include_router(logs.router, prefix="/logs", tags=["logs"])

# The core catch-all proxy router (Must be registered last to avoid intercepting priority routes)
app.include_router(proxy.router, tags=["proxy"])
