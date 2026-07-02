import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import { Client } from '../../types';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { MainLayout } from '../../components/layout/MainLayout';
import { maskCEP, maskPhone } from '../../utils/format';

const EMPTY_ENDERECO = { cep: '', logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', uf: '' };

export function UnitForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const initialClientId = searchParams.get('clientId') || '';
  const isEdit = !!id;
  const navigate = useNavigate();

  const [clients, setClients] = useState<Client[]>([]);
  const [form, setForm] = useState<any>({
    clientId: initialClientId,
    name: '', codigo: '', responsavel: '', telefone: '', email: '',
    endereco: { ...EMPTY_ENDERECO }, observacoes: '', status: 'ativo',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.get('/clients?limit=100').then((r) => setClients(r.data.data));
    if (isEdit) loadUnit();
  }, [id]);

  const loadUnit = async () => {
    try {
      const res = await api.get(`/units/${id}`);
      const u = res.data.data;
      setForm({
        clientId: u.clientId, name: u.name, codigo: u.codigo || '',
        responsavel: u.responsavel || '', telefone: u.telefone || '',
        email: u.email || '', endereco: { ...EMPTY_ENDERECO, ...(u.endereco || {}) },
        observacoes: u.observacoes || '', status: u.status,
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro');
    }
  };

  const handleChange = (field: string, value: string) => {
    let v = value;
    if (field === 'telefone') v = maskPhone(value);
    setForm({ ...form, [field]: v });
  };

  const handleEnderecoChange = (field: string, value: string) => {
    let v = value;
    if (field === 'cep') v = maskCEP(value);
    setForm({ ...form, endereco: { ...form.endereco, [field]: v } });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      const payload = { ...form };
      Object.keys(payload.endereco || {}).forEach((k) => {
        if (payload.endereco[k] === '') delete payload.endereco[k];
      });
      Object.keys(payload).forEach((k) => { if (payload[k] === '') delete payload[k]; });
      if (isEdit) {
        await api.put(`/units/${id}`, payload);
        setSuccess('Unidade atualizada');
      } else {
        await api.post('/units', payload);
        setSuccess('Unidade criada');
      }
      setTimeout(() => navigate('/units'), 800);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Erro');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-4 max-w-4xl">
        <h1 className="text-2xl font-bold">{isEdit ? 'Editar' : 'Nova'} Unidade</h1>

        {error && <Alert type="error" message={error} />}
        {success && <Alert type="success" message={success} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Card>
            <CardHeader title="Identificação" />
            <CardBody className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Select label="Cliente *" value={form.clientId} onChange={(e) => handleChange('clientId', e.target.value)} required>
                <option value="">Selecione...</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name.slice(0, 60)}</option>
                ))}
              </Select>
              <Input label="Nome da Unidade *" value={form.name} onChange={(e) => handleChange('name', e.target.value)} required />
              <Input label="Código Interno" value={form.codigo} onChange={(e) => handleChange('codigo', e.target.value)} placeholder="U001" />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Responsável e Contato" />
            <CardBody className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input label="Responsável Local" value={form.responsavel} onChange={(e) => handleChange('responsavel', e.target.value)} />
              <Input label="Telefone" value={form.telefone} onChange={(e) => handleChange('telefone', e.target.value)} placeholder="(11) 99999-9999" />
              <Input label="E-mail" type="email" value={form.email} onChange={(e) => handleChange('email', e.target.value)} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Endereço" />
            <CardBody className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Input label="CEP" value={form.endereco.cep} onChange={(e) => handleEnderecoChange('cep', e.target.value)} placeholder="00000-000" />
              <Input label="Logradouro" className="md:col-span-2" value={form.endereco.logradouro} onChange={(e) => handleEnderecoChange('logradouro', e.target.value)} />
              <Input label="Número" value={form.endereco.numero} onChange={(e) => handleEnderecoChange('numero', e.target.value)} />
              <Input label="Bairro" value={form.endereco.bairro} onChange={(e) => handleEnderecoChange('bairro', e.target.value)} />
              <Input label="Cidade" value={form.endereco.cidade} onChange={(e) => handleEnderecoChange('cidade', e.target.value)} />
              <Input label="UF" maxLength={2} value={form.endereco.uf} onChange={(e) => handleEnderecoChange('uf', e.target.value)} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Observações" />
            <CardBody>
              <Textarea value={form.observacoes} onChange={(e) => handleChange('observacoes', e.target.value)} />
            </CardBody>
          </Card>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => navigate('/units')}>Cancelar</Button>
            <Button type="submit" loading={loading}>{isEdit ? 'Atualizar' : 'Cadastrar'}</Button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}