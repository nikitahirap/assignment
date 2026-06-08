import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { tasksAPI, adminAPI } from './services/api';

// ─── Toast Notification ───────────────────────────────────────────────────────
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  const colors = { success: '#22c55e', error: '#ef4444', info: '#3b82f6' };
  return (
    <div style={{
      position: 'fixed', top: 20, right: 20, zIndex: 9999,
      background: colors[type] || colors.info, color: '#fff',
      padding: '12px 20px', borderRadius: 8, fontWeight: 500,
      boxShadow: '0 4px 20px rgba(0,0,0,0.3)', maxWidth: 340,
      animation: 'slideIn 0.3s ease'
    }}>
      {message}
    </div>
  );
};

// ─── Protected Route ──────────────────────────────────────────────────────────
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, isAdmin } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
};

// ─── Navbar ───────────────────────────────────────────────────────────────────
const Navbar = ({ showToast }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
    showToast('Logged out successfully', 'info');
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.navBrand}>⚡ TaskAPI</div>
      <div style={styles.navLinks}>
        <Link to="/dashboard" style={styles.navLink}>Dashboard</Link>
        {isAdmin && <Link to="/admin" style={styles.navLink}>Admin Panel</Link>}
        <span style={styles.navUser}>👤 {user?.name} <span style={styles.roleBadge}>{user?.role}</span></span>
        <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
      </div>
    </nav>
  );
};

// ─── Login Page ───────────────────────────────────────────────────────────────
const LoginPage = ({ showToast }) => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      showToast('Welcome back!', 'success');
      navigate('/dashboard');
    } catch (err) {
      showToast(err.response?.data?.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.authPage}>
      <div style={styles.authCard}>
        <h1 style={styles.authTitle}>⚡ TaskAPI</h1>
        <p style={styles.authSubtitle}>Sign in to your account</p>
        <form onSubmit={handleSubmit}>
          <input style={styles.input} type="email" placeholder="Email" value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })} required />
          <input style={styles.input} type="password" placeholder="Password" value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} required />
          <button type="submit" style={styles.primaryBtn} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: 16, color: '#94a3b8' }}>
          No account? <Link to="/register" style={{ color: '#6366f1' }}>Register</Link>
        </p>
        <div style={styles.demoBox}>
          <p style={{ margin: 0, fontSize: 13, color: '#94a3b8' }}>
            🔑 <b>Demo Admin:</b> admin@example.com / Admin123 &nbsp;&nbsp;
            👤 <b>Demo User:</b> user@example.com / User1234
          </p>
        </div>
      </div>
    </div>
  );
};

// ─── Register Page ────────────────────────────────────────────────────────────
const RegisterPage = ({ showToast }) => {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      showToast('Account created! Welcome!', 'success');
      navigate('/dashboard');
    } catch (err) {
      showToast(err.response?.data?.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.authPage}>
      <div style={styles.authCard}>
        <h1 style={styles.authTitle}>⚡ TaskAPI</h1>
        <p style={styles.authSubtitle}>Create your account</p>
        <form onSubmit={handleSubmit}>
          <input style={styles.input} type="text" placeholder="Full Name" value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })} required minLength={2} />
          <input style={styles.input} type="email" placeholder="Email" value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })} required />
          <input style={styles.input} type="password" placeholder="Password (min 6 chars, 1 number)" value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6} />
          <button type="submit" style={styles.primaryBtn} disabled={loading}>
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: 16, color: '#94a3b8' }}>
          Have an account? <Link to="/login" style={{ color: '#6366f1' }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
};

