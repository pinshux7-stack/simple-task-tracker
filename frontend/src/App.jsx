
import { useState, useEffect } from 'react';
import API from './api';
import Auth from './Auth';
import './App.css';

function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null;
    } catch {
      return null;
    }
  });

  const [tasks, setTasks] = useState([]);

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('darkMode') === 'true';
  });

  const [activePage, setActivePage] = useState('Dashboard');
  const [showForm, setShowForm] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Save theme preference
  useEffect(() => {
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  // Fetch tasks for the logged-in user
  useEffect(() => {
    let cancelled = false;

    async function fetchTasks() {
      if (!user) {
        setTasks([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const response = await API.get('/tasks');

        if (!cancelled) {
          setTasks(response.data);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError('Unable to load tasks. Please check your login and backend.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchTasks();

    return () => {
      cancelled = true;
    };
  }, [user]);

  // Handle successful login
  function handleLogin(loggedInUser) {
    setUser(loggedInUser);
    setActivePage('Dashboard');
    setError('');
  }

  // Handle logout
  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setUser(null);
    setTasks([]);
    setActivePage('Dashboard');
    closeForm();
    setError('');
  }

  const completedTasks = tasks.filter(task => task.completed);
  const pendingTasks = tasks.filter(task => !task.completed);
  const importantTasks = tasks.filter(task => task.important);

  function closeForm() {
    setShowForm(false);
    setEditingTaskId(null);
    setTitle('');
    setDescription('');
  }

  function openAddForm() {
    setEditingTaskId(null);
    setTitle('');
    setDescription('');
    setShowForm(true);
  }

  function openEditForm(task) {
    setEditingTaskId(task._id);
    setTitle(task.title);
    setDescription(task.description);
    setShowForm(true);
  }

  // Add or edit task
  async function saveTask(e) {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      if (editingTaskId !== null) {
        const response = await API.put(`/tasks/${editingTaskId}`, {
          title: title.trim(),
          description: description.trim(),
        });

        setTasks(prev =>
          prev.map(task =>
            task._id === editingTaskId ? response.data : task
          )
        );
      } else {
        const response = await API.post('/tasks', {
          title: title.trim(),
          description: description.trim(),
        });

        setTasks(prev => [...prev, response.data]);
      }

      setError('');
      closeForm();
    } catch (err) {
      setError('Unable to save task. Please try again.');
    }
  }

  // Mark task completed or pending
  async function toggleTask(id) {
    const task = tasks.find(task => task._id === id);

    if (!task) return;

    try {
      const response = await API.put(`/tasks/${id}`, {
        completed: !task.completed,
      });

      setTasks(prev =>
        prev.map(item =>
          item._id === id ? response.data : item
        )
      );

      setError('');
    } catch (err) {
      setError('Unable to update task status.');
    }
  }

  // Mark or unmark important
  async function toggleImportant(id) {
    const task = tasks.find(task => task._id === id);

    if (!task) return;

    try {
      const response = await API.put(`/tasks/${id}`, {
        important: !task.important,
      });

      setTasks(prev =>
        prev.map(item =>
          item._id === id ? response.data : item
        )
      );

      setError('');
    } catch (err) {
      setError('Unable to update important status.');
    }
  }

  // Delete task
  async function deleteTask(id) {
    try {
      await API.delete(`/tasks/${id}`);

      setTasks(prev =>
        prev.filter(task => task._id !== id)
      );

      setError('');
    } catch (err) {
      setError('Unable to delete task.');
    }
  }

  function renderTask(task) {
    return (
      <div className="task-card" key={task._id}>
        <div className="task-details">
          <h3 className={task.completed ? 'completed-task' : ''}>
            {task.title}
          </h3>

          <p>{task.description || 'No description provided.'}</p>

          <label className="complete-label">
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => toggleTask(task._id)}
            />

            {task.completed
              ? 'Completed (uncheck to restore)'
              : 'Mark as completed'}
          </label>
        </div>

        <div className="task-actions">
          <button
            className={`star-button ${task.important ? 'starred' : ''}`}
            onClick={() => toggleImportant(task._id)}
            title={task.important ? 'Remove from Important' : 'Mark as Important'}
          >
            {task.important ? '★' : '☆'}
          </button>

          <button
            className="edit-button"
            onClick={() => openEditForm(task)}
          >
            Edit
          </button>

          <button
            className="delete-button"
            onClick={() => deleteTask(task._id)}
          >
            Delete
          </button>
        </div>
      </div>
    );
  }

  function renderForm() {
    return (
      <form className="task-form" onSubmit={saveTask}>
        <h3>{editingTaskId !== null ? 'Edit Task' : 'Create a New Task'}</h3>

        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
        />

        <textarea
          placeholder="Task description"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />

        <div className="form-actions">
          <button type="submit" className="add-button">
            {editingTaskId !== null ? 'Save Changes' : 'Save Task'}
          </button>

          <button type="button" className="cancel-button" onClick={closeForm}>
            Cancel
          </button>
        </div>
      </form>
    );
  }

  // Show login or registration page when logged out
  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className={`app ${darkMode ? 'dark-theme' : ''}`}>

      {/* SIDEBAR */}

      <aside className="sidebar">
        <h2>TaskFlow</h2>

        <nav>
          {['Dashboard', 'My Tasks', 'Important', 'Settings'].map(page => (
            <button
              key={page}
              className={`nav-button ${activePage === page ? 'active' : ''}`}
              onClick={() => {
                setActivePage(page);
                closeForm();
              }}
            >
              {page === 'Dashboard' && '☑ '}
              {page === 'My Tasks' && '📋 '}
              {page === 'Important' && '⭐ '}
              {page === 'Settings' && '⚙ '}
              {page}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <p>Stay productive!</p>
          <small>One task at a time.</small>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        <header className="topbar">
          <div>
            <h1>
              {activePage === 'Dashboard' && 'My Dashboard'}
              {activePage === 'My Tasks' && 'My Tasks'}
              {activePage === 'Important' && '⭐ Important'}
              {activePage === 'Settings' && '⚙️ Settings'}
            </h1>

            <p>
              {activePage === 'Dashboard' && `Welcome back, ${user.name}!`}
              {activePage === 'My Tasks' && 'Manage all your daily activities.'}
              {activePage === 'Important' && 'Your starred tasks in one place.'}
              {activePage === 'Settings' && 'Personalize your TaskFlow experience.'}
            </p>
          </div>

          <div className="topbar-actions">
            <button
              className="theme-toggle"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
            </button>

            <div className="profile">
              {user.name?.charAt(0).toUpperCase() || 'U'}
            </div>

            <button
              className="theme-toggle"
              onClick={handleLogout}
            >
              Log Out
            </button>
          </div>
        </header>

        {error && <p className="empty-message">{error}</p>}

        {loading ? (
          <p>Loading your tasks...</p>
        ) : (

          <>

            {/* DASHBOARD PAGE */}

            {activePage === 'Dashboard' && (
              <>
                <section className="stats-container">
                  <div className="stat-card">
                    <h3>Total Tasks</h3>
                    <p>{tasks.length}</p>
                  </div>

                  <div className="stat-card">
                    <h3>Completed</h3>
                    <p>{completedTasks.length}</p>
                  </div>

                  <div className="stat-card">
                    <h3>Pending</h3>
                    <p>{pendingTasks.length}</p>
                  </div>
                </section>

                <section className="task-section">
                  <div className="section-heading">
                    <div>
                      <h2>Task Overview</h2>
                      <p>Here's your current progress.</p>
                    </div>

                    <button className="add-button" onClick={openAddForm}>
                      + Add New Task
                    </button>
                  </div>

                  {showForm && renderForm()}

                  <div className="task-list-section">
                    <h3>Pending Tasks ({pendingTasks.length})</h3>

                    {pendingTasks.length > 0
                      ? pendingTasks.map(renderTask)
                      : <p className="empty-message">No pending tasks. Great job!</p>}
                  </div>

                  <div className="completed-section">
                    <h3>Completed Tasks ({completedTasks.length})</h3>

                    {completedTasks.length > 0
                      ? completedTasks.map(renderTask)
                      : <p className="empty-message">Completed tasks will appear here.</p>}
                  </div>
                </section>
              </>
            )}

            {/* MY TASKS PAGE */}

            {activePage === 'My Tasks' && (
              <section className="task-section">
                <div className="section-heading">
                  <div></div>

                  <button className="add-button" onClick={openAddForm}>
                    + Add New Task
                  </button>
                </div>

                {showForm && renderForm()}

                {tasks.length > 0
                  ? tasks.map(renderTask)
                  : <p className="empty-message">No tasks yet. Add your first task!</p>}
              </section>
            )}

            {/* IMPORTANT PAGE */}

            {activePage === 'Important' && (
              <section className="task-section important-page">
                {importantTasks.length > 0
                  ? importantTasks.map(renderTask)
                  : <p className="empty-message">
                      No important tasks yet. Star a task to add it here.
                    </p>}
              </section>
            )}

            {/* SETTINGS PAGE */}

            {activePage === 'Settings' && (
              <section className="task-section settings-page">

                <div className="settings-card">
                  <h3>🎨 Appearance</h3>
                  <p>Customize how your TaskFlow dashboard looks.</p>

                  <div className="setting-option">
                    <div>
                      <h4>Theme Preference</h4>
                      <p>Choose between light and dark mode.</p>
                    </div>

                    <button
                      className="theme-toggle"
                      onClick={() => setDarkMode(!darkMode)}
                    >
                      {darkMode
                        ? '☀️ Switch to Light Mode'
                        : '🌙 Switch to Dark Mode'}
                    </button>
                  </div>

                  <p className="current-theme">
                    Current theme: {darkMode ? 'Dark Mode' : 'Light Mode'}
                  </p>
                </div>

                <div className="settings-card">
                  <h3>📋 Task Management</h3>
                  <p>Keep your daily work organized and manageable.</p>

                  <div className="setting-info">
                    <h4>Organize Your Tasks</h4>
                    <p>
                      Add, edit, complete, delete and mark important tasks
                      from your dashboard.
                    </p>
                  </div>
                </div>

                <div className="settings-card">
                  <h3>ℹ️ About TaskFlow</h3>
                  <p>Your personal task management dashboard.</p>

                  <div className="setting-info">
                    <h4>TaskFlow</h4>
                    <p>Version 1.0</p>
                    <p>Built to make everyday task management simpler.</p>
                  </div>
                </div>

              </section>
            )}

          </>
        )}

      </main>
    </div>
  );
}

export default App;
