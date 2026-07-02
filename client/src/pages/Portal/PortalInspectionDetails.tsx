import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/client';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { PortalLayout } from './PortalLayout';
import { INSPECTION_STATUS_LABELS, INSPECTION_STATUS_COLORS, CRITICIDADE_COLORS, CRITICIDADE_LABELS } from '../../types';
import { formatDate } from '../../utils/format';
import { generateInspectionReport } from '../../utils/pdf';

export function PortalInspectionDetails() {
  const { id } = useParams();
  const [inspection, setInspection] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/portal/inspections/${id}`)
      .then((r) => setInspection(r.data.data))
      .catch((e) => setError(e.response?.data?.message || 'Erro ao carregar'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PortalLayout><div className="p-12 text-center">Carregando...</div></PortalLayout>;
  if (error) return <PortalLayout><div className="p-4 text-red-600">{error}</div></PortalLayout>;
  if (!inspection) return <PortalLayout><div className="p-4">Não encontrado</div></PortalLayout>;

  const canDownloadReport = ['aprovado', 'finalizado'].includes(inspection.status);

  return (
    <PortalLayout>
      <div className="space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold dark:text-white">{inspection.inspectionNumber}</h1>
            <p className="text-gray-500 dark:text-gray-400">{inspection.equipment?.name} · {inspection.inspectionType?.name}</p>
          </div>
          <div className="flex gap-2">
            <Link to="/portal/inspections"><Button variant="outline">Voltar</Button></Link>
            {canDownloadReport && <Button variant="success" onClick={() => generateInspectionReport(inspection)}>Baixar Laudo</Button>}
          </div>
        </div>

        <Card>
          <CardHeader title="Informações Gerais" />
          <CardBody className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm dark:text-gray-200">
            <div><span className="font-medium">Status:</span> <span className={`inline-flex px-2 py-0.5 text-xs rounded-full ${INSPECTION_STATUS_COLORS[inspection.status]}`}>{INSPECTION_STATUS_LABELS[inspection.status]}</span></div>
            <div><span className="font-medium">Data:</span> {formatDate(inspection.inspectionDate)}</div>
            <div><span className="font-medium">Equipamento:</span> {inspection.equipment?.name}</div>
            <div><span className="font-medium">Técnico:</span> {inspection.technician?.name}</div>
            {inspection.engineer && <div><span className="font-medium">Engenheiro:</span> {inspection.engineer?.name}</div>}
          </CardBody>
        </Card>

        {inspection.technicalOpinion && (
          <Card>
            <CardHeader title="Parecer Técnico" />
            <CardBody className="text-sm dark:text-gray-200 space-y-2">
              <div><span className="font-medium">Status Final:</span> {inspection.technicalOpinion.finalStatus}</div>
              {inspection.technicalOpinion.summary && <div><span className="font-medium">Resumo:</span> {inspection.technicalOpinion.summary}</div>}
              {inspection.technicalOpinion.conclusion && <div><span className="font-medium">Conclusão:</span> {inspection.technicalOpinion.conclusion}</div>}
            </CardBody>
          </Card>
        )}

        {inspection.irregularities?.length > 0 && (
          <Card>
            <CardHeader title="Irregularidades" />
            <CardBody className="space-y-3">
              {inspection.irregularities.map((irr: any) => (
                <div key={irr.id} className="border rounded p-3 dark:border-gray-700 dark:text-gray-200">
                  <div className="flex justify-between items-start">
                    <span className="font-medium">{irr.title}</span>
                    <span className={`inline-flex px-2 py-0.5 text-xs rounded-full ${CRITICIDADE_COLORS[irr.criticidade]}`}>{CRITICIDADE_LABELS[irr.criticidade] || irr.criticidade}</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{irr.description}</p>
                  <p className="text-xs text-gray-500 mt-1">Status: {irr.status}</p>
                </div>
              ))}
            </CardBody>
          </Card>
        )}
      </div>
    </PortalLayout>
  );
}
