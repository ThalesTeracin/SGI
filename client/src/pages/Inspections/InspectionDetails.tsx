import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import {
  Inspection, Measurement, Irregularity, Recommendation,
  ChecklistTemplate, StatusHistoryEntry,
  INSPECTION_STATUS_LABELS, INSPECTION_STATUS_COLORS,
  CRITICIDADE_LABELS, CRITICIDADE_COLORS,
} from '../../types';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Modal } from '../../components/ui/Modal';
import { MainLayout } from '../../components/layout/MainLayout';
import { formatDate } from '../../utils/format';
import { generateInspectionReport } from '../../utils/pdf';

const TABS = [
  { key: 'geral', label: 'Dados Gerais' },
  { key: 'checklist', label: 'Checklist' },
  { key: 'medicoes', label: 'Medições' },
  { key: 'irregularidades', label: 'Irregularidades' },
  { key: 'recomendacoes', label: 'Recomendações' },
  { key: 'parecer', label: 'Parecer Técnico' },
  { key: 'historico', label: 'Histórico' },
  { key: 'fotos', label: 'Fotos' },
];

const VALID_TRANSITIONS: Record<string, string[]> = {
  rascunho: ['em_andamento', 'cancelado'],
  em_andamento: ['aguardando_revisao', 'rascunho', 'cancelado'],
  aguardando_revisao: ['em_revisao', 'em_andamento', 'cancelado'],
  em_revisao: ['aprovado', 'reprovado', 'em_andamento', 'cancelado'],
  aprovado: ['finalizado'],
  reprovado: ['em_andamento', 'cancelado'],
  finalizado: [],
  cancelado: [],
};

const techTransitions = (role: string): string[] => {
  if (role === 'technician') return ['em_andamento', 'aguardando_revisao', 'rascunho'];
  return [];
};

export function InspectionDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const userRole = user?.role || '';

  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('geral');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/inspections/${id}`);
      setInspection(res.data.data);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Erro ao carregar');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const showSuccess = (msg: string) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3000);
  };

  if (loading) return <MainLayout><div className="p-12 text-center text-gray-500">Carregando...</div></MainLayout>;
  if (!inspection) return <MainLayout><Alert type="error" message="Inspeção não encontrada" /></MainLayout>;

  const isLocked = ['finalizado', 'cancelado'].includes(inspection.status);

  return (
    <MainLayout>
      <div className="space-y-4">
        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

        <div className="flex justify-between items-start flex-wrap gap-2">
          <div>
            <h1 className="text-2xl font-bold font-mono">{inspection.inspectionNumber}</h1>
            <p className="text-sm text-gray-500">
              {inspection.inspectionType?.name} · {inspection.client?.razaoSocial || inspection.client?.name} · {inspection.equipment?.name}
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Link to="/inspections"><Button variant="outline">Voltar</Button></Link>
            <StatusButton inspection={inspection} userRole={userRole} isLocked={isLocked} onUpdate={load} onError={setError} onSuccess={showSuccess} />
            {!isLocked && <Link to={`/inspections/edit/${id}`}><Button variant="secondary">Editar</Button></Link>}
            {['finalizado', 'aprovado'].includes(inspection.status) && (
              <Button variant="success" onClick={() => generateInspectionReport(inspection)}>Emitir Laudo</Button>
            )}
          </div>
        </div>

        <div className="flex gap-1 border-b overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.key
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
              {tab.key === 'checklist' && inspection._count?.answers ? ` (${inspection._count.answers})` : ''}
              {tab.key === 'medicoes' && inspection._count?.measurements ? ` (${inspection._count.measurements})` : ''}
              {tab.key === 'irregularidades' && inspection._count?.irregularities ? ` (${inspection._count.irregularities})` : ''}
              {tab.key === 'recomendacoes' && inspection._count?.recommendations ? ` (${inspection._count.recommendations})` : ''}
              {tab.key === 'fotos' && inspection._count?.photos ? ` (${inspection._count.photos})` : ''}
            </button>
          ))}
        </div>

        {activeTab === 'geral' && <GeralTab inspection={inspection} />}
        {activeTab === 'checklist' && <ChecklistTab inspection={inspection} isLocked={isLocked} onUpdate={load} onError={setError} onSuccess={showSuccess} />}
        {activeTab === 'medicoes' && <MedicoesTab inspection={inspection} isLocked={isLocked} onUpdate={load} onError={setError} onSuccess={showSuccess} />}
        {activeTab === 'irregularidades' && <IrregularidadesTab inspection={inspection} isLocked={isLocked} userRole={userRole} onUpdate={load} onError={setError} onSuccess={showSuccess} />}
        {activeTab === 'recomendacoes' && <RecomendacoesTab inspection={inspection} isLocked={isLocked} onUpdate={load} onError={setError} onSuccess={showSuccess} />}
        {activeTab === 'parecer' && <ParecerTab inspection={inspection} isLocked={isLocked} userRole={userRole} onUpdate={load} onError={setError} onSuccess={showSuccess} />}
        {activeTab === 'historico' && <HistoricoTab history={inspection.statusHistory || []} />}
        {activeTab === 'fotos' && <FotosTab photos={inspection.photos || []} />}
      </div>
    </MainLayout>
  );
}

function StatusButton({ inspection, userRole, isLocked, onUpdate, onError, onSuccess }: {
  inspection: Inspection;
  userRole: string;
  isLocked: boolean;
  onUpdate: () => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const allowed = isLocked ? [] : VALID_TRANSITIONS[inspection.status] || [];
  const techOnly = techTransitions(userRole);
  const transitions = allowed.map((s) => {
    const disabled = userRole === 'technician' && !techOnly.includes(s);
    return { status: s, disabled };
  }).filter((t) => {
    if (!['engineer', 'admin', 'super_admin'].includes(userRole)) {
      if (['aprovado', 'reprovado', 'em_revisao', 'finalizado'].includes(t.status)) return false;
    }
    return true;
  });

  if (transitions.length === 0 && !isLocked) {
    const lockedStatuses = ['finalizado', 'cancelado'];
    if (lockedStatuses.includes(inspection.status)) return null;
    return <span className="text-xs text-gray-400 italic">Sem transições disponíveis</span>;
  }

  const handleChange = async (newStatus: string) => {
    if (newStatus === 'cancelado' && !reason) {
      onError('Cancelamento exige motivo');
      return;
    }
    setLoading(true);
    try {
      await api.patch(`/inspections/${inspection.id}/status`, { status: newStatus, reason, notes });
      onSuccess(`Status alterado para ${INSPECTION_STATUS_LABELS[newStatus] || newStatus}`);
      setOpen(false);
      setReason('');
      setNotes('');
      onUpdate();
    } catch (e: any) {
      onError(e.response?.data?.message || 'Erro ao alterar status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>Mudar Status</Button>
      {open && (
        <Modal isOpen={open} onClose={() => { setOpen(false); setReason(''); setNotes(''); }} title="Alterar Status" size="sm">
          <div className="space-y-3">
            <p className="text-sm text-gray-600">
              Status atual: <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${INSPECTION_STATUS_COLORS[inspection.status]}`}>{INSPECTION_STATUS_LABELS[inspection.status]}</span>
            </p>
            {transitions.map((t) => (
              <div key={t.status} className="flex gap-2">
                <Input label="Motivo" value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t.status === 'cancelado' ? 'Obrigatório' : 'Opcional'} />
                <Input label="Observações" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Opcional" />
              </div>
            ))}
            <div className="flex flex-col gap-2">
              {transitions.map((t) => (
                <Button
                  key={t.status}
                  variant={t.status === 'cancelado' ? 'danger' : t.status === 'aprovado' || t.status === 'finalizado' ? 'success' : 'primary'}
                  disabled={t.disabled || (t.status === 'cancelado' && !reason)}
                  loading={loading}
                  onClick={() => handleChange(t.status)}
                >
                  {INSPECTION_STATUS_LABELS[t.status] || t.status}
                  {t.disabled && ' (sem permissão)'}
                </Button>
              ))}
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

