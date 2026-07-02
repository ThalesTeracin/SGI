import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { PortalLayout } from './PortalLayout';
import { formatDate } from '../../utils/format';

export function PortalEquipments() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/portal/equipments')
      .then((r) => setItems(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PortalLayout>
      <Card>
        <CardHeader title="Meus Equipamentos" />
        <CardBody>
          {loading ? (
            <div className="text-center py-8 text-gray-500">Carregando...</div>
          ) : items.length === 0 ? (
            <p className="text-gray-500">Nenhum equipamento encontrado.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                  <tr>
                    <th className="px-4 py-2">Nome</th>
                    <th className="px-4 py-2">Categoria</th>
                    <th className="px-4 py-2">Unidade</th>
                    <th className="px-4 py-2">Próx. Inspeção</th>
                    <th className="px-4 py-2">Status</th>
                    <th className="px-4 py-2">Inspeções</th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-gray-700">
                  {items.map((e) => (
                    <tr key={e.id} className="dark:text-gray-200">
                      <td className="px-4 py-2 font-medium">{e.name}</td>
                      <td className="px-4 py-2">{e.category?.name || '-'}</td>
                      <td className="px-4 py-2">{e.unit?.name || '-'}</td>
                      <td className="px-4 py-2">{formatDate(e.nextInspection)}</td>
                      <td className="px-4 py-2">
                        <span className={`inline-flex px-2 py-0.5 text-xs rounded-full ${e.status === 'ativo' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                          {e.status}
                        </span>
                      </td>
                      <td className="px-4 py-2">{e._count?.inspections || 0}</td>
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
