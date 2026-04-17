import { useState, useEffect } from 'react';
import api from '../services/api';
import { StatSkeleton, TableRowSkeleton } from '../components/Skeletons';
import ConfirmModal from '../components/ConfirmModal';
import toast from 'react-hot-toast';
import { Users, Film, ShieldCheck, ShieldAlert, Trash2 } from 'lucide-react';

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, statsRes] = await Promise.all([
          api.get('/admin/users'),
          api.get('/admin/stats'),
        ]);
        setUsers(usersRes.data.users);
        setStats(statsRes.data.stats);
      } catch {
        toast.error('Failed to load admin data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      const res = await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      setUsers((prev) => prev.map((u) => (u._id === userId ? res.data.user : u)));
      toast.success('Role updated');
    } catch {
      toast.error('Failed to update role');
    }
  };

  const handleDeleteUser = (userId) => {
    setDeleteTarget(userId);
  };

  const confirmDeleteUser = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/users/${deleteTarget}`);
      setUsers((prev) => prev.filter((u) => u._id !== deleteTarget));
      toast.success('User deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    } finally {
      setDeleteTarget(null);
    }
  };

  if (loading) {
    return (
      <div className="admin-stack">
        <div className="admin-hero">
          <div>
            <div className="skeleton-block h-3 w-28 rounded-lg" />
            <div className="skeleton-block mt-4 h-10 w-2/3 rounded-2xl" />
            <div className="skeleton-block mt-4 h-4 max-w-2xl rounded-lg" />
          </div>
          <div className="admin-summary">
            <div className="skeleton-block h-7 w-28 rounded-full" />
            <div className="skeleton-block h-7 w-24 rounded-full" />
          </div>
        </div>
        <div className="admin-kpis">
          {Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />)}
        </div>
        <div className="admin-loading-panel">
          <div className="skeleton-block h-6 w-40 rounded-lg" />
          <table className="admin-table">
            <tbody>
              {Array.from({ length: 3 }).map((_, i) => <TableRowSkeleton key={i} />)}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-stack">
      <section className="admin-hero">
        <div>
          <div className="admin-hero__eyebrow">Administration</div>
          <h1 className="admin-hero__title">Admin panel</h1>
          <p className="admin-hero__body">
            Oversee your organization, keep user access up to date, and stay aware of how much content is moving through review.
          </p>
        </div>
        <div className="admin-summary">
          <span className="ui-badge ui-badge--accent">{users.length} users loaded</span>
          <span className="ui-badge">Workspace overview</span>
        </div>
      </section>

      {stats && (
        <section className="admin-kpis">
          <div className="admin-kpi">
            <div>
              <div className="admin-kpi__label">Total Users</div>
              <div className="admin-kpi__value">{stats.totalUsers}</div>
            </div>
            <div className="admin-kpi__icon">
              <Users size={24} className="tone-accent" />
            </div>
          </div>
          <div className="admin-kpi">
            <div>
              <div className="admin-kpi__label">Total Videos</div>
              <div className="admin-kpi__value">{stats.totalVideos}</div>
            </div>
            <div className="admin-kpi__icon">
              <Film size={24} className="tone-accent" />
            </div>
          </div>
          <div className="admin-kpi">
            <div>
              <div className="admin-kpi__label">Safe Videos</div>
              <div className="admin-kpi__value">{stats.byStatus?.safe || 0}</div>
            </div>
            <div className="admin-kpi__icon">
              <ShieldCheck size={24} className="tone-success" />
            </div>
          </div>
          <div className="admin-kpi">
            <div>
              <div className="admin-kpi__label">Flagged Videos</div>
              <div className="admin-kpi__value">{stats.byStatus?.flagged || 0}</div>
            </div>
            <div className="admin-kpi__icon">
              <ShieldAlert size={24} className="tone-danger" />
            </div>
          </div>
        </section>
      )}

      <section className="admin-panel">
        <div className="admin-panel__header">
          <div>
            <h2 className="admin-panel__title">User management</h2>
            <p className="admin-panel__body">Update access levels, review who is active in the workspace, and remove accounts when they are no longer needed.</p>
          </div>
          <span className="ui-badge">{users.length} records</span>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>
                    <div className="admin-user">
                      <div className="app-avatar">{u.name.charAt(0).toUpperCase()}</div>
                      <div>
                        <div className="admin-user__name">{u.name}</div>
                        <div className="admin-user__meta">{u.role}</div>
                      </div>
                    </div>
                  </td>
                  <td className="admin-cell-muted">{u.email}</td>
                  <td>
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      className="admin-role-select"
                    >
                      <option value="viewer">Viewer</option>
                      <option value="editor">Editor</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="admin-cell-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="admin-actions">
                      <button onClick={() => handleDeleteUser(u._id)} className="ui-icon-button" aria-label={`Delete ${u.name}`}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete User"
        message="This will permanently delete the user and all their uploaded videos. This action cannot be undone."
        confirmLabel="Delete User"
        danger
        onConfirm={confirmDeleteUser}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default AdminPanel;
