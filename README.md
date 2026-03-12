# Task Manager Pro - Developer Guide

Welcome! This guide is designed to help you understand how this full-stack Task Manager application is built and how you can code it yourself from scratch.

## Project Architecture

This application uses a modern web stack:
1. **Backend:** Python + FastAPI + SQLAlchemy (SQLite database)
2. **Frontend:** React (created with Vite) + Axios + lucide-react (for icons)

---

## Step 1: Setting up the Backend (FastAPI)

1. **Create the Environment:**
   Open a terminal, create a `backend` folder, and navigate into it.
   ```bash
   mkdir backend
   cd backend
   python -m venv venv
   # Activate the virtual environment:
   # Windows: .\venv\Scripts\activate
   # Mac/Linux: source venv/bin/activate
   ```

2. **Install Dependencies:**
   ```bash
   pip install fastapi uvicorn sqlalchemy pydantic[email]
   ```

3. **Create the Database Setup (`backend/database.py`):**
   This file connects our Python backend to a local SQLite database (`tasks.db`). It defines the `Task` model, which represents our table in the database containing columns for `id`, `name`, `due_date`, and `completed`.

4. **Create Data Schemas (`backend/schemas.py`):**
   This file uses `pydantic` to define the shape of the data. When the frontend sends data to create a task, we use `TaskCreate` to validate it. When we send data back to the frontend, we use the `Task` schema so it automatically formats the database results as JSON.

5. **Create the Application Logic (`backend/main.py`):**
   This is the core of our API.
   - We initialize `FastAPI()` and set up CORS so our frontend can securely talk to the backend.
   - We define routes using decorators like `@app.get("/tasks/")`, `@app.post("/tasks/")`, `@app.put("/tasks/{task_id}")`, and `@app.delete("/tasks/{task_id}")`.
   - Each route talks to the database using SQLAlchemy commands (like `db.query()`, `db.add()`, `db.commit()`).

6. **Run the Backend Server:**
   ```bash
   uvicorn main:app --reload
   ```
   *Your API will be running at `http://localhost:8000`*

---

## Step 2: Setting up the Frontend (React + Vite)

1. **Create the React Project:**
   Open a new terminal (leave the backend running) and go into the root project folder (not inside the `backend` folder).
   ```bash
   npm create vite@latest frontend -- --template react
   cd frontend
   npm install
   ```

2. **Install Dependencies:**
   We need `axios` to make HTTP requests, `date-fns` for handling dates, and `lucide-react` for beautiful icons.
   ```bash
   npm install axios date-fns lucide-react
   ```

3. **Configure API Calls (`frontend/src/api.js`):**
   This file contains helper functions (`getTasks`, `createTask`, `updateTask`, `deleteTask`) that use Axios to connect to our FastAPI backend (`http://localhost:8000`). This keeps our React UI code clean.

4. **Add the CSS Styles (`frontend/src/index.css`):**
   You can copy the dark-mode aesthetic from `frontend/index.css`. This file defines global CSS variables for colors to design a premium, glassmorphic dark-mode UI.

5. **Build the Main UI (`frontend/src/App.jsx`):**
   This is our main React component.
   - **State**: We use `useState()` to keep track of tasks, the new task input text, and loading status.
   - **Effects**: We use `useEffect()` to call `fetchTasks()` from `api.js` the moment the app loads.
   - **UI**: We write JSX (which looks like HTML) to draw the headers, the form to add a task, and use `.map()` to loop through our `tasks` state and draw a `div` for each individual task.

6. **Run the Frontend Server:**
   ```bash
   npm run dev
   ```
   *Your app UI will be running at `http://localhost:5173`*

---

## Conclusion

By following these files and reading their block-by-block comments, you should now have a solid understanding of how a modern web application connects a React interface to a Python database API. Happy coding!