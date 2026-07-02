export interface Endereco {
  cep?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  uf?: string;
}

export interface Client {
  id: string;
  tenantId: string;
  type: 'pf' | 'pj';
  name: string;
  cpf?: string | null;
  cnpj?: string | null;
  rg?: string | null;
  ie?: string | null;
  razaoSocial?: string | null;
  nomeFantasia?: string | null;
  birthDate?: string | null;
  responsavel?: string | null;
  email?: string | null;
  telefone?: string | null;
  whatsapp?: string | null;
  endereco?: Endereco | null;
  observacoes?: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    units: number;
    equipments: number;
  };
}

export interface Unit {
  id: string;
  tenantId: string;
  clientId: string;
  name: string;
  codigo?: string | null;
  endereco?: Endereco | null;
  responsavel?: string | null;
  telefone?: string | null;
  email?: string | null;
  observacoes?: string | null;
  status: string;
  createdAt: string;
  client?: {
    id: string;
    name: string;
    razaoSocial?: string | null;
  };
  _count?: {
    equipments: number;
  };
}

export interface EquipmentCategory {
  id: string;
  name: string;
}

export interface EquipmentPhoto {
  id: string;
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  legenda?: string | null;
  ordem: number;
  createdAt: string;
}

export interface EquipmentDocument {
  id: string;
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  tipo?: string | null;
  createdAt: string;
}

