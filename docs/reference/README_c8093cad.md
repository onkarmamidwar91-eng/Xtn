# Coaching Class ERP Management System

Web application for managing academic, administrative, and financial operations of a coaching institute.

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, React Router, Axios
- **Backend:** Python Django, Django REST Framework, PostgreSQL, JWT

## Project Structure

```text
ERP/
├── frontend/
│   └── src/
│       ├── app/          # App root and route definitions
│       ├── components/   # Layout and reusable UI components
│       ├── config/       # Site configuration and navigation
│       ├── mocks/        # Mock datasets
│       ├── services/     # Async API/service layer
│       └── pages/        # Route-level pages
└── backend/              # Django REST API service
```

## Getting Started (Frontend)

```bash
cd frontend
npm install
npm run dev
```

Copy `.env.example` to `.env` to configure environment variables:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_USE_MOCK_API=true
```

Set `VITE_USE_MOCK_API=false` when connecting to the live Django REST API.

## Available Scripts

Run inside `frontend/`:

- `npm run dev` — start local dev server
- `npm run build` — build for production
- `npm run lint` — run ESLint checks
- `npm run preview` — preview production build
