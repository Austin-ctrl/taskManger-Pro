import { useState, useEffect } from 'react';
import { Check, Trash2, Calendar, ClipboardList, PlusCircle } from 'lucide-react';
import { format, isBefore, isToday, parseISO } from 'date-fns';

// Import our API functions to talk to the backend
import { getTasks, createTask, updateTask, deleteTask } from './api';
import './index.css';

function App() {
  // --- STATE ---
  // useState lets us store data that can change over time. 
  // When this data changes, React automatically re-draws the screen.
  
  // `tasks` holds the list of tasks. `setTasks` is the function we call to change it.
  const [tasks, setTasks] = useState([]);
  
  // Stores what the user types into the "new task name" input box
  const [newTaskName, setNewTaskName] = useState('');
  
  // Stores the date the user selects from the "due date" input box
  const [newTaskDate, setNewTaskDate] = useState('');
  
  // Tracks whether we are currently loading tasks from the server
  const [loading, setLoading] = useState(true);

  // --- EFFECTS ---
  // useEffect lets us run some code at specific times, like right when the app first loads.
  useEffect(() => {
    // The empty array [] at the end means "only run this once when the App component mounts"
    fetchTasks();
  }, []);

  // --- FUNCTIONS ---
  
  // 1. Fetching Tasks
  // An 'async' function lets us use 'await' inside it to wait for a server response.
  const fetchTasks = async () => {
    try {
      // Fetch tasks from the backend API
      const data = await getTasks();
      // Update our React state with the fetched tasks
      setTasks(data);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      // Whether it succeeded or failed, we are done loading.
      setLoading(false);
    }
  };

  // 2. Creating a Task
  const handleCreateTask = async (e) => {
    // Prevent the webpage from refreshing when the form is submitted
    e.preventDefault();
    
    // Don't do anything if the task name is entirely blank spaces
    if (!newTaskName.trim()) return;

    try {
      // Tell the backend to create the task
      const newTask = await createTask({
        name: newTaskName,
        // If a date was provided, convert it to a standard format (ISO string)
        due_date: newTaskDate ? new Date(newTaskDate).toISOString() : null,
        completed: false
      });
      
      // Update our list of tasks with the new task, and re-sort them
      // We sort so uncompleted tasks show first, and order by due date.
      setTasks([...tasks, newTask].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date) - new Date(b.due_date);
      }));
      
      // Clear the input fields so the user can type a new task
      setNewTaskName('');
      setNewTaskDate('');
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  // 3. Completing / Uncompleting a Task
  const handleToggleTask = async (task) => {
    try {
      // Tell the backend to update the task to the opposite of what it currently is
      const updatedTask = await updateTask(task.id, {
        completed: !task.completed
      });
      
      // Replace the old task with the updated task in our list, and re-sort
      setTasks(tasks.map(t => t.id === task.id ? updatedTask : t).sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date) - new Date(b.due_date);
      }));
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  // 4. Deleting a Task
  const handleDeleteTask = async (id) => {
    try {
      // Tell the backend to delete it
      await deleteTask(id);
      
      // Remove it from our React state by keeping only tasks that DON'T have this ID
      setTasks(tasks.filter(t => t.id !== id));
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  // --- UI HELPERS ---
  
  // A helper function to display a nicely formatted date
  const renderDate = (dateString, completed) => {
    if (!dateString) return null;
    
    const date = parseISO(dateString);
    // Check if the due date is in the past AND it is not today AND it's not completed
    const isOverdue = !completed && isBefore(date, new Date()) && !isToday(date);
    
    return (
      <div className={`task-date ${isOverdue ? 'overdue' : ''}`}>
        <Calendar size={14} />
        {/* Format the date like "Jan 1, 2024" */}
        {format(date, 'MMM d, yyyy')}
        {isOverdue && ' (Overdue)'}
      </div>
    );
  };

  // --- THE UI (JSX) ---
  // This looks like HTML, but it's JSX - we can use React variables inside it using curly braces {}
  return (
    <div className="app-container">
      {/* HEADER SECTION */}
      <header className="header">
        <h1>Task Manager Pro</h1>
        <p>Organize your work, stay on top of deadlines.</p>
      </header>

      <div className="content">
        
        {/* ADD TASK FORM */}
        <form className="task-form" onSubmit={handleCreateTask}>
          <div className="input-group">
            <label>What needs to be done?</label>
            <input 
              type="text" 
              placeholder="e.g., Prepare quarterly presentation" 
              value={newTaskName} // Connects the input box to our React state
              onChange={(e) => setNewTaskName(e.target.value)} // Updates state when the user types
              required
            />
          </div>
          
          <div className="input-group">
            <label>Due Date (Optional)</label>
            <input 
              type="date" 
              value={newTaskDate}
              onChange={(e) => setNewTaskDate(e.target.value)}
            />
          </div>
          
          <button type="submit" className="btn-submit">
            <PlusCircle size={20} />
            Add Task
          </button>
        </form>

        {/* TASK LIST SECTION */}
        <div className="task-list">
          {/* We use ternary operators here (condition ? true : false) to show different things based on the state */}
          {loading ? (
            <div className="empty-state">Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <ClipboardList size={48} className="empty-icon" />
              <h3>No tasks yet</h3>
              <p>Add a task above to get started!</p>
            </div>
          ) : (
            // .map() loops through our list of tasks and creates HTML for each one
            tasks.map(task => (
              <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                <div className="task-content">
                  
                  {/* COMPLETE TOGGLE BUTTON */}
                  <button 
                    className="toggle-btn"
                    onClick={() => handleToggleTask(task)}
                    aria-label={task.completed ? "Mark as incomplete" : "Mark as complete"}
                  >
                    {/* Only show the checkmark icon if the task is completed */}
                    {task.completed && <Check size={16} strokeWidth={3} />}
                  </button>
                  
                  {/* TASK NAME AND DATE */}
                  <div className="task-info">
                    <span className="task-name">{task.name}</span>
                    {/* This calls the helper function we defined earlier */}
                    {renderDate(task.due_date, task.completed)} 
                  </div>
                </div>
                
                {/* DELETE BUTTON */}
                <button 
                  className="delete-btn"
                  onClick={() => handleDeleteTask(task.id)}
                  aria-label="Delete task"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
