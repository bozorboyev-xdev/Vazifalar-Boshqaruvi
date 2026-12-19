import { useState, useEffect, useMemo } from 'react';
import './App.css';

const STORAGE_KEY = 'vite_task_tracker_v1';

const PRIORITY_LABELS = {
  low: 'Past',
  medium: "O'rta",
  high: 'Yuqori',
};

const STATUS_LABELS = {
  todo: 'Rejada',
  in_progress: 'Jarayonda',
  done: 'Bajarildi',
};

const INITIAL_TASKS = [
  {
    id: 1,
    title: 'React loyihasini Vite bilan sozlash',
    description: 'Boshlang‘ich papkalar va komponentlarni tayyorlash.',
    status: 'done',
    priority: 'high',
    createdAt: '2026-12-19',
  },
  {
    id: 2,
    title: 'CRUD funksiyalarini tekshirish',
    description: 'Vazifa qo‘shish, tahrirlash, o‘chirish va filtrlashni sinash.',
    status: 'in_progress',
    priority: 'medium',
    createdAt: '2026-12-19',
  },
];

export default function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_TASKS;
    } catch {
      return INITIAL_TASKS;
    }
  });

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [status, setStatus] = useState('todo');
  const [editingId, setEditingId] = useState(null);

  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // localStorage ishlamasa o'tkazib yuboramiz
    }
  }, [tasks]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    if (editingId !== null) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === editingId
            ? { ...task, title: trimmedTitle, description: description.trim(), priority, status }
            : task
        )
      );
      setEditingId(null);
    } else {
      const newTask = {
        id: Date.now(),
        title: trimmedTitle,
        description: description.trim(),
        priority,
        status,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setTasks((prev) => [newTask, ...prev]);
    }

    setTitle('');
    setDescription('');
    setPriority('medium');
    setStatus('todo');
  };

  const handleEdit = (task) => {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description);
    setPriority(task.priority);
    setStatus(task.status);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setPriority('medium');
    setStatus('todo');
  };

  const handleDelete = (id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
    if (editingId === id) {
      handleCancelEdit();
    }
  };

  const handleStatusChange = (id, newStatus) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, status: newStatus } : task))
    );
  };

  const stats = useMemo(() => {
    const total = tasks.length;
    const todo = tasks.filter((t) => t.status === 'todo').length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const done = tasks.filter((t) => t.status === 'done').length;
    return { total, todo, inProgress, done };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
      const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        task.title.toLowerCase().includes(q) ||
        task.description.toLowerCase().includes(q);
      return matchesStatus && matchesPriority && matchesSearch;
    });
  }, [tasks, statusFilter, priorityFilter, searchQuery]);

  return (
    <div className="container">
      <header className="header">
        <h1>Vazifalar boshqaruvi</h1>
        <p className="subtitle">CRUD Task Tracker — React + Vite</p>
      </header>

      <section className="stats-grid">
        <div className="stat-card">
          <span className="stat-value">{stats.total}</span>
          <span className="stat-label">Jami</span>
        </div>
        <div className="stat-card stat-todo">
          <span className="stat-value">{stats.todo}</span>
          <span className="stat-label">Rejada</span>
        </div>
        <div className="stat-card stat-progress">
          <span className="stat-value">{stats.inProgress}</span>
          <span className="stat-label">Jarayonda</span>
        </div>
        <div className="stat-card stat-done">
          <span className="stat-value">{stats.done}</span>
          <span className="stat-label">Bajarildi</span>
        </div>
      </section>

      <form className="task-form" onSubmit={handleSubmit}>
        <h2>{editingId !== null ? 'Vazifani tahrirlash' : "Yangi vazifa qo'shish"}</h2>

        <div className="form-group">
          <label htmlFor="title">Vazifa nomi *</label>
          <input
            id="title"
            type="text"
            placeholder="Masalan: API bilan ishlashni o'rganish"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Tavsif (ixtiyoriy)</label>
          <textarea
            id="description"
            rows="2"
            placeholder="Vazifa haqida qisqacha izoh..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="todo">Rejada</option>
              <option value="in_progress">Jarayonda</option>
              <option value="done">Bajarildi</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="priority">Muhimlik darajasi</label>
            <select id="priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="low">Past</option>
              <option value="medium">O'rta</option>
              <option value="high">Yuqori</option>
            </select>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {editingId !== null ? 'Saqlash' : "Qo'shish"}
          </button>
          {editingId !== null && (
            <button type="button" className="btn btn-secondary" onClick={handleCancelEdit}>
              Bekor qilish
            </button>
          )}
        </div>
      </form>

      <section className="filters-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Vazifa qidirish..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">Barcha statuslar</option>
          <option value="todo">Rejada</option>
          <option value="in_progress">Jarayonda</option>
          <option value="done">Bajarildi</option>
        </select>

        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="all">Barcha muhimliklar</option>
          <option value="high">Yuqori</option>
          <option value="medium">O'rta</option>
          <option value="low">Past</option>
        </select>
      </section>

      <section className="task-list">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">Hozircha mos vazifalar topilmadi.</div>
        ) : (
          filteredTasks.map((task) => (
            <article key={task.id} className={`task-card ${task.status === 'done' ? 'is-done' : ''}`}>
              <div className="task-content">
                <div className="task-header">
                  <h3>{task.title}</h3>
                  <span className={`badge priority-${task.priority}`}>
                    {PRIORITY_LABELS[task.priority]}
                  </span>
                </div>

                {task.description && <p className="task-desc">{task.description}</p>}

                <div className="task-meta">
                  <span className={`badge status-${task.status}`}>
                    {STATUS_LABELS[task.status]}
                  </span>
                  <span className="task-date">{task.createdAt}</span>
                </div>
              </div>

              <div className="task-actions">
                <select
                  aria-label="Statusni o'zgartirish"
                  value={task.status}
                  onChange={(e) => handleStatusChange(task.id, e.target.value)}
                >
                  <option value="todo">Rejada</option>
                  <option value="in_progress">Jarayonda</option>
                  <option value="done">Bajarildi</option>
                </select>

                <button type="button" className="btn btn-edit" onClick={() => handleEdit(task)}>
                  Tahrirlash
                </button>
                <button type="button" className="btn btn-delete" onClick={() => handleDelete(task.id)}>
                  O'chirish
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
