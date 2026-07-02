import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import api from '../../api/client';
import { Inspection, Equipment, INSPECTION_STATUS_LABELS } from '../../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from 'recharts';

interface DashboardStats {
  totalInspections: number;
  inspectionsByStatus: { status: string; count: number }[];
  inspectionsThisMonth: number;
  totalClients: number;
  totalEquipments: number;
  recentInspections: Inspection[];
  overdueEquipments: Equipment[];
  criticalIrregularitiesCount: number;
}

const STATUS_COLORS: Record<string, string> = {
  rascunho: 'bg-gray-100 text-gray-700',
  em_andamento: 'bg-blue-100 text-blue-700',
  aguardando_revisao: 'bg-yellow-100 text-yellow-700',
  em_revisao: 'bg-purple-100 text-purple-700',
  aprovado: 'bg-green-100 text-green-700',
  reprovado: 'bg-red-100 text-red-700',
  finalizado: 'bg-emerald-100 text-emerald-800',
  cancelado: 'bg-slate-100 text-slate-600',
};

function groupByMonth(inspections: Inspection[]): { month: string; count: number }[] {
  const grouped: Record<string, number> = {};
  inspections.forEach((insp) => {
    const date = new Date(insp.inspectionDate);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    grouped[key] = (grouped[key] || 0) + 1;
  });
  return Object.entries(grouped)
    .map(([key, count]) => {
      const [year, month] = key.split('-');
      return { month: `${month}/${year}`, count };
    })
    .sort((a, b) => a.month.localeCompare(b.month));
}

function StatCard({ label, value, color }: { label: string; value: number; color: 'blue' | 'yellow' | 'green' | 'red' }) {
  const borderColors = {
    blue: 'border-l-blue-500',
    yellow: 'border-l-yellow-500',
    green: 'border-l-green-500',
    red: 'border-l-red-500',
  };
  const textColors = {
    blue: 'text-blue-600',
    yellow: 'text-yellow-600',
    green: 'text-green-600',
    red: 'text-red-600',
  };
  return (
    <Card className={`border-l-4 ${borderColors[color]}`}>
      <CardBody>
                <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <p className={`text-3xl font-bold ${textColors[color]}`}>{value}</p>
      </CardBody>
    </Card>
  );
}

