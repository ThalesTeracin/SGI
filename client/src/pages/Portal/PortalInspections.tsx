import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { PortalLayout } from './PortalLayout';
import { INSPECTION_STATUS_LABELS, INSPECTION_STATUS_COLORS } from '../../types';
import { formatDate } from '../../utils/format';

export function PortalInspections() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/portal/inspections')
      .then((r) => setItems(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PortalLayout>
      <Card>
        <CardHeader title="Minhas Inspeções" />
        <CardBody>
          {loading ? (
            <div className="text-center py-8 text-gray-500">Carregando...</div>
          ) : items.length === 0 ? (
            <p className="text-gray-500">Nenhuma inspeção encontrada.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                  <tr>
                    <th className="px-4 py-2">Nº</th>
                    <th className="px-4 py-2">Equipamento</th>
                    <th className="px-4 py-2">Tipo</th>
                    <th className="px-4 py-2">Data</th>
                    <th className="px-4 py-2">Status</th>
                    <th className="px-4 py-2">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-gray-700">
                  {items.map((i) => (
                    <tr key={i.id} className="dark:text-gray-200">
                      <td className="px-4 py-2 font-mono">{i.inspectionNumber}</td>
                      <td className="px-4 py-2">{i.equipment?.name}</td>
                      <td className="px-4 py-2">{i.inspectionType?.name}</td>
                      <td className="px-4 py-2">{formatDate(i.inspectionDate)}</td>
                      <td className="px-4 py-2">
                        <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${INSPECTION_STATUS_COLORS[i.status]}`}>
                          {INSPECTION_STATUS_LABELS[i.status] || i.status}
                        </span>
                      </td>
                      <td className="px-4 py-2">
                        <Link to={`/portal/inspections/${i.id}`} className="text-blue-600 hover:underline text-xs">Ver detalhes</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </PortalLayout>
  );
}
