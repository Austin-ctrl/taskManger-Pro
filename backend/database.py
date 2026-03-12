from sqlalchemy import create_engine, Column, Integer, String, Boolean, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker

# 1. Database URL
# We are using SQLite, which stores the database in a local file named 'tasks.db'
SQLALCHEMY_DATABASE_URL = "sqlite:///./tasks.db"

# 2. Setup the Engine
# The engine is the starting point for any SQLAlchemy application. It's the "home base" 
# for the actual database and its DBAPI, delivered to the SQLAlchemy application 
# through a connection pool and a Dialect, which describes how to talk to a specific kind of database/DBAPI combination.
# "check_same_thread": False is needed only for SQLite. It allows FastAPI to use the same database connection across different threads.
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)

# 3. Create a Session Local class
# Each instance of the SessionLocal class will be a database session.
# We turn off autocommit and autoflush so we have exact control over when data is saved to the database.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 4. Create a Base class
# We will use this Base class to create our database models (classes). 
# SQLAlchemy will look at classes inheriting from Base to understand what tables to create in the database.
Base = declarative_base()

# 5. Define the Database Model (The actual Table structure)
class Task(Base):
    # This tells SQLAlchemy the name of the table to create in the database
    __tablename__ = "tasks"

    # Define the columns (fields) in our 'tasks' table
    # Integer primary key: A unique ID for every task (1, 2, 3...)
    id = Column(Integer, primary_key=True, index=True)
    
    # String for the task name, we index it to make searches faster if needed
    name = Column(String, index=True)
    
    # DateTime to store when the task is due. nullable=True means this field is optional
    due_date = Column(DateTime, nullable=True)
    
    # Boolean to track if a task is done or not. It defaults to False when a new task is created
    completed = Column(Boolean, default=False)
