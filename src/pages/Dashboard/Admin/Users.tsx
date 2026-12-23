import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '@/api';
import type { Role, User } from '@/types';

import AdminNav from './sections/AdminNav';
import Footer from '@/components/layout/Footer';

const ROLE_LABEL: Record<Role, string> = {
  ADMIN: 'Quản trị (BQL)',
  ARTISAN: 'Nghệ nhân',
  BUYER: 'Khách hàng',
};

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState<Role | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.listUsers({
        page: 1,
        limit: 50,
        role: role === 'ALL' ? undefined : role,
        search: search.trim() || undefined,
      });
      setUsers(res.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Không tải được danh sách tài khoản.'
      );
    } finally {
      setLoading(false);
    }
  }, [role, search]);

  useEffect(() => {
    const t = setTimeout(loadUsers, 200);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const handleBlock = async (u: User) => {
    if (u.status === 'BLOCKED') return;
    setBusyId(u.id);
    setError(null);
    try {
      const updated = await adminApi.blockUser(u.id, 'BQL tạm khoá tài khoản');
      setUsers((prev) => prev.map((x) => (x.id === u.id ? updated : x)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không khoá được tài khoản.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="bg-[#f6f1ea] text-[#1f1b18] min-h-screen">
      <section className="max-w-6xl mx-auto px-6 pt-24 md:pt-32 pb-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-[#b45f3c] mb-4">
          Ban quản lý làng nghề
        </p>
        <h1 className="font-serif text-[clamp(2.2rem,4.5vw,3.5rem)] leading-[0.95] tracking-tight">
          Quản lý <em className="italic text-[#b45f3c]">người dùng</em>.
        </h1>
      </section>

      <AdminNav />

      <section className="max-w-6xl mx-auto px-6 py-10 pb-24 space-y-6">
        <div className="flex flex-wrap items-center gap-4 border-b border-[#1f1b18]/10 pb-4">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên hoặc email…"
            className="flex-1 min-w-[220px] bg-transparent border-b border-[#1f1b18]/20 py-2 text-sm focus:outline-none focus:border-[#b45f3c]"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Role | 'ALL')}
            className="bg-transparent border-b border-[#1f1b18]/20 py-2 text-xs uppercase tracking-widest focus:outline-none focus:border-[#b45f3c]"
          >
            <option value="ALL">Tất cả vai trò</option>
            <option value="ARTISAN">{ROLE_LABEL.ARTISAN}</option>
            <option value="BUYER">{ROLE_LABEL.BUYER}</option>
            <option value="ADMIN">{ROLE_LABEL.ADMIN}</option>
          </select>
        </div>

        {error && (
          <div className="border border-red-600/30 bg-red-600/5 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 border border-[#1f1b18]/10 bg-[#1f1b18]/[0.03] animate-pulse"
              />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="border border-[#1f1b18]/10 p-10 text-center text-sm text-[#1f1b18]/50">
            Không tìm thấy tài khoản nào phù hợp.
          </div>
        ) : (
          <div className="overflow-x-auto border border-[#1f1b18]/10">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#1f1b18]/10 text-[10px] uppercase tracking-widest text-[#1f1b18]/50">
                <tr>
                  <th className="py-3 px-4">Họ tên</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Vai trò</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1f1b18]/10">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 px-4 font-medium">{u.fullName}</td>
                    <td className="py-3 px-4 text-[#1f1b18]/65">{u.email}</td>
                    <td className="py-3 px-4 text-xs uppercase tracking-wider">
                      {ROLE_LABEL[u.role] ?? u.role}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-widest ${
                          u.status === 'ACTIVE'
                            ? 'bg-green-700/10 text-green-800'
                            : 'bg-red-700/10 text-red-700'
                        }`}
                      >
                        {u.status === 'ACTIVE' ? 'Hoạt động' : 'Đã khoá'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {u.role !== 'ADMIN' && u.status === 'ACTIVE' && (
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => handleBlock(u)}
                          className="text-[10px] uppercase tracking-widest text-red-700 hover:underline disabled:opacity-40"
                        >
                          {busyId === u.id ? 'Đang xử lý…' : 'Khoá tài khoản'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}
