import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import { Client, Equipment, EquipmentCategory, PaginatedResponse, Unit } from '../../types';
import { Card } from '../../components/ui/Card';
import { Input, Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { MainLayout } from '../../components/layout/MainLayout';
import { formatDate } from '../../utils/format';
import { exportCSV } from '../../utils/export';

export function EquipmentsList() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [clientId, setClientId] = useState('');
  const [unitId, setUnitId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [clients, setClients] = useState<Client[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [categories, setCategories] = useState<EquipmentCategory[]>([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, totalPages: 0 });
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const qc = searchParams.get('clientId');
    const qu = searchParams.get('unitId');
    if (qc) setClientId(qc); else setClientId('');
    if (qu) setUnitId(qu); else setUnitId('');
  }, [searchParams]);

  useEffect(() => {
    api.get('/clients?limit=100').then((r) => setClients(r.data.data));
    api.get('/units?limit=100').then((r) => setUnits(r.data.data));
    api.get('/equipments/categories').then((r) => setCategories(r.data.data));
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (search) params.search = search;
      if (status) params.status = status;
      if (clientId) params.clientId = clientId;
      if (unitId) params.unitId = unitId;
      if (categoryId) params.categoryId = categoryId;
      const res = await api.get('/equipments', { params });
      const data: PaginatedResponse<Equipment> = res.data;
      setItems(data.data);
      setMeta({ total: data.meta.total, totalPages: data.meta.totalPages });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [page, status, clientId, unitId, categoryId]);

  useEffect(() => {
    const t = setTimeout(() => { setPage(1); load(); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir equipamento?')) return;
    try { await api.delete(`/equipments/${id}`); load(); }
    catch (e: any) { alert(e.response?.data?.message || 'Erro'); }
  };

  const inspectionStatus = (date: string | null | undefined) => {
    if (!date) return null;
    const d = new Date(date);
    const now = new Date();
    if (d < now) return { label: 'VENCIDA', color: 'bg-red-100 text-red-800' };
    const days = Math.floor((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (days < 30) return { label: `${days}d`, color: 'bg-yellow-100 text-yellow-800' };
    return { label: formatDate(date), color: 'bg-green-100 text-green-800' };
  };

  return (
    <MainLayout>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold dark:text-gray-100">Equipamentos</h1>
            <p className="text-gray-500 dark:text-gray-400">Cadastro e gestão de equipamentos técnicos</p>
          </div>
          <Link to="/equipments/new"><Button>+ Novo Equipamento</Button></Link>
        </div>

        <Card>
          <div className="p-4 grid grid-cols-1 md:grid-cols-6 gap-3">
            <Input label="Buscar" placeholder="Nome, série, patrimônio..." value={search} onChange={(e) => setSearch(e.target.value)} className="md:col-span-2" />
            <Select label="Cliente" value={clientId} onChange={(e) => setClientId(e.target.value)}>
              <option value="">Todos</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name.slice(0, 30)}</option>)}
            </Select>
            <Select label="Unidade" value={unitId} onChange={(e) => setUnitId(e.target.value)}>
              <option value="">Todas</option>
              {units.filter((u) => !clientId || u.clientId === clientId).map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </Select>
            <Select label="Categoria" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Todas</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
            <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Todos</option>
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
            </Select>
          </div>
          <div className="px-4 pb-4 flex items-end gap-2">
            <Button variant="outline" onClick={() => {
              setSearch(''); setClientId(''); setUnitId(''); setCategoryId(''); setStatus('');
              setPage(1);
            }}>Limpar</Button>
            {items.length > 0 && (
              <Button variant="outline" onClick={() => exportCSV(items, 'equipamentos.csv')}>Exportar CSV</Button>
            )}
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-500">Carregando...</div>
          ) : items.length === 0 ? (
            <EmptyState title="Nenhum equipamento" icon="⚙️" />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    <tr>
                      <th className="px-6 py-3">Equipamento</th>
                      <th className="px-6 py-3">Cliente/Unidade</th>
                      <th className="px-6 py-3">Categoria</th>
                      <th className="px-6 py-3">QR Code</th>
                      <th className="px-6 py-3">Próx. Inspeção</th>
                      <th className="px-6 py-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y dark:divide-gray-700">
                    {items.map((e) => {
                      const ins = inspectionStatus(e.nextInspection);
                      return (
                        <tr key={e.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                          <td className="px-6 py-4">
                            <div className="font-medium dark:text-gray-100">{e.name}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{e.manufacturer} · {e.model} · SN: {e.serialNumber}</div>
                          </td>
                          <td className="px-6 py-4 text-sm dark:text-gray-300">
                            <div>{e.client?.razaoSocial || e.client?.name}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{e.unit?.name || '-'}</div>
                          </td>
                          <td className="px-6 py-4 text-sm">{e.category?.name || '-'}</td>
                          <td className="px-6 py-4 text-xs font-mono">{e.qrCode}</td>
                          <td className="px-6 py-4">
                            {ins ? (
                              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${ins.color}`}>{ins.label}</span>
                            ) : <span className="text-gray-400">-</span>}
                          </td>
                          <td className="px-6 py-4 text-right space-x-2">
                            <button onClick={() => navigate(`/equipments/${e.id}`)} className="text-blue-600 text-sm font-medium">Ver</button>
                            <button onClick={() => navigate(`/equipments/edit/${e.id}`)} className="text-indigo-600 text-sm font-medium">Editar</button>
                            {e.status === 'ativo' && (
                              <button onClick={() => handleDelete(e.id)} className="text-red-600 text-sm font-medium">Excluir</button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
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