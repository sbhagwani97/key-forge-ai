# KeyForge AI

KeyForge AI is a high-performance LLM gateway and proxy engine designed for reliability, observability, and ease of use. It allows you to manage multiple LLM providers, track usage with virtual keys, and provides a unified API for your applications.

## Features

- **Unified API Gateway**: Proxy requests to various LLM providers (OpenAI, Anthropic, etc.) through a single endpoint.
- **Virtual Keys**: Create and manage virtual keys with usage limits and tracking.
- **Observability**: Detailed logging and analytics for all LLM requests.
- **Performance**: Built with FastAPI for high concurrency and low latency.
- **Modern Dashboard**: A sleek, premium web interface for managing your keys, providers, and viewing logs.

## Tech Stack

- **Backend**: FastAPI, SQLAlchemy (SQLite), Alembic.
- **Frontend**: Vanilla HTML/JS with premium CSS styling.
- **Database**: SQLite.

## Getting Started

### Prerequisites

- Python 3.9+
- Node.js (for frontend development, optional)

### Installation

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/sbhagwani97/key-forge-ai.git
    cd key-forge-ai
    ```

2.  **Set up the backend**:
    ```bash
    cd backend
    python -m venv venv
    source venv/bin/activate  # On Windows, use `venv\Scripts\activate`
    pip install -r requirements.txt
    ```

3.  **Configure environment variables**:
    Copy `.env.example` to `.env` and fill in your configuration.
    ```bash
    cp .env.example .env
    ```

4.  **Run the application**:
    You can use the provided startup scripts:
    - **Windows**: `.\start.ps1`
    - **Linux/macOS**: `./start.sh`

## Project Structure

- `backend/`: FastAPI application, models, services, and migrations.
- `frontend/`: Dashboard and management interface.
- `start.ps1` / `start.sh`: Utility scripts to start both backend and frontend.

## License

MIT
