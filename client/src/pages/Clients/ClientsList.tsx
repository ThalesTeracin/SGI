import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { Client, PaginatedResponse } from '../../types';
import { formatCPF, formatCNPJ, formatPhone } from '../../utils/format';
import { exportCSV } from '../../utils/export';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { MainLayout } from '../../components/layout/MainLayout';

export function ClientsList() {
  const [items, setItems] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, totalPages: 0 });
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (search) params.search = search;
      if (type) params.type = type;
      if (status) params.status = status;
      const res = await api.get('/clients', { params });
      const data: PaginatedResponse<Client> = res.data;
      setItems(data.data);
      setMeta({ total: data.meta.total, totalPages: data.meta.totalPages });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [page, type, status]);

  useEffect(() => {
    const t = setTimeout(() => { setPage(1); load(); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este cliente?')) return;
    try {
      await api.delete(`/clients/${id}`);
      load();
    } catch (e: any) {
      alert(e.response?.data?.message || 'Erro ao excluir');
    }
  };

  return (
    <MainLayout>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Clientes</h1>
            <p className="text-gray-500 dark:text-gray-400">Gerencie clientes pessoa física e jurídica</p>
          </div>
          <div className="flex gap-2">
            <Link to="/clients/new?type=pj"><Button>+ Pessoa Jurídica</Button></Link>
            <Link to="/clients/new?type=pf"><Button variant="success">+ Pessoa Física</Button></Link>
          </div>
        </div>

        <Card>
          <div className="p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
            <Input placeholder="Buscar por nome, CPF, CNPJ..." value={search} onChange={(e) => setSearch(e.target.value)} label="Buscar" />
            <Select label="Tipo" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">Todos</option>
              <option value="pf">Pessoa Física</option>
              <option value="pj">Pessoa Jurídica</option>
            </Select>
            <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Todos</option>
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
            </Select>
            <div className="flex items-end gap-2">
              <Button variant="outline" onClick={() => { setSearch(''); setType(''); setStatus(''); setPage(1); }}>Limpar</Button>
              {items.length > 0 && (
                <Button variant="outline" onClick={() => exportCSV(items, 'clientes.csv')}>Exportar CSV</Button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-500">Carregando...</div>
          ) : items.length === 0 ? (
            <EmptyState title="Nenhum cliente encontrado" description="Crie o primeiro cliente" icon="👥" />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    <tr>
                      <th className="px-6 py-3">Nome / Razão Social</th>
                      <th className="px-6 py-3">CPF / CNPJ</th>
                      <th className="px-6 py-3">Contato</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {items.map((c) => (
                      <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 dark:text-gray-100">{c.name}</div>
                          {c.nomeFantasia && <div className="text-xs text-gray-500 dark:text-gray-400">{c.nomeFantasia}</div>}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {c.type === 'pf' ? formatCPF(c.cpf) : formatCNPJ(c.cnpj)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                          <div>{formatPhone(c.telefone)}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{c.email}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                            c.status === 'ativo' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button onClick={() => navigate(`/clients/${c.id}`)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">Ver</button>
                          <button onClick={() => navigate(`/clients/edit/${c.id}?type=${c.type}`)} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">Editar</button>
                          {c.status === 'ativo' && (
                            <button onClick={() => handleDelete(c.id)} className="text-red-600 hover:text-red-800 text-sm font-medium">Excluir</button>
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