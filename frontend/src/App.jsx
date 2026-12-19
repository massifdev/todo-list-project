
import { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://127.0.0.1:8000/tasks/';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  // Get all tasks from Django
  const fetchTasks = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  // Load tasks when page opens
  useEffect(() => {
    fetchTasks();
  }, []);

  // Add a new task
  const addTask = async () => {
    if (!title.trim()) {
      alert('Please enter a task title');
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          completed: false,
        }),
      });

      if (response.ok) {
        setTitle('');
        setDescription('');
        fetchTasks();
      } else {
        alert('Could not add task');
      }
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  // Mark task complete or incomplete
  const toggleTask = async (task) => {
    try {
      const response = await fetch(`${API_URL}${task.id}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          completed: !task.completed,
        }),
      });

      if (response.ok) fetchTasks();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  // Edit task title
  const editTask = async (task) => {
    const newTitle = prompt(
      'Enter updated task title:',
      task.title
    );

    if (newTitle === null || !newTitle.trim()) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}${task.id}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: newTitle.trim(),
        }),
      });

      if (response.ok) {
        fetchTasks();
      } else {
        alert('Could not update task');
      }
    } catch (error) {
      console.error('Error editing task:', error);
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this task?'
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}${id}/`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchTasks();
      } else {
        alert('Could not delete task');
      }
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  return (
    <div className="container">
      <h1>My To-Do List</h1>

      <div className="input-area">
        <input
          type="text"
          placeholder="Enter task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="text"
          placeholder="Enter description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button onClick={addTask}>Add Task</button>
      </div>

      <h2>My Tasks ({tasks.length})</h2>

      {tasks.length === 0 ? (
        <p>No tasks available. Add your first task!</p>
      ) : (
        <ul>
          {tasks.map((task) => (
            <li key={task.id}>
              <div>
                <span
                  onClick={() => toggleTask(task)}
                  className={task.completed ? 'completed' : ''}
                >
                  {task.title}
                </span>

                <p>{task.description}</p>

                <small>
                  {task.completed ? 'Completed' : 'Pending'}
                </small>
              </div>

              <div>
                <button onClick={() => editTask(task)}>
                  Edit
                </button>

                <button onClick={() => deleteTask(task.id)}>
                  Delete
                  
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;
