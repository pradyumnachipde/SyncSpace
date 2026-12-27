# SyncSpace

A multi-tenant full-stack project management, issue tracking, and team collaboration platform built with **Django REST Framework** and **React (Vite)**. Designed with a zero-radius neobrutalist aesthetic, tactile 3D interactions, persistent dark mode, and Android-responsive layouts.

---

## Live Demo & API Docs

- **Live App (Vercel):** `https://sync-space-tz5k.vercel.app`
- **Backend API (Render):** `https://syncspace-1-01jg.onrender.com`
- **Interactive API Docs (Swagger UI):** `https://syncspace-1-01jg.onrender.com/api/schema/swagger-ui/`

> **Note:** The backend is hosted on Render's free tier and spins down after ~15 minutes of inactivity. The first request after a pause may take 30–50 seconds to wake up.

---

## Key Features

### Project & Issue Tracking
- **Multi-Tenant Workspaces (`Teams`):** Create teams, generate/share 6-character invite codes, and manage member roles (`OWNER` / `MEMBER`).
- **Kanban Project Board:** Track issues across `Todo`, `In Progress`, `In Review`, and `Done` columns with search, filters, subtasks, comments, and activity logging.
- **Task Dependencies with Cycle Prevention:** Link issues using self-referential `blocked_by` relationships backed by **DFS (Depth-First Search) circular dependency detection** in the Django serializer to prevent deadlocks (e.g., `A → B → C → A`).
- **CSV Export:** One-click export of filtered project issues directly from the board.

### Productivity & Analytics
- **Global Command Palette (`Ctrl + K` / `Cmd + K`):** Capture-phase keyboard shortcut (plus a clickable dashboard search button) for instant navigation across teams, projects, and issues.
- **Dashboard Analytics:** Interactive **Recharts** bar charts breaking down issues by status and priority, live stat cards, manual refresh, and a recent activity feed.
- **Team Chat:** Workspace-scoped messaging with `@username` / `@all` mentions, quick-tag member sidebar, and file/image attachments.

### UI & UX
- **Neobrutalist 3D Tactile Theme:** Zero-radius borders, hard-offset shadows, and mechanical press animations.
- **Persistent Dark Mode:** High-contrast dark palette saved in `localStorage`.
- **Android & Mobile Responsive:** Sticky compact navigation bar, horizontally swipeable Kanban columns, stacked chat/chart layouts, and 16px input sizing to prevent mobile browser auto-zoom.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, React Router, Axios, Recharts, React Hot Toast, React Icons |
| **Backend** | Python, Django, Django REST Framework, `rest_framework_simplejwt`, `django-filter`, `drf-spectacular`, `python-dotenv` |
| **Database** | PostgreSQL (Production on Render via `dj-database-url`), SQLite (Local Dev) |
| **Static & Serving** | Gunicorn, WhiteNoise |
| **Deployment** | Vercel (Frontend), Render (Backend & PostgreSQL) |

---

## Project Structure

```text
SyncSpace/
├── backend/
│   ├── api/                 # Models, serializers (DFS cycle check), views, migrations
│   ├── config/              # Django settings, URLs, WSGI/ASGI
│   ├── build.sh             # Render build script (install, collectstatic, migrate)
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios instance with VITE_API_URL & JWT interceptors
│   │   ├── components/      # CommandPalette and reusable UI components
│   │   ├── context/         # AuthContext (JWT login/logout/user state)
│   │   ├── layouts/         # DashboardLayout (sidebar, dark mode toggle, nav)
│   │   ├── pages/           # Dashboard, Teams, Projects, ProjectBoard, TeamChat, Auth
│   │   └── styles/          # Neobrutalist 3D, dark mode, and mobile CSS (index.css)
│   ├── vercel.json          # SPA rewrite rule for React Router
│   ├── index.html
│   └── package.json
└── README.md
```

---

## Local Development Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- Git

### 1. Clone the Repository
```bash
git clone [https://github.com/pradyumnachipde/SyncSpace.git](https://github.com/pradyumnachipde/SyncSpace.git)
cd SyncSpace
```

### 2. Backend Setup (Django)
```bash
cd backend
python -m venv env

# Windows PowerShell
env\Scripts\activate
# macOS / Linux
# source env/bin/activate

pip install -r requirements.txt
```

Create a `backend/.env` file:
```env
SECRET_KEY=your-local-dev-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

Run migrations and start the server:
```bash
python manage.py makemigrations
python manage.py migrate
python manage.py runserver
```
The API will run at `http://localhost:8000/api/`.

### 3. Frontend Setup (React + Vite)
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
The app will run at `http://localhost:5173`.

---

## Environment Variables

### Backend (Render)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `SECRET_KEY` | Django cryptographic signing key | `<long-random-string>` |
| `DEBUG` | Disable debug mode in production | `False` |
| `ALLOWED_HOSTS` | Comma-separated allowed hostnames | `.onrender.com` |
| `DATABASE_URL` | PostgreSQL connection string | Render Internal DB URL |
| `CORS_ALLOWED_ORIGINS` | Allowed frontend origins | `http://localhost:5173,https://your-app.vercel.app` |

### Frontend (Vercel)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_API_URL` | Base URL for the deployed Django API | `https://syncspace-1-01jg.onrender.com/api` |

---

## Notes on File Attachments & Storage

Team Chat file and image attachments are currently stored locally in the backend's `/media/` directory. Because free-tier cloud hosting platforms (such as Render) use an **ephemeral filesystem**, uploaded attachments are reset whenever the backend service restarts or redeploys. For a persistent production setup, media storage can be migrated to cloud object storage (such as **AWS S3** or **Cloudinary**) using `django-storages`.

---

## Future Improvements

- **Real-Time Team Chat:** Upgrade REST-based messaging to WebSockets using **Django Channels + Redis**.
- **Persistent Media Storage:** Integrate AWS S3 or Cloudinary for durable chat attachments.
- **Role-Based Permissions & Notifications:** Add granular per-project permissions and email/in-app notifications for `@mentions` and task assignments.
