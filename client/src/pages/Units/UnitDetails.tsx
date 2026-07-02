import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/client';
import { Unit } from '../../types';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { MainLayout } from '../../components/layout/MainLayout';
import { formatPhone } from '../../utils/format';

export function UnitDetails() {
  const { id } = useParams();
  const [unit, setUnit] = useState<Unit | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/units/${id}`);
      setUnit(res.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleDelete = async () => {
    if (!confirm('Excluir unidade?')) return;
    try { await api.delete(`/units/${id}`); navigate('/units'); }
    catch (e: any) { setError(e.response?.data?.message || 'Erro'); }
  };

  if (loading) return <MainLayout><div className="p-12 text-center">Carregando...</div></MainLayout>;
  if (!unit) return <MainLayout><Alert type="error" message="Unidade não encontrada" /></MainLayout>;

  return (
    <MainLayout>
      <div className="space-y-4">
        {error && <Alert type="error" message={error} />}

        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold">{unit.name}</h1>
            <p className="text-gray-500">Código: {unit.codigo || '-'} · Cliente: {unit.client?.razaoSocial || unit.client?.name}</p>
          </div>
          <div className="flex gap-2">
            <Link to="/units"><Button variant="outline">Voltar</Button></Link>
            <Link to={`/units/edit/${unit.id}`}><Button variant="secondary">Editar</Button></Link>
            {unit.status === 'ativo' && <Button variant="danger" onClick={handleDelete}>Excluir</Button>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader title="Contato" />
            <CardBody className="space-y-2 text-sm">
              <div><span className="font-medium">Responsável:</span> {unit.responsavel || '-'}</div>
              <div><span className="font-medium">Telefone:</span> {formatPhone(unit.telefone)}</div>
              <div><span className="font-medium">E-mail:</span> {unit.email || '-'}</div>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Endereço" />
            <CardBody className="text-sm">
              <div>{unit.endereco?.logradouro} {unit.endereco?.numero}</div>
              <div>{unit.endereco?.bairro}</div>
              <div>{unit.endereco?.cidade} / {unit.endereco?.uf}</div>
              <div>CEP: {unit.endereco?.cep}</div>
            </CardBody>
          </Card>
        </div>

        <Card>
          <CardHeader title="Equipamentos" subtitle={`${unit._count?.equipments || 0} equipamentos nesta unidade`} />
          <CardBody>
            <Link to={`/equipments?unitId=${unit.id}`}>
              <Button variant="outline">Ver equipamentos</Button>
            </Link>
          </CardBody>
        </Card>
      </div>
    </MainLayout>
  );
}