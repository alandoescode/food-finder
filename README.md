# Food Scraper & Grocery Tracker

A full-stack grocery price tracking project with a React + Vite frontend, FastAPI backend, PostgreSQL storage, and a scraper/data loader for grocery product data.

## Features

- Search products by name or brand
- Filter results by store and other product attributes
- Display popular/random items on the home screen
- Product detail pages with price history and similar product links
- Backend API powered by FastAPI and SQLAlchemy
- PostgreSQL-backed item, store, and price history storage
- Data ingestion from a grocery API scraper

## Repository Structure

- `app/` - Frontend React application using TypeScript and Vite
- `backend/` - Python backend, database setup, and scraper/data loader
- `backend/api/` - FastAPI application and database models/schemas
- `backend/data_loader.py` - Script to create tables and import scraped data
- `backend/scraper.py` - Scraper logic for querying the grocery API
- `requirements.txt` - Python dependencies for backend and data loader

## Tech Stack

- Frontend: React (TypeScript, Vite)
- Backend: FastAPI (SQLAlchemy, Pydantic)
- Database: PostgreSQL
- Scraper: `curl_cffi`

## Backend Setup

1. Install backend dependencies:

```powershell
cd backend
python -m pip install -r ..\requirements.txt
```

2. Create a PostgreSQL database and user.

3. Add database credentials to a `.env` file in `backend/`:

```env
DB_USER=your_db_user
DB_PASSWORD=your_db_password
```

4. Run the API server:

```powershell
cd backend
python api\api.py
```

> The backend listens on `http://localhost:8000` by default.

## Data Loader / Scraper

The data loader imports grocery product data into PostgreSQL.

1. Ensure PostgreSQL is running and the credentials in `backend/data_loader.py` or `.env` are correct.
2. Run the loader:

```powershell
cd backend
python data_loader.py
```

3. On Windows, the provided helper batch file can be used:

```powershell
backend\run.bat
```

## Frontend Setup

1. Install frontend dependencies:

```powershell
cd app
npm install
```

2. Run the frontend development server:

```powershell
npm run dev
```

3. Open the local Vite URL shown in your terminal (usually `http://localhost:5173`).

## API Endpoints

- `GET /` - List popular items; optional query parameter `random`
- `GET /search` - Search items with parameters `query`, `filters`, `page`, `page_size`
- `GET /search/filters` - Retrieve available filter values
- `GET /p/{item_id}` - Get item details by item ID

## Notes

- `backend/api/database.py` & `backend/data_loader.py` uses environment variables for DB credentials.
- Search and filter support is currently implemented for store filtering and can be extended.
- The scraper targets a grocery API endpoint and includes basic retry and rate-limit handling.

## Future Improvements

- Add full pagination and filter support in the frontend
- Improve product popularity ranking logic in `backend/api/crud.py`
- Add authentication or user-specific watchlists
- Add better error handling and production deployment support