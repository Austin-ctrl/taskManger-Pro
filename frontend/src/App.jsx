import { useState, useEffect } from 'react';
import { Check, Trash2, Calendar, ClipboardList, PlusCircle } from 'lucide-react';
import { format, isBefore, isToday, parseISO } from 'date-fns';
import { getTasks, createTask, updateTask, deleteTask } from './api';
import './index.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskDate, setNewTaskDate] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const data = await getTasks();
      setTasks(data);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTaskName.trim()) return;

    try {
      const newTask = await createTask({
        name: newTaskName,
        due_date: newTaskDate ? new Date(newTaskDate).toISOString() : null,
        completed: false
      });
      setTasks([...tasks, newTask].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date) - new Date(b.due_date);
      }));
      setNewTaskName('');
      setNewTaskDate('');
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleToggleTask = async (task) => {
    try {
      const updatedTask = await updateTask(task.id, {
        completed: !task.completed
      });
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

  const handleDeleteTask = async (id) => {
    try {
      await deleteTask(id);
      setTasks(tasks.filter(t => t.id !== id));
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const renderDate = (dateString, completed) => {
    if (!dateString) return null;
    const date = parseISO(dateString);
    const isOverdue = !completed && isBefore(date, new Date()) && !isToday(date);
    
    return (
      <div className={`task-date ${isOverdue ? 'overdue' : ''}`}>
        <Calendar size={14} />
        {format(date, 'MMM d, yyyy')}
        {isOverdue && ' (Overdue)'}
      </div>
    );
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>Task Manager Pro</h1>
        <p>Organize your work, stay on top of deadlines.</p>
      </header>

      <div className="content">
        <form className="task-form" onSubmit={handleCreateTask}>
          <div className="input-group">
            <label>What needs to be done?</label>
            <input 
              type="text" 
              placeholder="e.g., Prepare quarterly presentation" 
              value={newTaskName}
              onChange={(e) => setNewTaskName(e.target.value)}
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

        <div className="task-list">
          {loading ? (
            <div className="empty-state">Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <ClipboardList size={48} className="empty-icon" />
              <h3>No tasks yet</h3>
              <p>Add a task above to get started!</p>
            </div>
          ) : (
            tasks.map(task => (
              <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                <div className="task-content">
                  <button 
                    className="toggle-btn"
                    onClick={() => handleToggleTask(task)}
                    aria-label={task.completed ? "Mark as incomplete" : "Mark as complete"}
                  >
                    {task.completed && <Check size={16} strokeWidth={3} />}
                  </button>
                  <div className="task-info">
                    <span className="task-name">{task.name}</span>
                    {renderDate(task.due_date, task.completed)}
                  </div>
                </div>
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
