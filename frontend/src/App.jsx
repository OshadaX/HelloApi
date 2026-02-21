import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, Check, X, ClipboardList } from 'lucide-react';
import * as api from './services/api';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('app'); // 'app' or 'database'

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await api.getTasks();
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      if (editingId) {
        await api.updateTask(editingId, { id: editingId, title, description, isCompleted: false });
        setEditingId(null);
      } else {
        await api.createTask({ title, description, isCompleted: false });
      }
      setTitle('');
      setDescription('');
      fetchTasks();
    } catch (error) {
      console.error('Error saving task:', error);
    }
  };

  const handleEdit = (task) => {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description || '');
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteTask(id);
      fetchTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const toggleComplete = async (task) => {
    try {
      await api.updateTask(task.id, { ...task, isCompleted: !task.isCompleted });
      fetchTasks();
    } catch (error) {
      console.error('Error toggling task:', error);
    }
  };

  return (
    <div className="container">
      <div className="header-nav">
        <h1>Task Master AI</h1>
        <div className="nav-tabs">
          <button
            className={`nav-btn ${viewMode === 'app' ? 'active' : ''}`}
            onClick={() => setViewMode('app')}
          >
            Dashboard
          </button>
          <button
            className={`nav-btn ${viewMode === 'database' ? 'active' : ''}`}
            onClick={() => setViewMode('database')}
          >
            Database
          </button>
        </div>
      </div>

      {viewMode === 'app' ? (
        <>
          <div className="glass-card mb-2">
            <form onSubmit={handleSubmit} className="task-form">
              <div className="input-group">
                <input
                  type="text"
                  placeholder="What needs to be done?"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="input-group">
                <textarea
                  placeholder="Add details (optional)..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows="2"
                />
              </div>
              <button type="submit" className="primary full-width">
                {editingId ? <><Check size={20} /> Update Task</> : <><Plus size={20} /> Add Task</>}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="icon-btn mt-1"
                  onClick={() => { setEditingId(null); setTitle(''); setDescription(''); }}
                >
                  <X size={16} /> Cancel Edit
                </button>
              )}
            </form>
          </div>

          <div className="task-list">
            {loading ? (
              <div className="empty-state">Loading your tasks...</div>
            ) : tasks.length === 0 ? (
              <div className="empty-state">
                <ClipboardList size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                <p>No tasks yet. Start by adding one above!</p>
              </div>
            ) : (
              tasks.map((task) => (
                <div key={task.id} className={`task-item ${task.isCompleted ? 'completed' : ''}`}>
                  <div className="task-info">
                    <div
                      className="task-title"
                      style={{ textDecoration: task.isCompleted ? 'line-through' : 'none', opacity: task.isCompleted ? 0.5 : 1 }}
                    >
                      <span className="task-id">#{task.id}</span> {task.title}
                    </div>
                    <div className="task-desc">{task.description}</div>
                  </div>
                  <div className="task-actions">
                    <button
                      className={`icon-btn ${task.isCompleted ? 'success' : ''}`}
                      onClick={() => toggleComplete(task)}
                    >
                      <Check size={18} />
                    </button>
                    <button className="icon-btn" onClick={() => handleEdit(task)}>
                      <Edit3 size={18} />
                    </button>
                    <button className="icon-btn danger" onClick={() => handleDelete(task.id)}>
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      ) : (
        <div className="database-view glass-card">
          <div className="db-header">
            <h3>Table: Tasks</h3>
            <button className="icon-btn" onClick={fetchTasks} title="Refresh">
              <Plus size={16} style={{ transform: 'rotate(45deg)' }} /> Sync
            </button>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Id</th>
                  <th>Title</th>
                  <th>Description</th>
                  <th>IsCompleted</th>
                  <th>CreatedAt</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map(task => (
                  <tr key={task.id}>
                    <td><code>{task.id}</code></td>
                    <td>{task.title}</td>
                    <td><small>{task.description || '-'}</small></td>
                    <td>
                      <span className={`status-pill ${task.isCompleted ? 'done' : 'pending'}`}>
                        {task.isCompleted ? 'TRUE' : 'FALSE'}
                      </span>
                    </td>
                    <td><small>{new Date(task.createdAt).toLocaleString()}</small></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <style jsx>{`
        .mb-2 { margin-bottom: 2rem; }
        .mt-1 { margin-top: 0.5rem; }
        .full-width { width: 100%; }
        .task-form { display: flex; flex-direction: column; }
        .task-item.completed { border-color: var(--success-color); background: rgba(35, 134, 54, 0.05); }
        .icon-btn.success { color: var(--success-color); }
        .task-id { 
          font-size: 0.75rem; 
          background: var(--border-color); 
          padding: 2px 6px; 
          border-radius: 4px; 
          color: #8b949e;
          margin-right: 0.5rem;
          font-family: monospace;
        }

        .header-nav { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .nav-tabs { display: flex; gap: 0.5rem; background: var(--bg-secondary); padding: 0.25rem; border-radius: 8px; border: 1px solid var(--border-color); }
        .nav-btn { padding: 0.5rem 1rem; border-radius: 6px; font-size: 0.9rem; color: #8b949e; background: transparent; }
        .nav-btn.active { background: var(--border-color); color: white; }
        
        .db-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem; }
        .table-container { overflow-x: auto; }
        table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
        th { text-align: left; padding: 0.75rem; color: #8b949e; border-bottom: 1px solid var(--border-color); }
        td { padding: 0.75rem; border-bottom: 1px solid rgba(48, 54, 61, 0.5); }
        .status-pill { font-size: 0.7rem; font-weight: 700; padding: 2px 6px; border-radius: 99px; }
        .status-pill.done { background: rgba(35, 134, 54, 0.2); color: var(--success-color); }
        .status-pill.pending { background: rgba(248, 81, 73, 0.2); color: var(--danger-color); }
      `}</style>
    </div>
  );
}

export default App;
