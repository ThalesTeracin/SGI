import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/client';
import { User, PaginatedResponse, USER_ROLE_LABELS, USER_ROLE_COLORS } from '../../types';
import { formatDateTime } from '../../utils/format';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { MainLayout } from '../../components/layout/MainLayout';

const ROLES = ['admin', 'engineer', 'technician', 'attendant', 'client'] as const;

export function UsersList() {
  const { user: currentUser } = useAuth();
  const isAuthorized = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';

  const [items, setItems] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [isActive, setIsActive] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, totalPages: 0 });
  const navigate = useNavigate();

  const load = async () => {
    if (!isAuthorized) return;
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (search) params.search = search;
      if (role) params.role = role;
      if (isActive) params.isActive = isActive;
      const res = await api.get('/users', { params });
      const data: PaginatedResponse<User> = res.data;
      setItems(data.data);
      setMeta({ total: data.meta.total, totalPages: data.meta.totalPages });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (isAuthorized) load(); }, [page, role, isActive, isAuthorized]);

  useEffect(() => {
    if (!isAuthorized) return;
    const t = setTimeout(() => { setPage(1); load(); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const toggleActive = async (u: User) => {
    try {
      await api.put(`/users/${u.id}`, { isActive: !u.isActive });
      load();
    } catch (e: any) {
      alert(e.response?.data?.message || 'Erro ao alterar status');
    }
  };

  if (!isAuthorized) {
    return (
      <MainLayout>
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-xl font-semibold text-gray-900">Sem permissão</h2>
          <p className="text-gray-500 mt-2">Você não tem permissão para gerenciar usuários.</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Usuários</h1>
            <p className="text-gray-500">Gerencie os usuários do sistema</p>
          </div>
          <Link to="/users/new">
            <Button>+ Novo Usuário</Button>
          </Link>
        </div>

        <Card>
          <div className="p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
            <Input placeholder="Buscar por nome ou e-mail..." value={search} onChange={(e) => setSearch(e.target.value)} label="Buscar" />
            <Select label="Perfil" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="">Todos</option>
              {ROLES.map((r) => (
                <option key={r} value={r}>{USER_ROLE_LABELS[r]}</option>
              ))}
            </Select>
            <Select label="Status" value={isActive} onChange={(e) => setIsActive(e.target.value)}>
              <option value="">Todos</option>
              <option value="true">Ativo</option>
              <option value="false">Inativo</option>
            </Select>
            <div className="flex items-end">
              <Button variant="outline" onClick={() => { setSearch(''); setRole(''); setIsActive(''); setPage(1); }}>Limpar</Button>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-500">Carregando...</div>
          ) : items.length === 0 ? (
            <EmptyState title="Nenhum usuário encontrado" description="Crie o primeiro usuário" icon="👤" />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
                    <tr>
                      <th className="px-6 py-3">Nome</th>
                      <th className="px-6 py-3">E-mail</th>
                      <th className="px-6 py-3">Perfil</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3">Último Login</th>
                      <th className="px-6 py-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {items.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900">{u.name}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{u.email}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${USER_ROLE_COLORS[u.role] || 'bg-gray-100 text-gray-800'}`}>
                            {USER_ROLE_LABELS[u.role] || u.role}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${u.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {u.isActive ? 'Ativo' : 'Inativo'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {u.lastLoginAt ? formatDateTime(u.lastLoginAt) : '—'}
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button onClick={() => navigate(`/users/edit/${u.id}`)} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">Editar</button>
                          <button onClick={() => toggleActive(u)} className={`text-sm font-medium ${u.isActive ? 'text-red-600 hover:text-red-800' : 'text-green-600 hover:text-green-800'}`}>
                            {u.isActive ? 'Desativar' : 'Ativar'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={page} totalPages={meta.totalPages} onPageChange={setPage} total={meta.total} />
            </>
          )}
        </Card>
      </div>
    </MainLayout>
  );
}
