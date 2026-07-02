import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import QRCode from 'qrcode';
import api from '../../api/client';
import { Equipment } from '../../types';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { MainLayout } from '../../components/layout/MainLayout';
import { formatDate, fileSize } from '../../utils/format';

export function EquipmentDetails() {
  const { id } = useParams();
  const [eq, setEq] = useState<Equipment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrLoading, setQrLoading] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);
  const docRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/equipments/${id}`);
      setEq(res.data.data);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Erro');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    if (!eq?.qrCode) {
      setQrDataUrl(null);
      return;
    }
    setQrLoading(true);
    QRCode.toDataURL(eq.qrCode)
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(null))
      .finally(() => setQrLoading(false));
  }, [eq?.qrCode]);

  const photoUrl = (filename: string) =>
    `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3001'}/uploads/photos/${filename}`;

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('photo', file);
    try {
      await api.post(`/equipments/${id}/photos`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setSuccess('Foto enviada');
      load();
    } catch (e: any) {
      setError(e.response?.data?.message || 'Erro ao enviar');
    } finally {
      if (photoRef.current) photoRef.current.value = '';
    }
  };

  const handleUploadDoc = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('document', file);
    try {
      await api.post(`/equipments/${id}/documents`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setSuccess('Documento enviado');
      load();
    } catch (e: any) {
      setError(e.response?.data?.message || 'Erro ao enviar');
    } finally {
      if (docRef.current) docRef.current.value = '';
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    if (!confirm('Remover foto?')) return;
    try { await api.delete(`/equipments/${id}/photos/${photoId}`); load(); }
    catch (e: any) { setError(e.response?.data?.message || 'Erro'); }
  };

  const handleDeleteDoc = async (docId: string) => {
    if (!confirm('Remover documento?')) return;
    try { await api.delete(`/equipments/${id}/documents/${docId}`); load(); }
    catch (e: any) { setError(e.response?.data?.message || 'Erro'); }
  };

  const handleDelete = async () => {
    if (!confirm('Excluir equipamento?')) return;
    try { await api.delete(`/equipments/${id}`); navigate('/equipments'); }
    catch (e: any) { setError(e.response?.data?.message || 'Erro'); }
  };

  if (loading) return <MainLayout><div className="p-12 text-center">Carregando...</div></MainLayout>;
  if (!eq) return <MainLayout><Alert type="error" message="Não encontrado" /></MainLayout>;

  return (
    <MainLayout>
      <div className="space-y-4">
        {error && <Alert type="error" message={error} />}
        {success && <Alert type="success" message={success} />}

        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold">{eq.name}</h1>
            <p className="text-gray-500">{eq.manufacturer} · {eq.model} · SN {eq.serialNumber}</p>
          </div>
          <div className="flex gap-2">
            <Link to="/equipments"><Button variant="outline">Voltar</Button></Link>
            <Link to={`/equipments/edit/${eq.id}`}><Button variant="secondary">Editar</Button></Link>
            {eq.status === 'ativo' && <Button variant="danger" onClick={handleDelete}>Excluir</Button>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="md:col-span-2">
            <CardHeader title="Dados Técnicos" />
            <CardBody className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="font-medium">Categoria:</span> {eq.category?.name || '-'}</div>
              <div><span className="font-medium">Cliente:</span> {eq.client?.razaoSocial || eq.client?.name}</div>
              <div><span className="font-medium">Unidade:</span> {eq.unit?.name || '-'}</div>
              <div><span className="font-medium">Patrimônio:</span> {eq.patrimonio || '-'}</div>
              <div><span className="font-medium">Ano:</span> {eq.yearOfManufacture || '-'}</div>
              <div><span className="font-medium">Instalação:</span> {formatDate(eq.installationDate)}</div>
              <div><span className="font-medium">Capacidade:</span> {eq.capacity || '-'}</div>
              <div><span className="font-medium">Pressão:</span> {eq.workingPressure || '-'}</div>
              <div><span className="font-medium">Potência:</span> {eq.power || '-'}</div>
              <div><span className="font-medium">Localização:</span> {eq.location || '-'}</div>
              <div><span className="font-medium">Responsável:</span> {eq.responsavel || '-'}</div>
              <div><span className="font-medium">Situação:</span> {eq.situacao || '-'}</div>
              <div><span className="font-medium">Conservação:</span> {eq.conservationState || '-'}</div>
              <div className="col-span-2"><span className="font-medium">Localização física:</span> {eq.location || '-'}</div>
              <div><span className="font-medium">Próx. Inspeção:</span> {formatDate(eq.nextInspection)}</div>
              <div><span className="font-medium">Status:</span> <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                eq.status === 'ativo' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>{eq.status}</span></div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="QR Code" subtitle="Identificador único" />
            <CardBody className="text-center">
              <div className="bg-white p-4 border rounded-lg inline-block mb-3">
                {qrLoading ? (
                  <div className="w-32 h-32 mx-auto bg-gray-100 flex items-center justify-center text-xs text-gray-400">Gerando...</div>
                ) : qrDataUrl && eq.qrCode ? (
                  <img src={qrDataUrl} alt={`QR Code ${eq.qrCode}`} className="w-32 h-32 mx-auto" />
                ) : (
                  <div className="w-32 h-32 mx-auto bg-gray-100 flex items-center justify-center text-3xl">📱</div>
                )}
              </div>
              <p className="font-mono text-sm break-all">{eq.qrCode}</p>
              <Link to={`/qr/${eq.qrCode}`} target="_blank" className="text-xs text-blue-600 hover:underline mt-2 block">
                Ver página pública
              </Link>
            </CardBody>
          </Card>
        </div>

        {eq.technicalNotes && (
          <Card>
            <CardHeader title="Observações Técnicas" />
            <CardBody className="whitespace-pre-wrap">{eq.technicalNotes}</CardBody>
          </Card>
        )}

        <Card>
          <CardHeader title="Fotografias" subtitle={`${eq.photos?.length || 0} foto(s)`} />
          <CardBody>
            <Button variant="secondary" onClick={() => photoRef.current?.click()}>+ Adicionar Foto</Button>
            <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={handleUploadPhoto} />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
              {eq.photos?.map((p) => (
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
                  <p className="text-xs text-gray-500">{fileSize(p.size)}</p>
                  <button onClick={() => handleDeletePhoto(p.id)} className="text-xs text-red-600 mt-1">Remover</button>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Documentos" subtitle={`${eq.documents?.length || 0} documento(s)`} />
          <CardBody>
            <Button variant="secondary" onClick={() => docRef.current?.click()}>+ Adicionar Documento</Button>
            <input ref={docRef} type="file" accept=".pdf,.doc,.docx,.xls,.xlsx" className="hidden" onChange={handleUploadDoc} />
            <div className="mt-4 space-y-2">
              {eq.documents?.map((d) => (
                <div key={d.id} className="flex items-center justify-between p-3 border rounded">
                  <div>
                    <p className="text-sm font-medium">{d.originalName}</p>
                    <p className="text-xs text-gray-500">{fileSize(d.size)} · {d.tipo || 'outros'}</p>
                  </div>
                  <button onClick={() => handleDeleteDoc(d.id)} className="text-sm text-red-600">Remover</button>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>
    </MainLayout>
  );
}