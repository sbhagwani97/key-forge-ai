# KeyForge AI

KeyForge AI is a high-performance LLM gateway and proxy engine designed for reliability, observability, and ease of use. It allows you to manage multiple LLM providers, track usage with virtual keys, and provides a unified API for your applications.

## Features

- **Unified API Gateway**: Proxy requests to various LLM providers (OpenAI, Anthropic, etc.) through a single endpoint.
- **Virtual Keys**: Create and manage virtual keys with usage limits and tracking.
- **Observability**: Detailed logging and analytics for all LLM requests.
- **Performance**: Built with FastAPI for high concurrency and low latency.
- **Modern Dashboard**: A sleek React + shadcn/ui dashboard for managing your keys, providers, and viewing logs.

## Tech Stack

- **Backend**: FastAPI, SQLAlchemy (async, SQLite), Alembic.
- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v4 + shadcn/ui.
- **Database**: SQLite (persisted in a Docker volume when deployed via Compose).

## Getting Started

### Option 1: Docker Compose (recommended)

```bash
cp .env.example .env       # adjust secrets and settings
docker compose up -d --build
```

- Frontend: http://localhost:4400
- Backend: http://localhost:5001
- API Docs: http://localhost:5001/docs

The backend runs Alembic migrations automatically on startup and stores the SQLite database in the `keyforge-data` volume.

To change the backend URL baked into the frontend (e.g. when deploying beyond localhost), set `VITE_API_URL` in `.env` and rebuild:

```bash
docker compose down
docker compose up -d --build
```

### Option 2: Local development

1.  **Set up the backend**:
    ```bash
    cd backend
    python -m venv venv
    source venv/bin/activate  # On Windows, use `venv\Scripts\activate`
    pip install -r requirements.txt
    cp .env.example .env
    alembic upgrade head
    uvicorn main:app --port 5001 --reload
    ```

2.  **Set up the frontend**:
    ```bash
    cd frontend
    npm install
    npm run dev -- --port 4400
    ```

You can also use the provided startup scripts (they run both steps for you):
- **Windows**: `.\start.ps1`
- **Linux/macOS**: `./start.sh`

## Project Structure

- `backend/`: FastAPI application, models, services, migrations, and Docker config.
- `frontend/`: React + shadcn/ui dashboard, Vite build, nginx config for containerized serving.
- `docker-compose.yml`: Runs both services; frontend on 4400, backend on 5001.
- `start.ps1` / `start.sh`: Utility scripts to start backend and frontend dev servers.