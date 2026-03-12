from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

# Import our database setup and models, and our Pydantic schemas
import database
import schemas

# 1. Create the Database Tables
# This line tells SQLAlchemy to create the database file (tasks.db) and any tables defined in database.py 
# (like our 'tasks' table) if they don't already exist.
database.Base.metadata.create_all(bind=database.engine)

# 2. Initialize the FastAPI application
app = FastAPI(title="Task Manager API")

# 3. Setup CORS (Cross-Origin Resource Sharing)
# This is crucial for web development! It allows our React frontend (running on e.g., localhost:5173) 
# to talk to our FastAPI backend (running on localhost:8000). 
# Without this, the browser would block the requests to protect the user.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In development, we allow any origin to connect. In production, you'd specify your frontend's actual URL.
    allow_credentials=True,
    allow_methods=["*"], # Allow all HTTP methods (GET, POST, PUT, DELETE)
    allow_headers=["*"], # Allow all headers
)

# 4. Database Dependency
# This is a helper function that creates a new database session for each request, 
# and then automatically closes it when the request is done. 
# We will use this in our route functions to talk to the database.
def get_db():
    db = database.SessionLocal() # Open connection
    try:
        yield db # Give the connection to the route
    finally:
        db.close() # Always close the connection afterwards!

# 5. API Routes (Endpoints)

# GET /tasks/ - Fetch all tasks
# response_model=List[schemas.Task] tells FastAPI to return a list of our Task schema objects as JSON.
@app.get("/tasks/", response_model=List[schemas.Task])
def read_tasks(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    # Query all tasks from the database
    # We order them so uncompleted tasks show up first, and then order by due date.
    tasks = db.query(database.Task).order_by(
        database.Task.completed, 
        database.Task.due_date.asc().nulls_last()
    ).offset(skip).limit(limit).all()
    return tasks

# POST /tasks/ - Create a new task
# We expect the user to send JSON body that matches schemas.TaskCreate.
@app.post("/tasks/", response_model=schemas.Task)
def create_task(task: schemas.TaskCreate, db: Session = Depends(get_db)):
    # Convert the Pydantic schema into a SQLAlchemy database model
    db_task = database.Task(**task.dict())
    
    # Add it to the database session
    db.add(db_task)
    # Commit (save) the changes to the database
    db.commit()
    # Refresh the object to get the newly generated ID from the database
    db.refresh(db_task)
    
    return db_task

# PUT /tasks/{task_id} - Update an existing task
# We take the ID from the URL path, and expect JSON body matching schemas.TaskUpdate.
@app.put("/tasks/{task_id}", response_model=schemas.Task)
def update_task(task_id: int, task: schemas.TaskUpdate, db: Session = Depends(get_db)):
    # 1. Find the task in the database
    db_task = db.query(database.Task).filter(database.Task.id == task_id).first()
    
    # 2. If it doesn't exist, return a 404 Not Found error
    if db_task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # 3. Update the task based on the data sent by the user
    # exclude_unset=True means we only update the fields the user actually sent in the request.
    update_data = task.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_task, key, value)
        
    # 4. Save the changes
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    
    return db_task

# DELETE /tasks/{task_id} - Delete a task
# We take the ID from the URL path.
@app.delete("/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    # 1. Find the task
    db_task = db.query(database.Task).filter(database.Task.id == task_id).first()
    
    # 2. If it doesn't exist, return a 404 Not Found error
    if db_task is None:
        raise HTTPException(status_code=404, detail="Task not found")
        
    # 3. Delete it from the database
    db.delete(db_task)
    db.commit()
    
    # Return a success message
    return {"ok": True}
