import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { Client, Equipment, InspectionType, Unit } from '../../types';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { MainLayout } from '../../components/layout/MainLayout';

export function InspectionForm() {
  const navigate = useNavigate();
  const [types, setTypes] = useState<InspectionType[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [users, setUsers] = useState<any[]>([]);

  const [form, setForm] = useState({
    inspectionTypeId: '',
    clientId: '',
    unitId: '',
    equipmentId: '',
    inspectionDate: new Date().toISOString().slice(0, 10),
    startTime: '',
    endTime: '',
    technicianId: '',
    engineerId: '',
    clientResponsible: '',
    equipmentSituation: '',
    motivo: '',
    observacoesIniciais: '',
    periodicidade: 'Anual',
    nextInspectionDate: '',
  });

  const [filteredEquipment, setFilteredEquipment] = useState<Equipment[]>([]);
  const [filteredUnits, setFilteredUnits] = useState<Unit[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.get('/inspections/types').then((r) => setTypes(r.data.data));
    api.get('/clients?limit=100').then((r) => setClients(r.data.data));
    api.get('/units?limit=200').then((r) => setUnits(r.data.data));
    api.get('/equipments?limit=200').then((r) => setEquipments(r.data.data));
    api.get('/users?limit=100').then((r) => setUsers(r.data.data));
  }, []);

  useEffect(() => {
    setFilteredUnits(units.filter((u) => u.clientId === form.clientId));
    setFilteredEquipment(equipments.filter((e) => e.clientId === form.clientId));
  }, [form.clientId, units, equipments]);

  const handleChange = (field: string, value: string) => setForm({ ...form, [field]: value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      const payload: any = { ...form };
      Object.keys(payload).forEach((k) => {
        if (payload[k] === '') delete payload[k];
      });
      const res = await api.post('/inspections', payload);
      setSuccess('Inspeção criada');
      setTimeout(() => navigate(`/inspections/${res.data.data.id}`), 600);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Erro ao criar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-4 max-w-4xl">
        <h1 className="text-2xl font-bold">Nova Inspeção</h1>

        {error && <Alert type="error" message={error} />}
        {success && <Alert type="success" message={success} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Card>
            <CardHeader title="Identificação" />
            <CardBody className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select label="Tipo de Inspeção *" value={form.inspectionTypeId} onChange={(e) => handleChange('inspectionTypeId', e.target.value)} required>
                <option value="">Selecione...</option>
                {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </Select>
              <Input label="Data da Inspeção *" type="date" value={form.inspectionDate} onChange={(e) => handleChange('inspectionDate', e.target.value)} required />
              <Select label="Cliente *" value={form.clientId} onChange={(e) => handleChange('clientId', e.target.value)} required>
                <option value="">Selecione...</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.name.slice(0, 50)}</option>)}
              </Select>
              <Select label="Unidade" value={form.unitId} onChange={(e) => handleChange('unitId', e.target.value)}>
                <option value="">Sem unidade</option>
                {filteredUnits.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </Select>
              <Select label="Equipamento *" value={form.equipmentId} onChange={(e) => handleChange('equipmentId', e.target.value)} required>
                <option value="">Selecione...</option>
                {filteredEquipment.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </Select>
              <Input label="Próxima Inspeção" type="date" value={form.nextInspectionDate} onChange={(e) => handleChange('nextInspectionDate', e.target.value)} />
              <Input label="Horário Inicial" type="time" value={form.startTime} onChange={(e) => handleChange('startTime', e.target.value)} />
              <Input label="Horário Final" type="time" value={form.endTime} onChange={(e) => handleChange('endTime', e.target.value)} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Responsáveis" />
            <CardBody className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select label="Técnico Responsável *" value={form.technicianId} onChange={(e) => handleChange('technicianId', e.target.value)} required>
                <option value="">Selecione...</option>
                {users.filter((u) => ['technician', 'engineer', 'admin'].includes(u.role)).map((u) => (
                  <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                ))}
              </Select>
              <Select label="Engenheiro Responsável" value={form.engineerId} onChange={(e) => handleChange('engineerId', e.target.value)}>
                <option value="">Não atribuído</option>
                {users.filter((u) => u.role === 'engineer' || u.role === 'admin').map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </Select>
              <Input label="Responsável do Cliente" value={form.clientResponsible} onChange={(e) => handleChange('clientResponsible', e.target.value)} />
              <Input label="Situação do Equipamento" value={form.equipmentSituation} onChange={(e) => handleChange('equipmentSituation', e.target.value)} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Detalhes" />
            <CardBody className="space-y-4">
              <Input label="Motivo da Inspeção" value={form.motivo} onChange={(e) => handleChange('motivo', e.target.value)} />
              <Input label="Periodicidade" value={form.periodicidade} onChange={(e) => handleChange('periodicidade', e.target.value)} />
              <Textarea label="Observações Iniciais" value={form.observacoesIniciais} onChange={(e) => handleChange('observacoesIniciais', e.target.value)} />
            </CardBody>
          </Card>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => navigate('/inspections')}>Cancelar</Button>
            <Button type="submit" loading={loading}>Criar Inspeção</Button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}