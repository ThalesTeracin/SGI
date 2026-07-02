import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import { Client, Unit, PaginatedResponse } from '../../types';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { MainLayout } from '../../components/layout/MainLayout';

export function UnitsList() {
  const [items, setItems] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [clientId, setClientId] = useState('');
  const [clients, setClients] = useState<Client[]>([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, totalPages: 0 });
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Read clientId from query
  useEffect(() => {
    const qc = searchParams.get('clientId');
    if (qc) setClientId(qc);
    else setClientId('');
  }, [searchParams]);

  useEffect(() => {
    api.get('/clients?limit=100').then((r) => setClients(r.data.data));
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (search) params.search = search;
      if (status) params.status = status;
      if (clientId) params.clientId = clientId;
      const res = await api.get('/units', { params });
      const data: PaginatedResponse<Unit> = res.data;
      setItems(data.data);
      setMeta({ total: data.meta.total, totalPages: data.meta.totalPages });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [page, status, clientId]);

  useEffect(() => {
    const t = setTimeout(() => { setPage(1); load(); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir unidade?')) return;
    try { await api.delete(`/units/${id}`); load(); }
    catch (e: any) { alert(e.response?.data?.message || 'Erro'); }
  };

  return (
    <MainLayout>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Unidades e Locais</h1>
            <p className="text-gray-500">Gerencie unidades vinculadas a clientes</p>
          </div>
          <Link to="/units/new"><Button>+ Nova Unidade</Button></Link>
        </div>

        <Card>
          <div className="p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
            <Input label="Buscar" placeholder="Nome ou código" value={search} onChange={(e) => setSearch(e.target.value)} />
            <Select label="Cliente" value={clientId} onChange={(e) => setClientId(e.target.value)}>
              <option value="">Todos</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.name.slice(0, 40)}</option>
              ))}
            </Select>
            <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Todos</option>
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
            </Select>
            <div className="flex items-end">
              <Button variant="outline" onClick={() => { setSearch(''); setStatus(''); setClientId(''); setPage(1); }}>Limpar</Button>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-500">Carregando...</div>
          ) : items.length === 0 ? (
            <EmptyState title="Nenhuma unidade" icon="🏢" />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
                    <tr>
                      <th className="px-6 py-3">Unidade</th>
                      <th className="px-6 py-3">Cliente</th>
                      <th className="px-6 py-3">Código</th>
                      <th className="px-6 py-3">Equipamentos</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {items.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium">{u.name}</td>
                        <td className="px-6 py-4 text-sm">{u.client?.razaoSocial || u.client?.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{u.codigo || '-'}</td>
                        <td className="px-6 py-4 text-sm">{u._count?.equipments || 0}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                            u.status === 'ativo' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>{u.status}</span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button onClick={() => navigate(`/units/${u.id}`)} className="text-blue-600 text-sm font-medium">Ver</button>
                          <button onClick={() => navigate(`/units/edit/${u.id}`)} className="text-indigo-600 text-sm font-medium">Editar</button>
                          {u.status === 'ativo' && (
                            <button onClick={() => handleDelete(u.id)} className="text-red-600 text-sm font-medium">Excluir</button>
                          )}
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