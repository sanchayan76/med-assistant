# Med Assistant Deployment Guide

This project consists of a Next.js frontend and a Flask backend.

## 🚀 Quick Start (Docker)

The easiest way to run the entire stack is using Docker Compose.

1. **Clone the repository**
2. **Run with Docker Compose:**
   ```bash
   docker-compose up --build
   ```
   - Frontend: [http://localhost:3000](http://localhost:3000)
   - Backend: [http://localhost:5000](http://localhost:5000)

---

## 🛠️ Manual Deployment

### 1. Backend (Flask)

The backend is a Python Flask app. You can deploy it to platforms like **Render**, **Railway**, or a **VPS**.

**Prerequisites:**
- Python 3.10+
- Pip

**Steps:**
1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Run with Gunicorn (Production):
   ```bash
   gunicorn --bind 0.0.0.0:5000 app:app
   ```
   *Note: Ensure the `uploads/` directory exists and has write permissions.*

**Environment Variables:**
- `FLASK_ENV`: Set to `production`.

---

### 2. Frontend (Next.js)

The frontend can be deployed to **Vercel** (recommended), **Netlify**, or any Node.js hosting.

**Steps:**
1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Build the app:
   ```bash
   pnpm build
   ```
3. Start the app:
   ```bash
   pnpm start
   ```

**Environment Variables:**
- `NEXT_PUBLIC_BACKEND_URL`: The URL where your Flask backend is hosted (e.g., `https://your-backend.onrender.com`).

---

## 🌐 Recommended Deployment Platforms

| Component | Platform | Why? |
| :--- | :--- | :--- |
| **Frontend** | [Vercel](https://vercel.com) | Best-in-class support for Next.js, easy CI/CD. |
| **Backend** | [Render](https://render.com) | Simple Flask deployment, supports persistent disks for uploads. |
| **Full Stack** | [Railway](https://railway.app) | Excellent for multi-service apps (Next.js + Flask). |

## 📁 Project Structure

- `app.py`: Main Flask entry point.
- `brain.py`: AI logic and PDF processing.
- `src/app/`: Next.js application (App Router).
- `requirements.txt`: Python dependencies.
- `Dockerfile.backend`: Container config for the backend.
- `Dockerfile.frontend`: Container config for the frontend.
- `docker-compose.yml`: Unified local development/deployment.
