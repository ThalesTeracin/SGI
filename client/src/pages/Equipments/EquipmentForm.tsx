import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api/client';
import { Client, EquipmentCategory, Unit } from '../../types';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { MainLayout } from '../../components/layout/MainLayout';

export function EquipmentForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();

  const [clients, setClients] = useState<Client[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [categories, setCategories] = useState<EquipmentCategory[]>([]);
  const [form, setForm] = useState<any>({
    clientId: '', unitId: '', categoryId: '',
    name: '', description: '', manufacturer: '', model: '',
    serialNumber: '', patrimonio: '',
    yearOfManufacture: undefined, installationDate: '',
    capacity: '', workingPressure: '', power: '',
    location: '', responsavel: '', situacao: 'operando',
    conservationState: 'bom', technicalNotes: '',
    nextInspection: '',
    status: 'ativo',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filteredUnits, setFilteredUnits] = useState<Unit[]>([]);

  useEffect(() => {
    api.get('/clients?limit=100').then((r) => setClients(r.data.data));
    api.get('/units?limit=100').then((r) => setUnits(r.data.data));
    api.get('/equipments/categories').then((r) => setCategories(r.data.data));
    if (isEdit) loadEquipment();
  }, [id]);

  useEffect(() => {
    setFilteredUnits(units.filter((u) => u.clientId === form.clientId));
  }, [form.clientId, units]);

  const loadEquipment = async () => {
    try {
      const res = await api.get(`/equipments/${id}`);
      const e = res.data.data;
      setForm({
        clientId: e.clientId, unitId: e.unitId || '', categoryId: e.categoryId || '',
        name: e.name, description: e.description || '', manufacturer: e.manufacturer || '',
        model: e.model || '', serialNumber: e.serialNumber || '', patrimonio: e.patrimonio || '',
        yearOfManufacture: e.yearOfManufacture, installationDate: e.installationDate ? e.installationDate.slice(0, 10) : '',
        capacity: e.capacity || '', workingPressure: e.workingPressure || '', power: e.power || '',
        location: e.location || '', responsavel: e.responsavel || '',
        situacao: e.situacao || 'operando', conservationState: e.conservationState || 'bom',
        technicalNotes: e.technicalNotes || '',
        nextInspection: e.nextInspection ? e.nextInspection.slice(0, 10) : '',
        status: e.status,
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro');
    }
  };

  const handleChange = (field: string, value: any) => {
    setForm({ ...form, [field]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      const payload: any = { ...form };
      // convert year to int if provided
      if (payload.yearOfManufacture) payload.yearOfManufacture = parseInt(payload.yearOfManufacture);
      Object.keys(payload).forEach((k) => {
        if (payload[k] === '' || payload[k] === undefined) delete payload[k];
      });
      if (isEdit) {
        await api.put(`/equipments/${id}`, payload);
        setSuccess('Equipamento atualizado');
      } else {
        await api.post('/equipments', payload);
        setSuccess('Equipamento criado');
      }
      setTimeout(() => navigate('/equipments'), 800);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Erro');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-4 max-w-5xl">
        <h1 className="text-2xl font-bold">{isEdit ? 'Editar' : 'Novo'} Equipamento</h1>

        {error && <Alert type="error" message={error} />}
        {success && <Alert type="success" message={success} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Card>
            <CardHeader title="Identificação" />
            <CardBody className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Select label="Cliente *" value={form.clientId} onChange={(e) => handleChange('clientId', e.target.value)} required>
                  <option value="">Selecione...</option>
                  {clients.map((c) => <option key={c.id} value={c.id}>{c.name.slice(0, 50)}</option>)}
                </Select>
                <Select label="Unidade" value={form.unitId} onChange={(e) => handleChange('unitId', e.target.value)}>
                  <option value="">Sem unidade</option>
                  {filteredUnits.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </Select>
                <Select label="Categoria" value={form.categoryId} onChange={(e) => handleChange('categoryId', e.target.value)}>
                  <option value="">Sem categoria</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
              </div>
              <Input label="Nome do Equipamento *" value={form.name} onChange={(e) => handleChange('name', e.target.value)} required />
              <Textarea label="Descrição" value={form.description} onChange={(e) => handleChange('description', e.target.value)} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Fabricante e Identificação Física" />
            <CardBody className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input label="Fabricante" value={form.manufacturer} onChange={(e) => handleChange('manufacturer', e.target.value)} />
              <Input label="Modelo" value={form.model} onChange={(e) => handleChange('model', e.target.value)} />
              <Input label="Nº Série" value={form.serialNumber} onChange={(e) => handleChange('serialNumber', e.target.value)} />
              <Input label="Nº Patrimônio" value={form.patrimonio} onChange={(e) => handleChange('patrimonio', e.target.value)} />
              <Input label="Ano Fabricação" type="number" min={1900} max={2100} value={form.yearOfManufacture || ''} onChange={(e) => handleChange('yearOfManufacture', e.target.value)} />
              <Input label="Data Instalação" type="date" value={form.installationDate} onChange={(e) => handleChange('installationDate', e.target.value)} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Dados Técnicos" />
            <CardBody className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input label="Capacidade" value={form.capacity} onChange={(e) => handleChange('capacity', e.target.value)} />
              <Input label="Pressão de Trabalho" value={form.workingPressure} onChange={(e) => handleChange('workingPressure', e.target.value)} />
              <Input label="Potência" value={form.power} onChange={(e) => handleChange('power', e.target.value)} />
              <Input label="Localização" value={form.location} onChange={(e) => handleChange('location', e.target.value)} />
              <Input label="Responsável" value={form.responsavel} onChange={(e) => handleChange('responsavel', e.target.value)} />
              <Select label="Situação" value={form.situacao} onChange={(e) => handleChange('situacao', e.target.value)}>
                <option value="operando">Operando</option>
                <option value="inativo">Inativo</option>
                <option value="manutencao">Em manutenção</option>
                <option value="standby">Stand-by</option>
              </Select>
              <Select label="Estado Conservação" value={form.conservationState} onChange={(e) => handleChange('conservationState', e.target.value)}>
                <option value="otimo">Ótimo</option>
                <option value="bom">Bom</option>
                <option value="regular">Regular</option>
                <option value="ruim">Ruim</option>
              </Select>
              <Input label="Próxima Inspeção" type="date" value={form.nextInspection} onChange={(e) => handleChange('nextInspection', e.target.value)} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Observações Técnicas" />
            <CardBody>
              <Textarea value={form.technicalNotes} onChange={(e) => handleChange('technicalNotes', e.target.value)} rows={4} />
            </CardBody>
          </Card>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => navigate('/equipments')}>Cancelar</Button>
            <Button type="submit" loading={loading}>{isEdit ? 'Atualizar' : 'Cadastrar'}</Button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}