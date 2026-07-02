import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { PortalLayout } from './PortalLayout';
import { INSPECTION_STATUS_LABELS, INSPECTION_STATUS_COLORS } from '../../types';
import { formatDate } from '../../utils/format';

export function PortalDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/portal/dashboard')
      .then((r) => setData(r.data.data))
      .catch((e) => setError(e.response?.data?.message || 'Erro ao carregar'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PortalLayout><div className="p-12 text-center">Carregando...</div></PortalLayout>;
  if (error) return <PortalLayout><div className="p-4 text-red-600">{error}</div></PortalLayout>;

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold dark:text-white">Olá, {data?.client?.razaoSocial || data?.client?.name}</h1>
          <p className="text-gray-500 dark:text-gray-400">Acompanhe suas inspeções e equipamentos</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardBody className="text-center">
              <div className="text-3xl font-bold text-blue-600">{data?.stats?.totalEquipments}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Equipamentos</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center">
              <div className="text-3xl font-bold text-green-600">{data?.stats?.totalInspections}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Inspeções</div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center">
              <div className="text-3xl font-bold text-red-600">{data?.stats?.openIrregularities}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Irregularidades em aberto</div>
            </CardBody>
          </Card>
        </div>

        <Card>
          <CardHeader title="Últimas Inspeções" actions={<Link to="/portal/inspections" className="text-sm text-blue-600 hover:underline">Ver todas</Link>} />
          <CardBody>
            {data?.latestInspections?.length === 0 ? (
              <p className="text-gray-500">Nenhuma inspeção encontrada.</p>
            ) : (
              <div className="space-y-3">
                {data?.latestInspections?.map((inspection: any) => (
                  <div key={inspection.id} className="flex justify-between items-center p-3 border rounded-lg dark:border-gray-700">
                    <div>
                      <p className="font-medium dark:text-white">{inspection.inspectionNumber}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{inspection.equipment?.name} · {inspection.inspectionType?.name}</p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${INSPECTION_STATUS_COLORS[inspection.status]}`}>
                        {INSPECTION_STATUS_LABELS[inspection.status] || inspection.status}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">{formatDate(inspection.inspectionDate)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </PortalLayout>
  );
}