function MiniNavCard({ title, path }: { title: string; path: string }) {
  const disabled = path === '#';
  return (
    <Link
      to={path}
      className={`p-3 bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow block text-center ${
        disabled ? 'opacity-40 cursor-not-allowed pointer-events-none' : ''
      }`}
    >
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{title}</span>
    </Link>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/dashboard/stats');
      setStats(response.data.data || response.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Erro ao carregar dashboard');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={loadStats}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const statusChartData = (stats.inspectionsByStatus || []).map((item) => ({
    name: INSPECTION_STATUS_LABELS[item.status] || item.status,
    count: item.count,
  }));

  const monthlyData = groupByMonth(stats.recentInspections || []);

  const pendingCount = (stats.inspectionsByStatus || [])
    .filter((s) =>
      ['rascunho', 'em_andamento', 'aguardando_revisao', 'em_revisao'].includes(s.status)
    )
    .reduce((sum, s) => sum + s.count, 0);

  const approvedCount = (stats.inspectionsByStatus || [])
    .filter((s) => s.status === 'aprovado')
    .reduce((sum, s) => sum + s.count, 0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">SGI — Sistema de Gestão de Inspeções</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm dark:text-gray-300">
              {user?.name} · {user?.tenantName} · {user?.role}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total de Inspeções" value={stats.totalInspections || 0} color="blue" />
          <StatCard label="Pendentes" value={pendingCount} color="yellow" />
          <StatCard label="Aprovadas" value={approvedCount} color="green" />
          <StatCard label="Irregularidades Críticas" value={stats.criticalIrregularitiesCount || 0} color="red" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardHeader title="Alertas" />
            <CardBody>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Inspeções vencidas</span>
                  <span className="text-lg font-bold text-red-600 dark:text-red-400">{(stats.overdueEquipments || []).length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Irregularidades críticas abertas</span>
                  <span className="text-lg font-bold text-red-600 dark:text-red-400">{stats.criticalIrregularitiesCount || 0}</span>
                </div>
                {(stats.overdueEquipments || []).length > 0 && (
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">Últimos equipamentos vencidos</p>
                    <ul className="space-y-2">
                      {(stats.overdueEquipments || []).slice(0, 3).map((eq) => (
                        <li key={eq.id} className="flex justify-between items-center text-sm">
                          <Link to={`/equipments/${eq.id}`} className="text-blue-600 dark:text-blue-400 hover:underline truncate flex-1">
                            {eq.name}
                          </Link>
                          {eq.nextInspection && (
                            <span className="text-red-500 dark:text-red-400 text-xs font-medium ml-2 whitespace-nowrap">
                              {new Date(eq.nextInspection).toLocaleDateString('pt-BR')}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>

          <Card className="lg:col-span-2">
          <CardHeader title="Inspeções por Status" />
            <CardBody>
              {statusChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={statusChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-400 text-center py-12">Nenhum dado disponível</p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Inspeções por Mês" />
            <CardBody>
              {monthlyData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="#3B82F6"
                      strokeWidth={2}
                      name="Inspeções"
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-400 text-center py-12">Nenhum dado disponível</p>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader
              title="Inspeções Recentes"
              actions={
                <Link to="/inspections" className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                  Ver todas
                </Link>
              }
            />
            <CardBody className="p-0">
              {(stats.recentInspections || []).length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="text-left px-4 py-2 text-xs font-medium text-gray-500 uppercase">Nº</th>
                        <th className="text-left px-4 py-2 text-xs font-medium text-gray-500 uppercase">Equipamento</th>
                        <th className="text-left px-4 py-2 text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="text-left px-4 py-2 text-xs font-medium text-gray-500 uppercase">Data</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentInspections!.map((insp) => (
                        <tr key={insp.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-2.5 text-sm">
                            <Link to={`/inspections/${insp.id}`} className="text-blue-600 hover:underline">
                              {insp.inspectionNumber}
                            </Link>
                          </td>
                          <td className="px-4 py-2.5 text-sm text-gray-700">{insp.equipment?.name || '-'}</td>
                          <td className="px-4 py-2.5 text-sm">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[insp.status] || 'bg-gray-100 text-gray-700'}`}>
                              {INSPECTION_STATUS_LABELS[insp.status] || insp.status}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-sm text-gray-500">
                            {new Date(insp.inspectionDate).toLocaleDateString('pt-BR')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-400 text-center py-8">Nenhuma inspeção recente</p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Equipamentos com Inspeção Vencida"
              actions={
                <Link to="/equipments" className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                  Ver todos
                </Link>
              }
            />
            <CardBody className="p-0">
              {(stats.overdueEquipments || []).length > 0 ? (
                <ul className="divide-y divide-gray-100">
                  {stats.overdueEquipments!.map((eq) => (
                    <li key={eq.id} className="px-4 py-3 flex justify-between items-center hover:bg-gray-50">
                      <div className="min-w-0 flex-1">
                        <Link to={`/equipments/${eq.id}`} className="text-sm font-medium text-blue-600 hover:underline truncate block">
                          {eq.name}
                        </Link>
                        <p className="text-xs text-gray-500 truncate">
                          {eq.client?.name || eq.client?.razaoSocial || '-'}
                          {eq.unit ? ` · ${eq.unit.name}` : ''}
                        </p>
                      </div>
                      {eq.nextInspection && (
                        <span className="text-xs text-red-600 font-medium whitespace-nowrap ml-3">
                          {new Date(eq.nextInspection).toLocaleDateString('pt-BR')}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-400 text-center py-8">Nenhum equipamento com inspeção vencida</p>
              )}
            </CardBody>
          </Card>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wider">Acesso rápido</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            <MiniNavCard title="Clientes" path="/clients" />
            <MiniNavCard title="Unidades" path="/units" />
            <MiniNavCard title="Equipamentos" path="/equipments" />
            <MiniNavCard title="Inspeções" path="/inspections" />
            <MiniNavCard title="Relatórios" path="#" />
          </div>
        </div>
      </main>
    </div>
  );
}

export default DashboardPage;
