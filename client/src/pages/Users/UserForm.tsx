import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/client';
import { USER_ROLE_LABELS } from '../../types';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { MainLayout } from '../../components/layout/MainLayout';

function getAllowedRoles(currentRole: string) {
  if (currentRole === 'super_admin') {
    return ['admin', 'engineer', 'technician', 'attendant', 'client'];
  }
  return ['engineer', 'technician', 'attendant', 'client'];
}

import { Client } from '../../types';

export function UserForm() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'technician', isActive: true, clientId: '' });
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.get('/clients?limit=200').then((r) => setClients(r.data.data));
    if (isEdit) loadUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadUser = async () => {
    try {
      const res = await api.get(`/users/${id}`);
      const u = res.data.data;
      setForm({
        name: u.name || '',
        email: u.email || '',
        password: '',
        role: u.role || 'technician',
        isActive: u.isActive,
        clientId: u.clientId || '',
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar usuário');
    }
  };

  const handleChange = (field: string, value: any) => {
    setForm({ ...form, [field]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const payload: any = { name: form.name, email: form.email, role: form.role, isActive: form.isActive };
      if (!isEdit && form.password) payload.password = form.password;
      if (form.role === 'client' && form.clientId) payload.clientId = form.clientId;

      if (isEdit) {
        await api.put(`/users/${id}`, payload);
        setSuccess('Usuário atualizado com sucesso');
      } else {
        await api.post('/users', payload);
        setSuccess('Usuário criado com sucesso');
      }
      setTimeout(() => navigate('/users'), 800);
    } catch (e: any) {
      setError(e.response?.data?.message || e.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  const allowedRoles = currentUser ? getAllowedRoles(currentUser.role) : [];

  return (
    <MainLayout>
      <div className="space-y-4 max-w-2xl">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? 'Editar' : 'Novo'} Usuário
        </h1>

        {error && <Alert type="error" message={error} />}
        {success && <Alert type="success" message={success} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Card>
            <CardHeader title="Dados do Usuário" />
            <CardBody className="space-y-4">
              <Input label="Nome completo *" name="name" value={form.name} onChange={(e) => handleChange('name', e.target.value)} required />
              <Input label="E-mail *" type="email" name="email" value={form.email} onChange={(e) => handleChange('email', e.target.value)} required />
              {!isEdit && (
                <Input label="Senha *" type="password" name="password" value={form.password} onChange={(e) => handleChange('password', e.target.value)} required minLength={8} help="Mínimo 8 caracteres" />
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select label="Perfil *" value={form.role} onChange={(e) => handleChange('role', e.target.value)}>
                  {allowedRoles.map((r) => (
                    <option key={r} value={r}>{USER_ROLE_LABELS[r]}</option>
                  ))}
                </Select>
                <div className="flex items-end pb-0.5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => handleChange('isActive', e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Usuário ativo</span>
                  </label>
                </div>
              </div>
              {form.role === 'client' && (
                <Select label="Cliente vinculado *" value={form.clientId} onChange={(e) => handleChange('clientId', e.target.value)} required>
                  <option value="">Selecione...</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>{c.razaoSocial || c.name}</option>
                  ))}
                </Select>
              )}
            </CardBody>
          </Card>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => navigate('/users')}>Cancelar</Button>
            <Button type="submit" loading={loading}>{isEdit ? 'Atualizar' : 'Cadastrar'}</Button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}
