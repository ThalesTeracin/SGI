import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/client';
import { Client } from '../../types';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { MainLayout } from '../../components/layout/MainLayout';
import { formatCPF, formatCNPJ, formatPhone, formatDate } from '../../utils/format';

export function ClientDetails() {
  const { id } = useParams();
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/clients/${id}`);
      setClient(res.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleRestore = async () => {
    try {
      await api.patch(`/clients/${id}/restore`);
      setSuccess('Cliente reativado');
      load();
    } catch (e: any) {
      setError(e.response?.data?.message || 'Erro');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Excluir cliente?')) return;
    try {
      await api.delete(`/clients/${id}`);
      navigate('/clients');
    } catch (e: any) {
      setError(e.response?.data?.message || 'Erro');
    }
  };

  if (loading) return <MainLayout><div className="p-12 text-center">Carregando...</div></MainLayout>;
  if (!client) return <MainLayout><Alert type="error" message="Cliente não encontrado" /></MainLayout>;

  const isPJ = client.type === 'pj';

  return (
    <MainLayout>
      <div className="space-y-4">
        {error && <Alert type="error" message={error} onClose={() => setError('')} />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold">{client.name}</h1>
            <p className="text-gray-500">{isPJ ? 'Pessoa Jurídica' : 'Pessoa Física'} · {isPJ ? formatCNPJ(client.cnpj) : formatCPF(client.cpf)}</p>
          </div>
          <div className="flex gap-2">
            <Link to="/clients"><Button variant="outline">Voltar</Button></Link>
            <Link to={`/clients/edit/${client.id}?type=${client.type}`}><Button variant="secondary">Editar</Button></Link>
            {client.status === 'ativo' ? (
              <Button variant="danger" onClick={handleDelete}>Excluir</Button>
            ) : (
              <Button variant="success" onClick={handleRestore}>Reativar</Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader title="Contato" />
            <CardBody className="space-y-2 text-sm">
              <div><span className="font-medium">E-mail:</span> {client.email || '-'}</div>
              <div><span className="font-medium">Telefone:</span> {formatPhone(client.telefone)}</div>
              <div><span className="font-medium">WhatsApp:</span> {formatPhone(client.whatsapp)}</div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Endereço" />
            <CardBody className="space-y-1 text-sm">
              <div>{client.endereco?.logradouro} {client.endereco?.numero}</div>
              {client.endereco?.complemento && <div>{client.endereco.complemento}</div>}
              <div>{client.endereco?.bairro}</div>
              <div>{client.endereco?.cidade} / {client.endereco?.uf}</div>
              <div>CEP: {client.endereco?.cep}</div>
            </CardBody>
          </Card>

          {client.observacoes && (
            <Card>
              <CardHeader title="Observações" />
              <CardBody className="text-sm whitespace-pre-wrap">{client.observacoes}</CardBody>
            </Card>
          )}

          <Card>
            <CardHeader title="Status" />
            <CardBody className="text-sm space-y-1">
              <div className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                client.status === 'ativo' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>{client.status}</div>
              <div className="text-xs text-gray-500 mt-2">Criado em {formatDate(client.createdAt)}</div>
            </CardBody>
          </Card>
        </div>

        <Card>
          <CardHeader title="Vínculos" subtitle={`${client._count?.units || 0} unidades · ${client._count?.equipments || 0} equipamentos`} />
          <CardBody>
            <Link to={`/units?clientId=${client.id}`}>
              <Button variant="outline">Ver Unidades</Button>
            </Link>
          </CardBody>
        </Card>
      </div>
    </MainLayout>
  );
}