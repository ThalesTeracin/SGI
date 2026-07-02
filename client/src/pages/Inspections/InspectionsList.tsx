import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import { Client, Equipment, Inspection, InspectionType, PaginatedResponse } from '../../types';
import { Card } from '../../components/ui/Card';
import { Input, Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Pagination } from '../../components/ui/Pagination';
import { MainLayout } from '../../components/layout/MainLayout';
import { INSPECTION_STATUS_COLORS, INSPECTION_STATUS_LABELS } from '../../types';
import { formatDate } from '../../utils/format';
import { exportCSV } from '../../utils/export';

export function InspectionsList() {
  const [items, setItems] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [inspectionTypeId, setInspectionTypeId] = useState('');
  const [clientId, setClientId] = useState('');
  const [equipmentId, setEquipmentId] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [types, setTypes] = useState<InspectionType[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [equipments, setEquipments] = useState<Equipment[]>([]);

  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, totalPages: 0 });

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const qc = searchParams.get('clientId');
    const qe = searchParams.get('equipmentId');
    if (qc) setClientId(qc); else setClientId('');
    if (qe) setEquipmentId(qe); else setEquipmentId('');
  }, [searchParams]);

  useEffect(() => {
    api.get('/inspections/types').then((r) => setTypes(r.data.data));
    api.get('/clients?limit=100').then((r) => setClients(r.data.data));
    api.get('/equipments?limit=100').then((r) => setEquipments(r.data.data));
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (search) params.search = search;
      if (status) params.status = status;
      if (inspectionTypeId) params.inspectionTypeId = inspectionTypeId;
      if (clientId) params.clientId = clientId;
      if (equipmentId) params.equipmentId = equipmentId;
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;
      const res = await api.get('/inspections', { params });
      const data: PaginatedResponse<Inspection> = res.data;
      setItems(data.data);
      setMeta({ total: data.meta.total, totalPages: data.meta.totalPages });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status, inspectionTypeId, clientId, equipmentId, dateFrom, dateTo]);

  useEffect(() => {
    const t = setTimeout(() => { setPage(1); load(); }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <MainLayout>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold dark:text-gray-100">Inspeções</h1>
            <p className="text-gray-500 dark:text-gray-400">Gestão de inspeções técnicas</p>
          </div>
          <div className="flex gap-2">
            <Link to="/inspections/calendar"><Button variant="outline">Calendário</Button></Link>
            <Link to="/inspections/new"><Button>+ Nova Inspeção</Button></Link>
          </div>
        </div>

        <Card>
          <div className="p-4 grid grid-cols-1 md:grid-cols-6 gap-3">
            <Input label="Buscar" placeholder="Nº inspeção..." value={search} onChange={(e) => setSearch(e.target.value)} className="md:col-span-2" />
            <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Todos</option>
              {Object.entries(INSPECTION_STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </Select>
            <Select label="Tipo" value={inspectionTypeId} onChange={(e) => setInspectionTypeId(e.target.value)}>
              <option value="">Todos</option>
              {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
            <Select label="Cliente" value={clientId} onChange={(e) => setClientId(e.target.value)}>
              <option value="">Todos</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name.slice(0, 30)}</option>)}
            </Select>
            <Select label="Equipamento" value={equipmentId} onChange={(e) => setEquipmentId(e.target.value)}>
              <option value="">Todos</option>
              {equipments.map((e) => <option key={e.id} value={e.id}>{e.name.slice(0, 30)}</option>)}
            </Select>
            <Input label="De" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            <Input label="Até" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            <div className="flex items-end gap-2">
              <Button variant="outline" onClick={() => {
                setSearch(''); setStatus(''); setInspectionTypeId('');
                setClientId(''); setEquipmentId(''); setDateFrom(''); setDateTo('');
                setPage(1);
              }}>Limpar</Button>
              {items.length > 0 && (
                <Button variant="outline" onClick={() => exportCSV(items, 'inspecoes.csv')}>Exportar CSV</Button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-500">Carregando...</div>
          ) : items.length === 0 ? (
            <EmptyState title="Nenhuma inspeção" icon="📋" />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    <tr>
                      <th className="px-6 py-3">Nº / Tipo</th>
                      <th className="px-6 py-3">Cliente / Equipamento</th>
                      <th className="px-6 py-3">Data</th>
                      <th className="px-6 py-3">Técnico</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3">Progresso</th>
                      <th className="px-6 py-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y dark:divide-gray-700">
                    {items.map((i) => (
                      <tr key={i.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                        <td className="px-6 py-4">
                          <div className="font-mono font-medium text-sm dark:text-gray-100">{i.inspectionNumber}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{i.inspectionType?.name}</div>
                        </td>
                        <td className="px-6 py-4 text-sm dark:text-gray-300">
                          <div>{i.client?.razaoSocial || i.client?.name}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{i.equipment?.name}</div>
                        </td>
                        <td className="px-6 py-4 text-sm dark:text-gray-300">{formatDate(i.inspectionDate)}</td>
                        <td className="px-6 py-4 text-sm dark:text-gray-300">{i.technician?.name}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${INSPECTION_STATUS_COLORS[i.status] || 'bg-gray-100 text-gray-800'}`}>
                            {INSPECTION_STATUS_LABELS[i.status] || i.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all"
                              style={{ width: `${i.progress}%` }}
                            />
                          </div>
                          <div className="text-xs text-gray-500 mt-1">{i.progress}%</div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button onClick={() => navigate(`/inspections/${i.id}`)} className="text-blue-600 text-sm font-medium">Abrir</button>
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