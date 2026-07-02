export function formatCPF(v: string | null | undefined): string {
  if (!v) return '';
  const c = v.replace(/[^\d]/g, '');
  if (c.length !== 11) return v;
  return c.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

export function formatCNPJ(v: string | null | undefined): string {
  if (!v) return '';
  const c = v.replace(/[^\d]/g, '');
  if (c.length !== 14) return v;
  return c.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
}

export function formatPhone(v: string | null | undefined): string {
  if (!v) return '';
  const c = v.replace(/[^\d]/g, '');
  if (c.length === 11) return c.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  if (c.length === 10) return c.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  return v;
}

export function formatDate(v: string | null | undefined): string {
  if (!v) return '';
  const d = new Date(v);
  if (isNaN(d.getTime())) return v;
  return d.toLocaleDateString('pt-BR');
}

export function formatDateTime(v: string | null | undefined): string {
  if (!v) return '';
  const d = new Date(v);
  if (isNaN(d.getTime())) return v;
  return d.toLocaleString('pt-BR');
}

export function maskCPF(v: string): string {
  const c = v.replace(/[^\d]/g, '').slice(0, 11);
  return c
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function maskCNPJ(v: string): string {
  const c = v.replace(/[^\d]/g, '').slice(0, 14);
  return c
    .replace(/(\d{2})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
}

export function maskPhone(v: string): string {
  const c = v.replace(/[^\d]/g, '').slice(0, 11);
  if (c.length <= 10) {
    return c
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  }
  return c
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2');
}

export function maskCEP(v: string): string {
  const c = v.replace(/[^\d]/g, '').slice(0, 8);
  return c.replace(/(\d{5})(\d)/, '$1-$2');
}

export function validateCPF(cpf: string): boolean {
  const c = cpf.replace(/[^\d]/g, '');
  if (c.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(c)) return false;
  let s = 0;
  for (let i = 0; i < 9; i++) s += parseInt(c[i]) * (10 - i);
  let r = ((s * 10) % 11) % 10;
  if (r !== parseInt(c[9])) return false;
  s = 0;
  for (let i = 0; i < 10; i++) s += parseInt(c[i]) * (11 - i);
  r = ((s * 10) % 11) % 10;
  return r === parseInt(c[10]);
}

export function validateCNPJ(cnpj: string): boolean {
  const c = cnpj.replace(/[^\d]/g, '');
  if (c.length !== 14) return false;
  if (/^(\d)\1{13}$/.test(c)) return false;
  const w1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  let s = 0;
  for (let i = 0; i < 12; i++) s += parseInt(c[i]) * w1[i];
  let r = s % 11 < 2 ? 0 : 11 - (s % 11);
  if (r !== parseInt(c[12])) return false;
  const w2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  s = 0;
  for (let i = 0; i < 13; i++) s += parseInt(c[i]) * w2[i];
  r = s % 11 < 2 ? 0 : 11 - (s % 11);
  return r === parseInt(c[13]);
}

export function fileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}