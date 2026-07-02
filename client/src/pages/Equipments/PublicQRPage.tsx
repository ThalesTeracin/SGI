import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../api/client';
import { formatDate } from '../../utils/format';

interface PublicEquipment {
  name: string;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  status: string;
  nextInspection?: string;
  situacao?: string;
  tenantName: string;
  clientName: string;
  category?: string;
}

export function PublicQRPage() {
  const { qrCode } = useParams();
  const [data, setData] = useState<PublicEquipment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/equipments/qr/${qrCode}`)
      .then((r) => setData(r.data.data))
      .catch((e) => setError(e.response?.data?.message || 'Equipamento não encontrado'))
      .finally(() => setLoading(false));
  }, [qrCode]);

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <p className="text-gray-600">Carregando...</p>
    </div>
  );

  if (error || !data) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow p-8 max-w-md text-center">
        <div className="text-6xl mb-4">⚠️</div>
        <h1 className="text-xl font-bold mb-2">Equipamento não encontrado</h1>
        <p className="text-gray-600">{error}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-blue-600 text-white px-6 py-4">
            <p className="text-sm opacity-80">Equipamento verificado · SGI</p>
            <h1 className="text-2xl font-bold mt-1">Identificação Técnica</h1>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b">
              <div className="text-5xl">⚙️</div>
              <div>
                <h2 className="text-xl font-bold">{data.name}</h2>
                <p className="text-sm text-gray-500">{data.clientName}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Fabricante</p>
                <p className="font-medium">{data.manufacturer || '-'}</p>
              </div>
              <div>
                <p className="text-gray-500">Modelo</p>
                <p className="font-medium">{data.model || '-'}</p>
              </div>
              <div>
                <p className="text-gray-500">Nº Série</p>
                <p className="font-mono">{data.serialNumber || '-'}</p>
              </div>
              <div>
                <p className="text-gray-500">Categoria</p>
                <p className="font-medium">{data.category || '-'}</p>
              </div>
              <div>
                <p className="text-gray-500">Situação</p>
                <p className="font-medium capitalize">{data.situacao || '-'}</p>
              </div>
              <div>
                <p className="text-gray-500">Status</p>
                <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${
                  data.status === 'ativo' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>{data.status}</span>
              </div>
              <div className="col-span-2">
                <p className="text-gray-500">Próxima Inspeção</p>
                <p className="text-lg font-semibold">
                  {formatDate(data.nextInspection) || '-'}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t text-xs text-gray-500 text-center">
              <p>Em caso de dúvidas ou para acessar detalhes completos, entre em contato com o responsável.</p>
              <p className="mt-1">Empresa: {data.tenantName}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}