export interface Equipment {
  id: string;
  tenantId: string;
  clientId: string;
  unitId?: string | null;
  categoryId?: string | null;
  name: string;
  description?: string | null;
  manufacturer?: string | null;
  model?: string | null;
  serialNumber?: string | null;
  patrimonio?: string | null;
  yearOfManufacture?: number | null;
  installationDate?: string | null;
  capacity?: string | null;
  workingPressure?: string | null;
  power?: string | null;
  location?: string | null;
  responsavel?: string | null;
  situacao?: string | null;
  conservationState?: string | null;
  technicalNotes?: string | null;
  nextInspection?: string | null;
  qrCode?: string | null;
  status: string;
  createdAt: string;
  client?: { id: string; name: string; razaoSocial?: string | null };
  unit?: { id: string; name: string } | null;
  category?: { id: string; name: string } | null;
  photos?: EquipmentPhoto[];
  documents?: EquipmentDocument[];
  _count?: { photos: number; documents: number };
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface CreateClientPF {
  name: string;
  cpf: string;
  rg?: string;
  birthDate?: string;
  email?: string;
  telefone?: string;
  whatsapp?: string;
  endereco?: Endereco;
  observacoes?: string;
}

export interface CreateClientPJ {
  razaoSocial: string;
  nomeFantasia?: string;
  cnpj: string;
  ie?: string;
  responsavel?: string;
  email?: string;
  telefone?: string;
  whatsapp?: string;
  endereco?: Endereco;
  observacoes?: string;
}

export interface InspectionType {
  id: string;
  name: string;
  description?: string | null;
  periodicidade?: string | null;
  hasChecklist: boolean;
  hasMeasurements: boolean;
}

export interface InspectionUser {
  id: string;
  name: string;
  email?: string;
}

export interface Inspection {
  id: string;
  inspectionNumber: string;
  inspectionTypeId: string;
  clientId: string;
  unitId?: string | null;
  equipmentId: string;
  inspectionDate: string;
  startTime?: string | null;
  endTime?: string | null;
  technicianId: string;
  engineerId?: string | null;
  clientResponsible?: string | null;
  equipmentSituation?: string | null;
  motivo?: string | null;
  observacoesIniciais?: string | null;
  periodicidade?: string | null;
  nextInspectionDate?: string | null;
  checklistTemplateId?: string | null;
  checklistVersion?: number;
  status: string;
  cancellationReason?: string | null;
  progress: number;
  createdAt: string;
  updatedAt: string;
  inspectionType?: { id: string; name: string };
  client?: { id: string; name: string; razaoSocial?: string | null };
  unit?: { id: string; name: string } | null;
  equipment?: { id: string; name: string; qrCode?: string | null } | null;
  technician?: InspectionUser;
  engineer?: InspectionUser | null;
  answers?: InspectionAnswer[];
  measurements?: Measurement[];
  irregularities?: Irregularity[];
  recommendations?: Recommendation[];
  photos?: any[];
  attachments?: any[];
  technicalOpinion?: TechnicalOpinion;
  statusHistory?: StatusHistoryEntry[];
  reviews?: any[];
  _count?: {
    answers: number;
    measurements: number;
    irregularities: number;
    recommendations: number;
    photos: number;
  };
}

export interface InspectionAnswer {
  id: string;
  inspectionId: string;
  questionKey: string;
  questionText: string;
  questionType: string;
  sectionKey: string;
  sectionTitle: string;
  answerValue?: string | null;
  answerNumeric?: number | null;
  answerDate?: string | null;
  observation?: string | null;
  notApplicable: boolean;
  generatesNC: boolean;
  isMandatory: boolean;
  answeredBy?: string | null;
  answeredAt?: string | null;
}

export interface Measurement {
  id: string;
  inspectionId: string;
  name: string;
  category?: string | null;
  value?: number | null;
  unit?: string | null;
  expectedValue?: number | null;
  minValue?: number | null;
  maxValue?: number | null;
  instrument?: string | null;
  instrumentNumber?: string | null;
  calibrationDate?: string | null;
  calibrationValid?: string | null;
  result?: string | null;
  observation?: string | null;
  answeredBy?: string | null;
  measuredAt: string;
}

export interface Irregularity {
  id: string;
  code: string;
  title: string;
  description: string;
  origin?: string | null;
  sourceKey?: string | null;
  classification?: string | null;
  criticidade?: string | null;
  recomendacao?: string | null;
  prazo?: string | null;
  responsavel?: string | null;
  status: string;
  createdAt: string;
  resolvedAt?: string | null;
}

export interface Recommendation {
  id: string;
  title: string;
  description?: string | null;
  prioridade?: string | null;
  prazo?: string | null;
  responsavel?: string | null;
  status: string;
  irregularityId?: string | null;
  observacoes?: string | null;
}

export interface TechnicalOpinion {
  id: string;
  summary?: string | null;
  conclusion?: string | null;
  finalStatus?: string | null;
  recomendacaoGeral?: string | null;
  restricoes?: string | null;
  prazoCorrecao?: string | null;
  requiresNewInspection: boolean;
  responsavel?: string | null;
  registroProfissional?: string | null;
  parecerDate?: string | null;
}

export interface StatusHistoryEntry {
  id: string;
  statusFrom: string | null;
  statusTo: string;
  reason?: string | null;
  notes?: string | null;
  changedBy?: string | null;
  createdAt: string;
}

export interface ChecklistTemplate {
  id: string;
  name: string;
  description?: string | null;
  currentVersion?: number;
  isActive?: boolean;
  inspectionType?: InspectionType;
}

export const INSPECTION_STATUS_LABELS: Record<string, string> = {
  rascunho: "Rascunho",
  em_andamento: "Em andamento",
  aguardando_revisao: "Aguardando revisão",
  em_revisao: "Em revisão",
  aprovado: "Aprovado",
  reprovado: "Reprovado",
  finalizado: "Finalizado",
  cancelado: "Cancelado",
};

export const INSPECTION_STATUS_COLORS: Record<string, string> = {
  rascunho: "bg-gray-100 text-gray-800",
  em_andamento: "bg-blue-100 text-blue-800",
  aguardando_revisao: "bg-yellow-100 text-yellow-800",
  em_revisao: "bg-purple-100 text-purple-800",
  aprovado: "bg-green-100 text-green-800",
  reprovado: "bg-red-100 text-red-800",
  finalizado: "bg-emerald-100 text-emerald-900",
  cancelado: "bg-slate-100 text-slate-700",
};

export const CRITICIDADE_LABELS: Record<string, string> = {
  baixa: "Baixa",
  media: "Média",
  alta: "Alta",
  critica: "Crítica",
};

export const CRITICIDADE_COLORS: Record<string, string> = {
  baixa: "bg-blue-100 text-blue-800",
  media: "bg-yellow-100 text-yellow-800",
  alta: "bg-orange-100 text-orange-800",
  critica: "bg-red-100 text-red-800",
};

export interface User {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export const USER_ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  engineer: "Engenheiro",
  technician: "Técnico",
  attendant: "Atendente",
  client: "Cliente",
};

export const USER_ROLE_COLORS: Record<string, string> = {
  super_admin: "bg-red-100 text-red-800",
  admin: "bg-purple-100 text-purple-800",
  engineer: "bg-blue-100 text-blue-800",
  technician: "bg-green-100 text-green-800",
  attendant: "bg-gray-100 text-gray-800",
  client: "bg-orange-100 text-orange-800",
};