// ─── Task Modal (Create / Edit) ───────────────────────────────────────────────
const TaskModal = ({ task, onClose, onSave, showToast }) => {
  const [form, setForm] = useState(task || { title: '', description: '', status: 'todo', priority: 'medium', dueDate: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (task?._id) {
        await tasksAPI.update(task._id, form);
        showToast('Task updated!', 'success');
      } else {
        await tasksAPI.create(form);
        showToast('Task created!', 'success');
      }
      onSave();
    } catch (err) {
      const errors = err.response?.data?.errors;
      showToast(errors ? errors[0].message : (err.response?.data?.message || 'Error saving task'), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.modalOverlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        <h2 style={styles.modalTitle}>{task?._id ? '✏️ Edit Task' : '➕ New Task'}</h2>
        <form onSubmit={handleSubmit}>
          <input style={styles.input} placeholder="Task title *" value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })} required />
          <textarea style={{ ...styles.input, height: 80, resize: 'vertical' }} placeholder="Description (optional)"
            value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <div style={{ display: 'flex', gap: 12 }}>
            <select style={styles.select} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              <option value="todo">📋 Todo</option>
              <option value="in-progress">🔄 In Progress</option>
              <option value="done">✅ Done</option>
            </select>
            <select style={styles.select} value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
              <option value="low">🟢 Low</option>
              <option value="medium">🟡 Medium</option>
              <option value="high">🔴 High</option>
            </select>
          </div>
          <input style={styles.input} type="date" value={form.dueDate?.split('T')[0] || ''}
            onChange={e => setForm({ ...form, dueDate: e.target.value })} />
          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button type="button" onClick={onClose} style={styles.secondaryBtn}>Cancel</button>
            <button type="submit" style={styles.primaryBtn} disabled={loading}>
              {loading ? 'Saving...' : 'Save Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Dashboard Page ───────────────────────────────────────────────────────────
const DashboardPage = ({ showToast }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({ status: '', priority: '', page: 1 });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      params.page = filters.page;
      const { data } = await tasksAPI.getAll(params);
      setTasks(data.data.tasks);
      setPagination(data.data.pagination);
    } catch (err) {
      showToast('Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTasks(); }, [filters]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await tasksAPI.delete(id);
      showToast('Task deleted', 'success');
      fetchTasks();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  const priorityColors = { low: '#22c55e', medium: '#f59e0b', high: '#ef4444' };
  const statusColors = { todo: '#6366f1', 'in-progress': '#f59e0b', done: '#22c55e' };

  return (
    <div style={styles.page}>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.pageTitle}>📋 My Tasks</h1>
          <p style={styles.pageSubtitle}>Hello, {user?.name}! You have {pagination.total || 0} tasks.</p>
        </div>
        <button style={styles.primaryBtn} onClick={() => { setEditTask(null); setShowModal(true); }}>+ New Task</button>
      </div>

      {/* Filters */}
      <div style={styles.filterBar}>
        <select style={styles.selectSm} value={filters.status}
          onChange={e => setFilters({ ...filters, status: e.target.value, page: 1 })}>
          <option value="">All Status</option>
          <option value="todo">Todo</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <select style={styles.selectSm} value={filters.priority}
          onChange={e => setFilters({ ...filters, priority: e.target.value, page: 1 })}>
          <option value="">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {/* Task List */}
      {loading ? (
        <div style={styles.center}>Loading tasks...</div>
      ) : tasks.length === 0 ? (
        <div style={styles.emptyState}>
          <p>No tasks found. Create your first task!</p>
        </div>
      ) : (
        <div style={styles.taskGrid}>
          {tasks.map(task => (
            <div key={task._id} style={styles.taskCard}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ margin: 0, fontSize: 15, color: '#f1f5f9' }}>{task.title}</h3>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button style={styles.iconBtn} onClick={() => { setEditTask(task); setShowModal(true); }}>✏️</button>
                  <button style={{ ...styles.iconBtn, background: '#7f1d1d' }} onClick={() => handleDelete(task._id)}>🗑️</button>
                </div>
              </div>
              {task.description && <p style={styles.taskDesc}>{task.description}</p>}
              <div style={styles.taskMeta}>
                <span style={{ ...styles.badge, background: statusColors[task.status] + '33', color: statusColors[task.status] }}>
                  {task.status}
                </span>
                <span style={{ ...styles.badge, background: priorityColors[task.priority] + '33', color: priorityColors[task.priority] }}>
                  {task.priority}
                </span>
                {task.dueDate && (
                  <span style={{ ...styles.badge, background: '#1e293b', color: '#94a3b8' }}>
                    📅 {new Date(task.dueDate).toLocaleDateString()}
                  </span>
                )}
              </div>
              {task.user?.name && task.user?.name !== user?.name && (
                <p style={{ margin: '8px 0 0', fontSize: 12, color: '#64748b' }}>👤 {task.user.name}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div style={styles.pagination}>
          <button style={styles.pageBtn} disabled={filters.page === 1}
            onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>← Prev</button>
          <span style={{ color: '#94a3b8' }}>Page {filters.page} of {pagination.pages}</span>
          <button style={styles.pageBtn} disabled={filters.page === pagination.pages}
            onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Next →</button>
        </div>
      )}

      {showModal && (
        <TaskModal task={editTask} onClose={() => setShowModal(false)}
          onSave={() => { setShowModal(false); fetchTasks(); }} showToast={showToast} />
      )}
    </div>
  );
};

// ─── Admin Page ───────────────────────────────────────────────────────────────
const AdminPage = ({ showToast }) => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([adminAPI.getStats(), adminAPI.getUsers()]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data.users);
    } catch (err) {
      showToast('Failed to load admin data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleToggle = async (id) => {
    try {
      await adminAPI.toggleUser(id);
      showToast('User status updated', 'success');
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error', 'error');
    }
  };

  if (loading) return <div style={styles.center}>Loading admin panel...</div>;

  return (
    <div style={styles.page}>
      <h1 style={styles.pageTitle}>🛡️ Admin Panel</h1>

      {/* Stats */}
      {stats && (
        <div style={styles.statsGrid}>
          {[
            { label: 'Total Users', value: stats.totalUsers, icon: '👥' },
            { label: 'Total Tasks', value: stats.totalTasks, icon: '📋' },
            { label: 'Todo', value: stats.tasksByStatus.todo || 0, icon: '📝' },
            { label: 'In Progress', value: stats.tasksByStatus['in-progress'] || 0, icon: '🔄' },
            { label: 'Completed', value: stats.tasksByStatus.done || 0, icon: '✅' },
          ].map(s => (
            <div key={s.label} style={styles.statCard}>
              <div style={styles.statIcon}>{s.icon}</div>
              <div style={styles.statValue}>{s.value}</div>
              <div style={styles.statLabel}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Users Table */}
      <h2 style={{ color: '#f1f5f9', marginTop: 32 }}>All Users</h2>
      <div style={styles.table}>
        <div style={styles.tableHeader}>
          <span>Name</span><span>Email</span><span>Role</span><span>Status</span><span>Action</span>
        </div>
        {users.map(u => (
          <div key={u._id} style={styles.tableRow}>
            <span style={{ color: '#f1f5f9' }}>{u.name}</span>
            <span style={{ color: '#94a3b8' }}>{u.email}</span>
            <span style={{ ...styles.badge, background: u.role === 'admin' ? '#4f46e5' : '#1e293b', color: '#fff' }}>{u.role}</span>
            <span style={{ color: u.isActive ? '#22c55e' : '#ef4444' }}>{u.isActive ? '● Active' : '● Inactive'}</span>
            <button style={{ ...styles.iconBtn, fontSize: 12, padding: '4px 10px' }} onClick={() => handleToggle(u._id)}>
              {u.isActive ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── App Root ─────────────────────────────────────────────────────────────────
export default function App() {
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'info') => setToast({ message, type });

  return (
    <AuthProvider>
      <BrowserRouter>
        <style>{`
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { background: #0f172a; font-family: 'Segoe UI', system-ui, sans-serif; }
          @keyframes slideIn { from { transform: translateX(100px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
          a { text-decoration: none; }
        `}</style>
        {toast && <Toast {...toast} onClose={() => setToast(null)} />}
        <AppRoutes showToast={showToast} />
      </BrowserRouter>
    </AuthProvider>
  );
}

const AppRoutes = ({ showToast }) => {
  const { user } = useAuth();
  return (
    <>
      {user && <Navbar showToast={showToast} />}
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage showToast={showToast} />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <RegisterPage showToast={showToast} />} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage showToast={showToast} /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminPage showToast={showToast} /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} />} />
      </Routes>
    </>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = {
  nav: { background: '#1e293b', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155' },
  navBrand: { color: '#6366f1', fontWeight: 700, fontSize: 20 },
  navLinks: { display: 'flex', alignItems: 'center', gap: 20 },
  navLink: { color: '#94a3b8', fontSize: 14, fontWeight: 500 },
  navUser: { color: '#94a3b8', fontSize: 13 },
  roleBadge: { background: '#4f46e5', color: '#fff', borderRadius: 4, padding: '2px 6px', fontSize: 11, marginLeft: 6 },
  logoutBtn: { background: 'transparent', border: '1px solid #ef4444', color: '#ef4444', padding: '6px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 13 },
  authPage: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a' },
  authCard: { background: '#1e293b', padding: 40, borderRadius: 12, width: '100%', maxWidth: 420, border: '1px solid #334155' },
  authTitle: { color: '#6366f1', textAlign: 'center', fontSize: 28, fontWeight: 700, marginBottom: 8 },
  authSubtitle: { color: '#94a3b8', textAlign: 'center', marginBottom: 24, fontSize: 14 },
  input: { width: '100%', padding: '10px 14px', background: '#0f172a', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9', fontSize: 14, marginBottom: 12, outline: 'none' },
  primaryBtn: { width: '100%', padding: '11px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer' },
  secondaryBtn: { width: '100%', padding: '11px', background: '#1e293b', color: '#94a3b8', border: '1px solid #334155', borderRadius: 8, fontSize: 15, cursor: 'pointer' },
  demoBox: { background: '#0f172a', borderRadius: 8, padding: 12, marginTop: 20, border: '1px dashed #334155' },
  page: { maxWidth: 1200, margin: '0 auto', padding: '32px 24px' },
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 },
  pageTitle: { color: '#f1f5f9', fontSize: 26, fontWeight: 700 },
  pageSubtitle: { color: '#94a3b8', fontSize: 14, marginTop: 4 },
  filterBar: { display: 'flex', gap: 12, marginBottom: 20 },
  selectSm: { padding: '8px 12px', background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#94a3b8', fontSize: 13, cursor: 'pointer' },
  taskGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 },
  taskCard: { background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: 18 },
  taskDesc: { color: '#64748b', fontSize: 13, marginTop: 8, lineHeight: 1.5 },
  taskMeta: { display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 },
  badge: { padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500 },
  iconBtn: { background: '#334155', border: 'none', borderRadius: 6, padding: '4px 8px', cursor: 'pointer', fontSize: 14 },
  center: { textAlign: 'center', color: '#94a3b8', marginTop: 80, fontSize: 16 },
  emptyState: { textAlign: 'center', color: '#64748b', padding: 60, background: '#1e293b', borderRadius: 12 },
  pagination: { display: 'flex', gap: 16, alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  pageBtn: { background: '#1e293b', border: '1px solid #334155', color: '#94a3b8', padding: '8px 16px', borderRadius: 8, cursor: 'pointer' },
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: '#1e293b', padding: 32, borderRadius: 12, width: '100%', maxWidth: 480, border: '1px solid #334155' },
  modalTitle: { color: '#f1f5f9', marginBottom: 20, fontSize: 20 },
  select: { flex: 1, padding: '10px 12px', background: '#0f172a', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9', fontSize: 14, marginBottom: 12 },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16 },
  statCard: { background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: 20, textAlign: 'center' },
  statIcon: { fontSize: 28, marginBottom: 8 },
  statValue: { color: '#6366f1', fontSize: 32, fontWeight: 700 },
  statLabel: { color: '#94a3b8', fontSize: 13, marginTop: 4 },
  table: { background: '#1e293b', borderRadius: 10, border: '1px solid #334155', overflow: 'hidden' },
  tableHeader: { display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr 1fr', padding: '12px 20px', background: '#0f172a', color: '#64748b', fontSize: 13, fontWeight: 600 },
  tableRow: { display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr 1fr', padding: '14px 20px', borderTop: '1px solid #334155', alignItems: 'center', fontSize: 14 },
};