function GeralTab({ inspection }: { inspection: Inspection }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card>
        <CardHeader title="Identificação" />
        <CardBody className="grid grid-cols-2 gap-2 text-sm">
          <div><span className="font-medium">Nº Inspeção:</span> <span className="font-mono">{inspection.inspectionNumber}</span></div>
          <div><span className="font-medium">Tipo:</span> {inspection.inspectionType?.name}</div>
          <div><span className="font-medium">Status:</span> <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${INSPECTION_STATUS_COLORS[inspection.status]}`}>{INSPECTION_STATUS_LABELS[inspection.status]}</span></div>
          <div><span className="font-medium">Progresso:</span> {inspection.progress}%</div>
          <div className="col-span-2">
            <div className="w-full bg-gray-200 rounded-full h-2.5 mt-1">
              <div className="bg-blue-600 h-2.5 rounded-full transition-all" style={{ width: `${inspection.progress}%` }} />
            </div>
          </div>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Local" />
        <CardBody className="grid grid-cols-2 gap-2 text-sm">
          <div className="col-span-2"><span className="font-medium">Cliente:</span> {inspection.client?.razaoSocial || inspection.client?.name}</div>
          <div className="col-span-2"><span className="font-medium">Equipamento:</span> {inspection.equipment?.name}</div>
          {inspection.unit && <div className="col-span-2"><span className="font-medium">Unidade:</span> {inspection.unit.name}</div>}
          <div><span className="font-medium">Data:</span> {formatDate(inspection.inspectionDate)}</div>
          <div><span className="font-medium">Horário:</span> {inspection.startTime || '-'} {inspection.endTime ? `→ ${inspection.endTime}` : ''}</div>
          <div><span className="font-medium">Periodicidade:</span> {inspection.periodicidade || '-'}</div>
          <div><span className="font-medium">Próx. Inspeção:</span> {formatDate(inspection.nextInspectionDate)}</div>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Responsáveis" />
        <CardBody className="grid grid-cols-2 gap-2 text-sm">
          <div className="col-span-2"><span className="font-medium">Técnico:</span> {inspection.technician?.name}</div>
          <div className="col-span-2"><span className="font-medium">Engenheiro:</span> {inspection.engineer?.name || 'Não atribuído'}</div>
          <div className="col-span-2"><span className="font-medium">Resp. Cliente:</span> {inspection.clientResponsible || '-'}</div>
          <div className="col-span-2"><span className="font-medium">Situação Equip:</span> {inspection.equipmentSituation || '-'}</div>
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Detalhes" />
        <CardBody className="text-sm space-y-2">
          {inspection.motivo && <div><span className="font-medium">Motivo:</span> {inspection.motivo}</div>}
          {inspection.observacoesIniciais && <div><span className="font-medium">Obs. Iniciais:</span> <p className="whitespace-pre-wrap mt-1 text-gray-600">{inspection.observacoesIniciais}</p></div>}
          {!inspection.motivo && !inspection.observacoesIniciais && <p className="text-gray-400">Nenhum detalhe adicional</p>}
        </CardBody>
      </Card>
    </div>
  );
}

function ChecklistTab({ inspection, isLocked, onUpdate, onError, onSuccess }: {
  inspection: Inspection;
  isLocked: boolean;
  onUpdate: () => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}) {
  const [template, setTemplate] = useState<ChecklistTemplate | null>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (inspection.checklistTemplateId) {
      api.get(`/inspections/templates/${inspection.checklistTemplateId}`)
        .then((r) => setTemplate(r.data.data))
        .catch(() => {});
    }
    if (inspection.answers) {
      const map: Record<string, any> = {};
      inspection.answers.forEach((a) => { map[a.questionKey] = a; });
      setAnswers(map);
    }
  }, [inspection]);

  const handleAnswerChange = (questionKey: string, field: string, value: any) => {
    setAnswers((prev) => ({
      ...prev,
      [questionKey]: {
        ...prev[questionKey],
        [field]: value,
      },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = Object.values(answers).map((a: any) => ({
        questionKey: a.questionKey || a.id,
        questionText: a.questionText || '',
        questionType: a.questionType || 'text',
        sectionKey: a.sectionKey || '',
        sectionTitle: a.sectionTitle || '',
        answerValue: a.answerValue,
        answerNumeric: a.answerNumeric ? Number(a.answerNumeric) : undefined,
        answerDate: a.answerDate,
        observation: a.observation,
        notApplicable: a.notApplicable || false,
        generatesNC: a.generatesNC || false,
        isMandatory: a.isMandatory || false,
      }));
      await api.post(`/inspections/${inspection.id}/answers`, { answers: payload });
      onSuccess('Respostas salvas');
      onUpdate();
    } catch (e: any) {
      onError(e.response?.data?.message || 'Erro ao salvar');
    } finally {
      setSaving(false);
    }
  };

  if (!template || !template.currentVersion) {
    const hasExisting = inspection.answers && inspection.answers.length > 0;
    return (
      <Card>
        <CardHeader title="Checklist" subtitle={hasExisting ? `${inspection.answers!.length} respostas existentes` : 'Nenhum template associado'} />
        <CardBody>
          <p className="text-gray-500">Nenhum template de checklist associado a esta inspeção.</p>
          {hasExisting && (
            <div className="mt-4 space-y-3">
              {inspection.answers!.map((a) => (
                <div key={a.id} className="border rounded p-3">
                  <p className="text-sm font-medium">{a.questionText}</p>
                  <p className="text-xs text-gray-500">Seção: {a.sectionTitle} | Tipo: {a.questionType}</p>
                  <p className="text-sm mt-1">Resposta: {a.answerValue || a.answerNumeric || a.answerDate || (a.notApplicable ? 'N/A' : 'Sem resposta')}</p>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    );
  }

  const sections = template.currentVersion ? (template as any).sections || (template as any).versions?.[0]?.sections || [] : [];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader title={`Checklist: ${template.name}`} subtitle={`Versão ${template.currentVersion}`} actions={!isLocked ? <Button variant="primary" loading={saving} onClick={handleSave}>Salvar Respostas</Button> : undefined} />
      </Card>
      {sections.length === 0 ? (
        <Card><CardBody><p className="text-gray-500">Template sem seções definidas.</p></CardBody></Card>
      ) : (
        sections.map((section: any, si: number) => (
          <Card key={si}>
            <CardHeader title={section.title || `Seção ${si + 1}`} subtitle={section.description} />
            <CardBody className="space-y-4">
              {(section.questions || []).map((q: any, qi: number) => {
                const questionKey = q.key || `q_${si}_${qi}`;
                const answer = answers[questionKey] || {
                  questionKey, questionText: q.text, questionType: q.type,
                  sectionKey: section.key || `s_${si}`, sectionTitle: section.title || `Seção ${si + 1}`,
                  answerValue: '', answerNumeric: undefined, answerDate: '', observation: '',
                  notApplicable: false, generatesNC: q.nc || false, isMandatory: q.required || false,
                };

                return (
                  <div key={questionKey} className={`border rounded-lg p-4 ${q.required ? 'border-l-4 border-l-blue-500' : ''}`}>
                    <div className="flex justify-between items-start mb-2">
                      <p className="text-sm font-medium">
                        {qi + 1}. {q.text}
                        {q.required && <span className="text-red-500 ml-1">*</span>}
                      </p>
                      <label className="flex items-center gap-1 text-xs text-gray-500">
                        <input
                          type="checkbox"
                          checked={answer.notApplicable}
                          disabled={isLocked}
                          onChange={(e) => handleAnswerChange(questionKey, 'notApplicable', e.target.checked)}
                          className="rounded"
                        />
                        N/A
                      </label>
                    </div>

                    {!answer.notApplicable && (
                      <>
                        {q.type === 'text' || q.type === 'string' ? (
                          <Textarea
                            value={answer.answerValue || ''}
                            onChange={(e) => handleAnswerChange(questionKey, 'answerValue', e.target.value)}
                            disabled={isLocked}
                            placeholder="Digite a resposta..."
                          />
                        ) : q.type === 'numeric' || q.type === 'number' ? (
                          <Input
                            type="number"
                            value={answer.answerNumeric ?? ''}
                            onChange={(e) => handleAnswerChange(questionKey, 'answerNumeric', e.target.value)}
                            disabled={isLocked}
                            placeholder="Valor numérico"
                          />
                        ) : q.type === 'date' ? (
                          <Input
                            type="date"
                            value={answer.answerDate || ''}
                            onChange={(e) => handleAnswerChange(questionKey, 'answerDate', e.target.value)}
                            disabled={isLocked}
                          />
                        ) : q.type === 'select' || q.type === 'boolean' ? (
                          <Select
                            value={answer.answerValue || ''}
                            onChange={(e) => handleAnswerChange(questionKey, 'answerValue', e.target.value)}
                            disabled={isLocked}
                          >
                            <option value="">Selecione...</option>
                            {(q.options || ['Sim', 'Não']).map((opt: string) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </Select>
                        ) : (
                          <Textarea
                            value={answer.answerValue || ''}
                            onChange={(e) => handleAnswerChange(questionKey, 'answerValue', e.target.value)}
                            disabled={isLocked}
                            placeholder="Digite a resposta..."
                          />
                        )}
                        <Input
                          value={answer.observation || ''}
                          onChange={(e) => handleAnswerChange(questionKey, 'observation', e.target.value)}
                          disabled={isLocked}
                          placeholder="Observação (opcional)"
                        />
                      </>
                    )}
                  </div>
                );
              })}
            </CardBody>
          </Card>
        ))
      )}
      {!isLocked && sections.length > 0 && (
        <div className="flex justify-end">
          <Button variant="primary" loading={saving} onClick={handleSave}>Salvar Respostas</Button>
        </div>
      )}
    </div>
  );
}

function MedicoesTab({ inspection, isLocked, onUpdate, onError, onSuccess }: {
  inspection: Inspection;
  isLocked: boolean;
  onUpdate: () => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}) {
  const [items, setItems] = useState<Measurement[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', category: '', value: '', unit: '',
    expectedValue: '', minValue: '', maxValue: '',
    instrument: '', instrumentNumber: '', calibrationDate: '', calibrationValid: 'sim',
    observation: '',
  });

  useEffect(() => {
    if (inspection.measurements) setItems(inspection.measurements);
  }, [inspection]);

  const handleAdd = async () => {
    if (!form.name) { onError('Nome da medição é obrigatório'); return; }
    setSaving(true);
    try {
      const payload: any = { name: form.name };
      if (form.category) payload.category = form.category;
      if (form.value) payload.value = Number(form.value);
      if (form.unit) payload.unit = form.unit;
      if (form.expectedValue) payload.expectedValue = Number(form.expectedValue);
      if (form.minValue) payload.minValue = Number(form.minValue);
      if (form.maxValue) payload.maxValue = Number(form.maxValue);
      if (form.instrument) payload.instrument = form.instrument;
      if (form.instrumentNumber) payload.instrumentNumber = form.instrumentNumber;
      if (form.calibrationDate) payload.calibrationDate = form.calibrationDate;
      if (form.calibrationValid) payload.calibrationValid = form.calibrationValid;
      if (form.observation) payload.observation = form.observation;

      await api.post(`/inspections/${inspection.id}/measurements`, payload);
      onSuccess('Medição registrada');
      setShowForm(false);
      setForm({ name: '', category: '', value: '', unit: '', expectedValue: '', minValue: '', maxValue: '', instrument: '', instrumentNumber: '', calibrationDate: '', calibrationValid: 'sim', observation: '' });
      onUpdate();
    } catch (e: any) {
      onError(e.response?.data?.message || 'Erro ao registrar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Medições" subtitle={`${items.length} registro(s)`} actions={!isLocked ? <Button variant="secondary" onClick={() => setShowForm(!showForm)}>+ Nova Medição</Button> : undefined} />
      <CardBody>
        {showForm && (
          <div className="mb-6 border rounded-lg p-4 bg-gray-50">
            <h4 className="font-medium mb-3">Nova Medição</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Input label="Nome *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex: Pressão do vaso" />
              <Input label="Categoria" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Ex: Pressão" />
              <Input label="Valor" type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
              <Input label="Unidade" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="bar, °C, mm" />
              <Input label="Esperado" type="number" value={form.expectedValue} onChange={(e) => setForm({ ...form, expectedValue: e.target.value })} />
              <Input label="Mínimo" type="number" value={form.minValue} onChange={(e) => setForm({ ...form, minValue: e.target.value })} />
              <Input label="Máximo" type="number" value={form.maxValue} onChange={(e) => setForm({ ...form, maxValue: e.target.value })} />
              <Input label="Instrumento" value={form.instrument} onChange={(e) => setForm({ ...form, instrument: e.target.value })} placeholder="Ex: Manômetro" />
              <Input label="Nº Instrumento" value={form.instrumentNumber} onChange={(e) => setForm({ ...form, instrumentNumber: e.target.value })} />
              <Input label="Calibração" type="date" value={form.calibrationDate} onChange={(e) => setForm({ ...form, calibrationDate: e.target.value })} />
              <Select label="Calibração Válida?" value={form.calibrationValid} onChange={(e) => setForm({ ...form, calibrationValid: e.target.value })}>
                <option value="sim">Sim</option>
                <option value="nao">Não</option>
                <option value="nao_aplicavel">Não se aplica</option>
              </Select>
              <div className="md:col-span-3">
                <Textarea label="Observação" value={form.observation} onChange={(e) => setForm({ ...form, observation: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <Button variant="primary" loading={saving} onClick={handleAdd}>Registrar</Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </div>
        )}

        {items.length === 0 ? (
          <p className="text-gray-500 text-sm">Nenhuma medição registrada.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
                <tr>
                  <th className="px-4 py-2">Nome</th>
                  <th className="px-4 py-2">Valor</th>
                  <th className="px-4 py-2">Limites</th>
                  <th className="px-4 py-2">Resultado</th>
                  <th className="px-4 py-2">Instrumento</th>
                  <th className="px-4 py-2">Data</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {items.map((m) => {
                  const outOfLimit = m.result === 'abaixo_limite' || m.result === 'acima_limite';
                  return (
                    <tr key={m.id} className={outOfLimit ? 'bg-red-50' : ''}>
                      <td className="px-4 py-2 font-medium">{m.name}</td>
                      <td className="px-4 py-2 font-mono">{m.value}{m.unit ? ` ${m.unit}` : ''}</td>
                      <td className="px-4 py-2 text-xs">
                        {m.minValue != null && m.maxValue != null
                          ? `${m.minValue} - ${m.maxValue} ${m.unit || ''}`
                          : m.expectedValue != null ? `Esperado: ${m.expectedValue}` : '-'}
                      </td>
                      <td className="px-4 py-2">
                        {m.result ? (
                          <span className={`inline-flex px-2 py-0.5 text-xs rounded-full ${
                            m.result === 'dentro_limite' ? 'bg-green-100 text-green-800' :
                            outOfLimit ? 'bg-red-100 text-red-800 font-semibold' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {m.result === 'abaixo_limite' ? '🔻 Abaixo' : m.result === 'acima_limite' ? '🔺 Acima' : m.result === 'dentro_limite' ? '✓ OK' : m.result}
                          </span>
                        ) : '-'}
                      </td>
                      <td className="px-4 py-2 text-xs">{m.instrument || '-'}{m.instrumentNumber ? ` #${m.instrumentNumber}` : ''}</td>
                      <td className="px-4 py-2 text-xs">{formatDate(m.measuredAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardBody>
    </Card>
  );
}

