import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Input, Textarea } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { MainLayout } from '../../components/layout/MainLayout';
import { maskCPF, maskCNPJ, maskPhone, maskCEP, validateCPF, validateCNPJ } from '../../utils/format';

const EMPTY_ENDERECO = { cep: '', logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', uf: '' };

export function ClientForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const type = (searchParams.get('type') || 'pf') as 'pf' | 'pj';
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState<any>(
    type === 'pj'
      ? {
          razaoSocial: '', nomeFantasia: '', cnpj: '', ie: '', responsavel: '',
          email: '', telefone: '', whatsapp: '',
          endereco: { ...EMPTY_ENDERECO }, observacoes: '', status: 'ativo',
        }
      : {
          name: '', cpf: '', rg: '', email: '', telefone: '', whatsapp: '', birthDate: '',
          endereco: { ...EMPTY_ENDERECO }, observacoes: '', status: 'ativo',
        }
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (isEdit) loadClient();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadClient = async () => {
    try {
      const res = await api.get(`/clients/${id}`);
      const c = res.data.data;
      setForm({
        name: c.name || '', cpf: c.cpf || '', rg: c.rg || '',
        birthDate: c.birthDate ? c.birthDate.slice(0, 10) : '',
        email: c.email || '', telefone: c.telefone || '', whatsapp: c.whatsapp || '',
        endereco: { ...EMPTY_ENDERECO, ...(c.endereco || {}) },
        observacoes: c.observacoes || '', status: c.status,
        razaoSocial: c.razaoSocial || '', nomeFantasia: c.nomeFantasia || '',
        cnpj: c.cnpj || '', ie: c.ie || '', responsavel: c.responsavel || '',
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar cliente');
    }
  };

  const handleChange = (field: string, value: string) => {
    let v = value;
    if (field === 'cpf') v = maskCPF(value);
    else if (field === 'cnpj') v = maskCNPJ(value);
    else if (field === 'telefone' || field === 'whatsapp') v = maskPhone(value);
    setForm({ ...form, [field]: v });
  };

  const handleEnderecoChange = (field: string, value: string) => {
    let v = value;
    if (field === 'cep') v = maskCEP(value);
    setForm({ ...form, endereco: { ...form.endereco, [field]: v } });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const payload: any = { ...form, endereco: form.endereco };
      Object.keys(payload).forEach((k) => {
        if (payload[k] === '') delete payload[k];
      });
      Object.keys(payload.endereco || {}).forEach((k) => {
        if (payload.endereco[k] === '') delete payload.endereco[k];
      });

      if (type === 'pf') {
        if (payload.cpf && !validateCPF(payload.cpf)) throw new Error('CPF inválido');
      } else {
        if (payload.cnpj && !validateCNPJ(payload.cnpj)) throw new Error('CNPJ inválido');
      }

      if (isEdit) {
        await api.put(`/clients/${id}/${type}`, payload);
        setSuccess('Cliente atualizado com sucesso');
      } else {
        const endpoint = type === 'pf' ? '/clients/pf' : '/clients/pj';
        await api.post(endpoint, payload);
        setSuccess('Cliente criado com sucesso');
      }
      setTimeout(() => navigate('/clients'), 800);
    } catch (e: any) {
      setError(e.response?.data?.message || e.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-4 max-w-4xl">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? 'Editar' : 'Novo'} Cliente {type === 'pf' ? '(Pessoa Física)' : '(Pessoa Jurídica)'}
        </h1>

        {error && <Alert type="error" message={error} />}
        {success && <Alert type="success" message={success} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Card>
            <CardHeader title="Dados Principais" />
            <CardBody className="space-y-4">
              {type === 'pf' ? (
                <>
                  <Input label="Nome completo *" name="name" value={form.name} onChange={(e) => handleChange('name', e.target.value)} required />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input label="CPF *" name="cpf" value={form.cpf} onChange={(e) => handleChange('cpf', e.target.value)} placeholder="000.000.000-00" required maxLength={14} />
                    <Input label="RG" name="rg" value={form.rg} onChange={(e) => handleChange('rg', e.target.value)} />
                    <Input label="Data Nascimento" type="date" name="birthDate" value={form.birthDate} onChange={(e) => handleChange('birthDate', e.target.value)} />
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Razão Social *" name="razaoSocial" value={form.razaoSocial} onChange={(e) => handleChange('razaoSocial', e.target.value)} required />
                    <Input label="Nome Fantasia" name="nomeFantasia" value={form.nomeFantasia} onChange={(e) => handleChange('nomeFantasia', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input label="CNPJ *" name="cnpj" value={form.cnpj} onChange={(e) => handleChange('cnpj', e.target.value)} placeholder="00.000.000/0000-00" required maxLength={18} />
                    <Input label="Inscrição Estadual" name="ie" value={form.ie} onChange={(e) => handleChange('ie', e.target.value)} />
                    <Input label="Responsável" name="responsavel" value={form.responsavel} onChange={(e) => handleChange('responsavel', e.target.value)} />
                  </div>
                </>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Contato" />
            <CardBody className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input label="E-mail" type="email" name="email" value={form.email} onChange={(e) => handleChange('email', e.target.value)} />
              <Input label="Telefone" name="telefone" value={form.telefone} onChange={(e) => handleChange('telefone', e.target.value)} placeholder="(11) 99999-9999" />
              <Input label="WhatsApp" name="whatsapp" value={form.whatsapp} onChange={(e) => handleChange('whatsapp', e.target.value)} placeholder="(11) 99999-9999" />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Endereço" />
            <CardBody className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Input label="CEP" name="cep" value={form.endereco.cep} onChange={(e) => handleEnderecoChange('cep', e.target.value)} placeholder="00000-000" />
              <Input label="Logradouro" className="md:col-span-2" name="logradouro" value={form.endereco.logradouro} onChange={(e) => handleEnderecoChange('logradouro', e.target.value)} />
              <Input label="Número" name="numero" value={form.endereco.numero} onChange={(e) => handleEnderecoChange('numero', e.target.value)} />
              <Input label="Complemento" name="complemento" value={form.endereco.complemento} onChange={(e) => handleEnderecoChange('complemento', e.target.value)} />
              <Input label="Bairro" name="bairro" value={form.endereco.bairro} onChange={(e) => handleEnderecoChange('bairro', e.target.value)} />
              <Input label="Cidade" name="cidade" value={form.endereco.cidade} onChange={(e) => handleEnderecoChange('cidade', e.target.value)} />
              <Input label="UF" name="uf" value={form.endereco.uf} onChange={(e) => handleEnderecoChange('uf', e.target.value)} maxLength={2} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Observações" />
            <CardBody>
              <Textarea name="observacoes" value={form.observacoes} onChange={(e) => handleChange('observacoes', e.target.value)} />
            </CardBody>
          </Card>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => navigate('/clients')}>Cancelar</Button>
            <Button type="submit" loading={loading}>{isEdit ? 'Atualizar' : 'Cadastrar'}</Button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}