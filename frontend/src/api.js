// Axios is a library that makes it easy to send HTTP requests to servers
import axios from 'axios';

// The URL where our FastAPI backend is running
const API_URL = 'http://localhost:8000';

// 'export const' means these functions can be imported into other files, like App.jsx

// 1. Get all tasks 
export const getTasks = async () => {
  // Makes a GET request to http://localhost:8000/tasks/
  const response = await axios.get(`${API_URL}/tasks/`);
  // response.data contains the JSON list of tasks returned by the backend
  return response.data;
};

// 2. Create a new task
export const createTask = async (taskData) => {
  // Makes a POST request and sends the taskData (name, due_date, completed) as the body
  const response = await axios.post(`${API_URL}/tasks/`, taskData);
  return response.data; // Returns the newly created task (with its generated ID)
};

// 3. Update an existing task
export const updateTask = async (id, taskData) => {
  // Makes a PUT request to a specific task's URL, like http://localhost:8000/tasks/5
  const response = await axios.put(`${API_URL}/tasks/${id}`, taskData);
  return response.data; // Returns the updated task
};

// 4. Delete a task
export const deleteTask = async (id) => {
  // Makes a DELETE request to a specific task's URL
  const response = await axios.delete(`${API_URL}/tasks/${id}`);
  return response.data; // Returns a success message
};