function IrregularidadesTab({ inspection, isLocked, userRole, onUpdate, onError, onSuccess }: {
  inspection: Inspection;
  isLocked: boolean;
  userRole: string;
  onUpdate: () => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}) {
  const [items, setItems] = useState<Irregularity[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    code: '', title: '', description: '',
    classification: 'nao_conformidade', criticidade: 'media',
    recomendacao: '', prazo: '', responsavel: '',
  });

  useEffect(() => {
    if (inspection.irregularities) setItems(inspection.irregularities);
  }, [inspection]);

  const handleAdd = async () => {
    if (!form.title || !form.description) { onError('Título e descrição são obrigatórios'); return; }
    setSaving(true);
    try {
      const payload: any = { ...form };
      if (!payload.code) payload.code = `NC-${Date.now().toString().slice(-6)}`;
      await api.post(`/inspections/${inspection.id}/irregularities`, payload);
      onSuccess('Irregularidade registrada');
      setShowForm(false);
      setForm({ code: '', title: '', description: '', classification: 'nao_conformidade', criticidade: 'media', recomendacao: '', prazo: '', responsavel: '' });
      onUpdate();
    } catch (e: any) {
      onError(e.response?.data?.message || 'Erro ao registrar');
    } finally {
      setSaving(false);
    }
  };

  const canAdd = !isLocked && ['super_admin', 'admin', 'engineer', 'technician'].includes(userRole);

  return (
    <Card>
      <CardHeader title="Irregularidades" subtitle={`${items.length} registro(s)`} actions={canAdd ? <Button variant="secondary" onClick={() => setShowForm(!showForm)}>+ Nova Irregularidade</Button> : undefined} />
      <CardBody>
        {showForm && (
          <div className="mb-6 border rounded-lg p-4 bg-gray-50">
            <h4 className="font-medium mb-3">Nova Irregularidade</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input label="Código" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="Auto-gerado se vazio" />
              <Input label="Título *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <div className="md:col-span-2">
                <Textarea label="Descrição *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <Select label="Classificação" value={form.classification} onChange={(e) => setForm({ ...form, classification: e.target.value })}>
                <option value="observacao">Observação</option>
                <option value="recomendacao">Recomendação</option>
                <option value="nao_conformidade">Não Conformidade</option>
                <option value="condicao_insegura">Condição Insegura</option>
                <option value="risco_critico">Risco Crítico</option>
              </Select>
              <Select label="Criticidade" value={form.criticidade} onChange={(e) => setForm({ ...form, criticidade: e.target.value })}>
                <option value="baixa">Baixa</option>
                <option value="media">Média</option>
                <option value="alta">Alta</option>
                <option value="critica">Crítica</option>
              </Select>
              <Input label="Recomendação" value={form.recomendacao} onChange={(e) => setForm({ ...form, recomendacao: e.target.value })} />
              <Input label="Prazo" type="date" value={form.prazo} onChange={(e) => setForm({ ...form, prazo: e.target.value })} />
              <Input label="Responsável" value={form.responsavel} onChange={(e) => setForm({ ...form, responsavel: e.target.value })} />
            </div>
            <div className="flex gap-2 mt-3">
              <Button variant="primary" loading={saving} onClick={handleAdd}>Registrar</Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </div>
        )}

        {items.length === 0 ? (
          <p className="text-gray-500 text-sm">Nenhuma irregularidade registrada.</p>
        ) : (
          <div className="space-y-3">
            {items.map((irr) => (
              <div key={irr.id} className={`border rounded-lg p-4 ${irr.criticidade === 'critica' ? 'border-red-300 bg-red-50' : irr.criticidade === 'alta' ? 'border-orange-200 bg-orange-50' : ''}`}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="font-mono text-xs text-gray-500">{irr.code}</span>
                    <h4 className="font-semibold">{irr.title}</h4>
                  </div>
                  <div className="flex gap-2">
                    <span className={`inline-flex px-2 py-0.5 text-xs rounded-full ${CRITICIDADE_COLORS[irr.criticidade || ''] || 'bg-gray-100 text-gray-800'}`}>
                      {CRITICIDADE_LABELS[irr.criticidade || ''] || irr.criticidade}
                    </span>
                    <span className="inline-flex px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-800">
                      {irr.status}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 whitespace-pre-wrap">{irr.description}</p>
                <div className="mt-2 grid grid-cols-2 gap-1 text-xs text-gray-500">
                  {irr.classification && <div><span className="font-medium">Classificação:</span> {irr.classification}</div>}
                  {irr.recomendacao && <div className="col-span-2"><span className="font-medium">Recomendação:</span> {irr.recomendacao}</div>}
                  {irr.prazo && <div><span className="font-medium">Prazo:</span> {formatDate(irr.prazo)}</div>}
                  {irr.responsavel && <div><span className="font-medium">Responsável:</span> {irr.responsavel}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardBody>
    </Card>
  );
}

function RecomendacoesTab({ inspection, isLocked, onUpdate, onError, onSuccess }: {
  inspection: Inspection;
  isLocked: boolean;
  onUpdate: () => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}) {
  const [items, setItems] = useState<Recommendation[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', prioridade: 'normal',
    prazo: '', responsavel: '', observacoes: '',
  });

  useEffect(() => {
    if (inspection.recommendations) setItems(inspection.recommendations);
  }, [inspection]);

  const handleAdd = async () => {
    if (!form.title) { onError('Título é obrigatório'); return; }
    setSaving(true);
    try {
      await api.post(`/inspections/${inspection.id}/recommendations`, form);
      onSuccess('Recomendação registrada');
      setShowForm(false);
      setForm({ title: '', description: '', prioridade: 'normal', prazo: '', responsavel: '', observacoes: '' });
      onUpdate();
    } catch (e: any) {
      onError(e.response?.data?.message || 'Erro ao registrar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Recomendações" subtitle={`${items.length} registro(s)`} actions={!isLocked ? <Button variant="secondary" onClick={() => setShowForm(!showForm)}>+ Nova Recomendação</Button> : undefined} />
      <CardBody>
        {showForm && (
          <div className="mb-6 border rounded-lg p-4 bg-gray-50">
            <h4 className="font-medium mb-3">Nova Recomendação</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input label="Título *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <Select label="Prioridade" value={form.prioridade} onChange={(e) => setForm({ ...form, prioridade: e.target.value })}>
                <option value="baixa">Baixa</option>
                <option value="normal">Normal</option>
                <option value="alta">Alta</option>
                <option value="urgente">Urgente</option>
              </Select>
              <div className="md:col-span-2">
                <Textarea label="Descrição" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <Input label="Prazo" type="date" value={form.prazo} onChange={(e) => setForm({ ...form, prazo: e.target.value })} />
              <Input label="Responsável" value={form.responsavel} onChange={(e) => setForm({ ...form, responsavel: e.target.value })} />
              <div className="md:col-span-2">
                <Textarea label="Observações" value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <Button variant="primary" loading={saving} onClick={handleAdd}>Registrar</Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
            </div>
          </div>
        )}

        {items.length === 0 ? (
          <p className="text-gray-500 text-sm">Nenhuma recomendação registrada.</p>
        ) : (
          <div className="space-y-3">
            {items.map((rec) => (
              <div key={rec.id} className={`border rounded-lg p-4 ${rec.prioridade === 'urgente' ? 'border-red-300 bg-red-50' : rec.prioridade === 'alta' ? 'border-orange-200 bg-orange-50' : ''}`}>
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold">{rec.title}</h4>
                  <span className="inline-flex px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-800">{rec.prioridade}</span>
                </div>
                {rec.description && <p className="text-sm text-gray-600 whitespace-pre-wrap">{rec.description}</p>}
                <div className="mt-2 grid grid-cols-2 gap-1 text-xs text-gray-500">
                  {rec.prazo && <div><span className="font-medium">Prazo:</span> {formatDate(rec.prazo)}</div>}
                  {rec.responsavel && <div><span className="font-medium">Responsável:</span> {rec.responsavel}</div>}
                  {rec.observacoes && <div className="col-span-2"><span className="font-medium">Obs:</span> {rec.observacoes}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardBody>
    </Card>
  );
}

function ParecerTab({ inspection, isLocked, userRole, onUpdate, onError, onSuccess }: {
  inspection: Inspection;
  isLocked: boolean;
  userRole: string;
  onUpdate: () => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}) {
  const opinion = inspection.technicalOpinion;
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    summary: opinion?.summary || '',
    conclusion: opinion?.conclusion || '',
    finalStatus: opinion?.finalStatus || 'aprovado',
    recomendacaoGeral: opinion?.recomendacaoGeral || '',
    restricoes: opinion?.restricoes || '',
    prazoCorrecao: opinion?.prazoCorrecao ? opinion.prazoCorrecao.slice(0, 10) : '',
    requiresNewInspection: opinion?.requiresNewInspection || false,
    responsavel: opinion?.responsavel || '',
    registroProfissional: opinion?.registroProfissional || '',
  });

  const canEdit = !isLocked && ['super_admin', 'admin', 'engineer'].includes(userRole);

  useEffect(() => {
    if (opinion) {
      setForm({
        summary: opinion.summary || '',
        conclusion: opinion.conclusion || '',
        finalStatus: opinion.finalStatus || 'aprovado',
        recomendacaoGeral: opinion.recomendacaoGeral || '',
        restricoes: opinion.restricoes || '',
        prazoCorrecao: opinion.prazoCorrecao ? opinion.prazoCorrecao.slice(0, 10) : '',
        requiresNewInspection: opinion.requiresNewInspection,
        responsavel: opinion.responsavel || '',
        registroProfissional: opinion.registroProfissional || '',
      });
    }
  }, [opinion]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload: any = { ...form };
      if (!payload.prazoCorrecao) delete payload.prazoCorrecao;
      await api.post(`/inspections/${inspection.id}/technical-opinion`, payload);
      onSuccess('Parecer técnico salvo');
      setEditing(false);
      onUpdate();
    } catch (e: any) {
      onError(e.response?.data?.message || 'Erro ao salvar parecer');
    } finally {
      setSaving(false);
    }
  };

  if (!opinion && !canEdit) {
    return (
      <Card>
        <CardHeader title="Parecer Técnico" />
        <CardBody><p className="text-gray-500">Nenhum parecer técnico emitido.</p></CardBody>
      </Card>
    );
  }

  if (!editing && opinion) {
    return (
      <Card>
        <CardHeader title="Parecer Técnico" actions={canEdit ? <Button variant="secondary" onClick={() => setEditing(true)}>Editar</Button> : undefined} />
        <CardBody className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div><span className="font-medium">Status Final:</span> <span className="font-semibold">{opinion.finalStatus}</span></div>
            <div><span className="font-medium">Nova Inspeção:</span> {opinion.requiresNewInspection ? 'Sim' : 'Não'}</div>
            {opinion.responsavel && <div><span className="font-medium">Responsável:</span> {opinion.responsavel}</div>}
            {opinion.registroProfissional && <div><span className="font-medium">Registro:</span> {opinion.registroProfissional}</div>}
            {opinion.prazoCorrecao && <div className="col-span-2"><span className="font-medium">Prazo Correção:</span> {formatDate(opinion.prazoCorrecao)}</div>}
          </div>
          {opinion.summary && <div><span className="font-medium">Resumo:</span><p className="whitespace-pre-wrap mt-1 text-gray-600">{opinion.summary}</p></div>}
          {opinion.conclusion && <div><span className="font-medium">Conclusão:</span><p className="whitespace-pre-wrap mt-1 text-gray-600">{opinion.conclusion}</p></div>}
          {opinion.recomendacaoGeral && <div><span className="font-medium">Recomendação Geral:</span><p className="whitespace-pre-wrap mt-1 text-gray-600">{opinion.recomendacaoGeral}</p></div>}
          {opinion.restricoes && <div><span className="font-medium">Restrições:</span><p className="whitespace-pre-wrap mt-1 text-gray-600">{opinion.restricoes}</p></div>}
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader title={opinion ? 'Editar Parecer Técnico' : 'Novo Parecer Técnico'} actions={opinion ? <Button variant="outline" onClick={() => setEditing(false)}>Cancelar</Button> : undefined} />
      <CardBody className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Select label="Status Final *" value={form.finalStatus} onChange={(e) => setForm({ ...form, finalStatus: e.target.value })}>
            <option value="aprovado">Aprovado</option>
            <option value="aprovado_com_ressalvas">Aprovado com Ressalvas</option>
            <option value="reprovado">Reprovado</option>
            <option value="interditado">Interditado</option>
            <option value="aguardando_correcoes">Aguardando Correções</option>
            <option value="inconclusivo">Inconclusivo</option>
          </Select>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.requiresNewInspection} onChange={(e) => setForm({ ...form, requiresNewInspection: e.target.checked })} />
              Requer nova inspeção
            </label>
          </div>
          <Input label="Responsável" value={form.responsavel} onChange={(e) => setForm({ ...form, responsavel: e.target.value })} />
          <Input label="Registro Profissional" value={form.registroProfissional} onChange={(e) => setForm({ ...form, registroProfissional: e.target.value })} placeholder="Ex: CREA-XX 12345" />
          <Input label="Prazo Correção" type="date" value={form.prazoCorrecao} onChange={(e) => setForm({ ...form, prazoCorrecao: e.target.value })} />
        </div>
        <Textarea label="Resumo" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
        <Textarea label="Conclusão" value={form.conclusion} onChange={(e) => setForm({ ...form, conclusion: e.target.value })} />
        <Textarea label="Recomendação Geral" value={form.recomendacaoGeral} onChange={(e) => setForm({ ...form, recomendacaoGeral: e.target.value })} />
        <Textarea label="Restrições" value={form.restricoes} onChange={(e) => setForm({ ...form, restricoes: e.target.value })} />
        <div className="flex gap-2 justify-end">
          {opinion && <Button variant="outline" onClick={() => setEditing(false)}>Cancelar</Button>}
          <Button variant="primary" loading={saving} onClick={handleSave}>Salvar Parecer</Button>
        </div>
      </CardBody>
    </Card>
  );
}

function HistoricoTab({ history }: { history: StatusHistoryEntry[] }) {
  if (history.length === 0) {
    return (
      <Card>
        <CardHeader title="Histórico de Status" />
        <CardBody><p className="text-gray-500">Nenhum histórico registrado.</p></CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader title="Histórico de Status" subtitle={`${history.length} evento(s)`} />
      <CardBody>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
              <tr>
                <th className="px-4 py-2">De</th>
                <th className="px-4 py-2">Para</th>
                <th className="px-4 py-2">Motivo</th>
                <th className="px-4 py-2">Observações</th>
                <th className="px-4 py-2">Data</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {[...history].reverse().map((entry) => (
                <tr key={entry.id}>
                  <td className="px-4 py-2">
                    {entry.statusFrom ? (
                      <span className={`inline-flex px-2 py-0.5 text-xs rounded-full ${INSPECTION_STATUS_COLORS[entry.statusFrom] || 'bg-gray-100'}`}>
                        {INSPECTION_STATUS_LABELS[entry.statusFrom] || entry.statusFrom}
                      </span>
                    ) : '-'}
                  </td>
                  <td className="px-4 py-2">
                    <span className={`inline-flex px-2 py-0.5 text-xs rounded-full ${INSPECTION_STATUS_COLORS[entry.statusTo] || 'bg-gray-100'}`}>
                      {INSPECTION_STATUS_LABELS[entry.statusTo] || entry.statusTo}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-xs">{entry.reason || '-'}</td>
                  <td className="px-4 py-2 text-xs max-w-xs truncate">{entry.notes || '-'}</td>
                  <td className="px-4 py-2 text-xs">{formatDate(entry.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}

function FotosTab({ photos }: { photos: any[] }) {
  const photoUrl = (filename: string) =>
    `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3001'}/uploads/photos/${filename}`;

  return (
    <Card>
      <CardHeader title="Fotos da Inspeção" subtitle={`${photos.length} foto(s)`} />
      <CardBody>
        {photos.length === 0 ? (
          <p className="text-gray-500 text-sm">Nenhuma foto registrada.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {photos.map((p) => (
              <div key={p.id} className="border rounded p-2">
                <img
                  src={photoUrl(p.filename)}
                  alt={p.originalName}
                  className="aspect-square object-cover w-full"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                    (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                  }}
                />
                <div className="aspect-square bg-gray-100 hidden items-center justify-center text-3xl">🖼️</div>
                <p className="text-xs mt-1 truncate">{p.originalName}</p>
              </div>
            ))}
          </div>
        )}
      </CardBody>
    </Card>
  );
}
