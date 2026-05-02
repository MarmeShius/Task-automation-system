import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE = 'http://localhost:4000/api';

function formatDate(value) {
  return new Date(value).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [progress, setProgress] = useState({ total: 0, completed: 0, pending: 0, completionRate: 0 });
  const [form, setForm] = useState({ title: '', assignee: '', dueAt: '', description: '' });
  const [error, setError] = useState('');

  const dueSoon = useMemo(() => {
    const now = new Date();
    const soon = new Date(now.getTime() + 1000 * 60 * 60);
    return tasks.filter((task) => !task.completed && new Date(task.dueAt) <= soon && new Date(task.dueAt) >= now);
  }, [tasks]);

  const overdue = useMemo(() => tasks.filter((task) => !task.completed && new Date(task.dueAt) < new Date()), [tasks]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tasksRes, progressRes] = await Promise.all([
          axios.get(`${API_BASE}/tasks`),
          axios.get(`${API_BASE}/admin/progress`),
        ]);
        setTasks(tasksRes.data);
        setProgress(progressRes.data.progress);
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!('Notification' in window)) {
      return;
    }

    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    if (Notification.permission === 'granted' && dueSoon.length > 0) {
      dueSoon.forEach((task) => {
        new Notification('Task Reminder', {
          body: `${task.title} is due at ${formatDate(task.dueAt)}`,
        });
      });
    }
  }, [dueSoon]);

  const refresh = async () => {
    try {
      const [tasksRes, progressRes] = await Promise.all([
        axios.get(`${API_BASE}/tasks`),
        axios.get(`${API_BASE}/admin/progress`),
      ]);
      setTasks(tasksRes.data);
      setProgress(progressRes.data.progress);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.title || !form.assignee || !form.dueAt) {
      setError('Title, assignee, and due date are required.');
      return;
    }

    try {
      await axios.post(`${API_BASE}/tasks`, form);
      setForm({ title: '', assignee: '', dueAt: '', description: '' });
      refresh();
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to create task.');
    }
  };

  const completeTask = async (id) => {
    try {
      await axios.patch(`${API_BASE}/tasks/${id}/complete`);
      refresh();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="app-shell">
      <header>
        <h1>Intern Task Automation</h1>
        <p>Automated reminders, task assignment, and admin progress monitoring.</p>
      </header>

      <section className="dashboard-cards">
        <div className="card">
          <h2>Progress</h2>
          <p>Total tasks: {progress.total}</p>
          <p>Completed: {progress.completed}</p>
          <p>Pending: {progress.pending}</p>
          <p>Completion rate: {progress.completionRate}%</p>
        </div>
        <div className="card reminder-card">
          <h2>Reminders</h2>
          <p>{overdue.length} overdue task(s)</p>
          <p>{dueSoon.length} task(s) due within 1 hour</p>
        </div>
      </section>

      {dueSoon.length > 0 && (
        <section className="alert-banner">
          <strong>Reminder:</strong> {dueSoon.length} task(s) are due soon.
        </section>
      )}

      <section className="task-form">
        <h2>Create new task</h2>
        <form onSubmit={handleSubmit}>
          <label>
            Title
            <input
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            />
          </label>
          <label>
            Assignee
            <input
              value={form.assignee}
              onChange={(e) => setForm((prev) => ({ ...prev, assignee: e.target.value }))}
            />
          </label>
          <label>
            Due at
            <input
              type="datetime-local"
              value={form.dueAt}
              onChange={(e) => setForm((prev) => ({ ...prev, dueAt: e.target.value }))}
            />
          </label>
          <label>
            Description
            <textarea
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button type="submit">Create Task</button>
        </form>
      </section>

      <section className="task-list">
        <div className="list-header">
          <h2>Task list</h2>
          <button onClick={refresh}>Refresh</button>
        </div>
        <div className="tasks-grid">
          {tasks.map((task) => (
            <div key={task.id} className={`task-card ${task.completed ? 'completed' : ''}`}>
              <div className="task-top">
                <h3>{task.title}</h3>
                <span>{task.assignee}</span>
              </div>
              <p>{task.description}</p>
              <div className="task-meta">
                <span>Due {formatDate(task.dueAt)}</span>
                <span>{task.completed ? 'Completed' : 'Pending'}</span>
              </div>
              {!task.completed && (
                <button onClick={() => completeTask(task.id)}>Mark complete</button>
              )}
            </div>
          ))}
          {tasks.length === 0 && <p>No tasks available yet.</p>}
        </div>
      </section>
    </div>
  );
}

export default App;
