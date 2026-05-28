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

## ☁️ Deploying to Render

You can deploy this app to Render in two ways:

### Option A: Blueprints (Recommended)
1. Push your code to a GitHub/GitLab repository.
2. Log in to [Render](https://dashboard.render.com).
3. Click **New +** and select **Blueprint**.
4. Connect your repository.
5. Render will automatically detect the `render.yaml` file and set up both the frontend and backend services for you.

### Option B: Manual Deployment

#### 1. Backend (Flask)
1. Click **New +** -> **Web Service**.
2. Connect your repository.
3. Settings:
   - **Name**: `med-assistant-backend`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn app:app`
4. Click **Create Web Service**.
5. Note down the **Service URL** (e.g., `https://med-assistant-backend.onrender.com`).

#### 2. Frontend (Next.js)
1. Click **New +** -> **Web Service**.
2. Connect your repository.
3. Settings:
   - **Name**: `med-assistant-frontend`
   - **Environment**: `Node`
   - **Build Command**: `pnpm install && pnpm build`
   - **Start Command**: `pnpm start`
4. Add **Environment Variable**:
   - `NEXT_PUBLIC_BACKEND_URL`: [Your Backend Service URL from Step 1]
5. Click **Create Web Service**.

---

## 🛠️ Manual Deployment (General)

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
