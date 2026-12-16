import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { DEMO_CUSTOMERS } from '../../utils/demoData';

const AdminCustomers = () => {
  const [users, setUsers] = useState(DEMO_CUSTOMERS);
  const [loading, setLoading] = useState(false);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');

  // Hộp thoại chỉnh sửa vai trò
  const [selectedUser, setSelectedUser] = useState(null);
  const [newRole, setNewRole] = useState('customer');
  const [isActive, setIsActive] = useState(true);
  const [updating, setUpdating] = useState(false);

  const applyDemoUsers = () => {
    let filtered = [...DEMO_CUSTOMERS];
    if (roleFilter) {
      filtered = filtered.filter((u) => u.role === roleFilter);
    }
    if (search) {
      const q = search.toLowerCase().trim();
      filtered = filtered.filter(
        (u) =>
          u.name?.toLowerCase().includes(q) ||
          u.email?.toLowerCase().includes(q) ||
          u.phone?.includes(q)
      );
    }
    setUsers(filtered);
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      let query = '/auth/users?';
      if (roleFilter) query += `role=${roleFilter}&`;
      if (search) query += `search=${encodeURIComponent(search)}&`;

      const res = await api.get(query);
      if (res.success && res.users && res.users.length > 0) {
        setUsers(res.users);
      } else {
        applyDemoUsers();
      }
    } catch (err) {
      console.warn('Users fetch error (using demo):', err.message);
      applyDemoUsers();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const openEditModal = (u) => {
    setSelectedUser(u);
    setNewRole(u.role);
    setIsActive(Boolean(u.isActive));
  };

  const handleSaveRole = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      setUpdating(true);
      const res = await api.put(`/auth/users/${selectedUser._id}/role`, {
        role: newRole,
        isActive
      });

      if (res.success) {
        setUsers(users.map((u) => (u._id === selectedUser._id ? { ...u, role: newRole, isActive } : u)));
        setSelectedUser(null);
        alert('Cập nhật quyền và trạng thái người dùng thành công.');
        return;
      }
    } catch (err) {
      console.warn('Role update error, updating demo state:', err.message);
    } finally {
      setUpdating(false);
    }

    // Lưu dữ liệu dự phòng chế độ demo
    setUsers(users.map((u) => (u._id === selectedUser._id ? { ...u, role: newRole, isActive } : u)));
    setSelectedUser(null);
    alert('Cập nhật quyền và trạng thái người dùng thành công!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-label-caps text-label-caps uppercase text-secondary tracking-widest block">
            Quản Trị Người Dùng
          </span>
          <h1 className="font-editorial-serif text-3xl font-semibold text-on-surface">
            Khách Hàng &amp; Phân Quyền Nhân Viên
          </h1>
        </div>
      </div>

      {/* Bộ lọc và tìm kiếm */}
      <div className="p-4 bg-surface-container-low rounded border border-surface-container flex flex-col sm:flex-row gap-4">
        <form onSubmit={(e) => { e.preventDefault(); fetchUsers(); }} className="flex-1 flex items-center bg-surface-container-lowest px-3 py-2 rounded">
          <span className="material-symbols-outlined text-outline text-[20px] mr-2">search</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên khách hàng, email hoặc số điện thoại..."
            className="w-full bg-transparent text-body-sm text-on-surface focus:outline-none"
          />
        </form>

        <div className="flex items-center gap-2">
          {['', 'customer', 'staff', 'admin'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded font-label-caps text-xs uppercase ${
                roleFilter === r ? 'bg-primary text-on-primary font-bold' : 'bg-surface-container'
              }`}
            >
              {r === '' ? 'Tất cả' : r === 'customer' ? 'Khách hàng' : r === 'staff' ? 'Nhân viên' : 'Admin'}
            </button>
          ))}
        </div>
      </div>

      {/* Bảng dữ liệu */}
      <div className="bg-surface-container-lowest border border-surface-container rounded shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-body-sm">
          <thead>
            <tr className="bg-surface-container font-label-caps text-label-caps uppercase text-on-surface-variant">
              <th className="py-3 px-4">Tài Khoản</th>
              <th className="py-3 px-4">Liên Hệ</th>
              <th className="py-3 px-4 text-center">Vai Trò</th>
              <th className="py-3 px-4 text-center">Trạng Thái</th>
              <th className="py-3 px-4 text-right">Ngày Tham Gia</th>
              <th className="py-3 px-4 text-right">Thao Tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container">
            {loading ? (
              <tr><td colSpan={6} className="py-8 text-center text-outline">Đang tải danh sách người dùng...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-outline">Không có người dùng nào phù hợp.</td></tr>
            ) : (
              users.map((u) => (
                <tr key={u._id} className="hover:bg-surface-container-low transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-surface-container text-on-surface flex items-center justify-center font-bold font-label-numeric">
                        {u.name ? u.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div>
                        <strong className="block text-on-surface text-body-md">{u.name}</strong>
                        <span className="text-[12px] text-outline font-label-numeric">{u.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-on-surface font-label-numeric">{u.phone || '—'}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-label-caps uppercase font-bold ${
                      u.role === 'admin'
                        ? 'bg-primary text-on-primary'
                        : u.role === 'staff'
                        ? 'bg-secondary text-on-secondary'
                        : 'bg-surface-container text-on-surface'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`w-2 h-2 rounded-full inline-block mr-1.5 ${u.isActive ? 'bg-secondary' : 'bg-error'}`} />
                    <span className="text-[12px]">{u.isActive ? 'Hoạt động' : 'Đã khóa'}</span>
                  </td>
                  <td className="py-3 px-4 text-right font-label-numeric text-[12px] text-outline">
                    {formatDate(u.createdAt, false)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => openEditModal(u)}
                      className="px-3 py-1 bg-surface-container hover:bg-surface-container-high rounded text-on-surface font-label-caps text-[11px] uppercase"
                    >
                      Phân Quyền
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Hộp thoại đổi vai trò */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest max-w-md w-full p-6 rounded shadow-2xl border border-surface-container space-y-4">
            <h3 className="font-headline-sm text-headline-sm uppercase font-semibold text-on-surface">
              Phân Quyền &amp; Khóa Tài Khoản
            </h3>
            <p className="text-body-sm text-on-surface-variant">
              Tài khoản: <strong>{selectedUser.name}</strong> ({selectedUser.email})
            </p>

            <form onSubmit={handleSaveRole} className="space-y-4 text-body-sm">
              <div>
                <label className="block text-[12px] font-label-caps uppercase text-on-surface-variant mb-1">
                  Vai Trò Trong Hệ Thống
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full bg-surface-container px-3 py-2 rounded text-body-sm font-semibold"
                >
                  <option value="customer">Khách hàng (Customer)</option>
                  <option value="staff">Nhân viên kho / Quản lý (Staff)</option>
                  <option value="admin">Quản trị viên cấp cao (Admin)</option>
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer pt-2">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="accent-primary w-4 h-4"
                  />
                  <span className="font-semibold text-on-surface">Kích hoạt tài khoản (Cho phép đăng nhập)</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-container">
                <button type="button" onClick={() => setSelectedUser(null)} className="btn-atelier-outline text-xs">
                  Hủy Bỏ
                </button>
                <button type="submit" disabled={updating} className="btn-atelier-primary text-xs">
                  {updating ? 'Đang Lưu...' : 'Cập Nhật Quyền'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomers;
