import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Inspection } from '../types';
import { formatDate } from './format';
import { INSPECTION_STATUS_LABELS } from '../types';

export function generateInspectionReport(inspection: Inspection) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const marginLeft = 14;
  const pageWidth = 210;
  let y = 20;

  // Header
  doc.setFontSize(16);
  doc.text('SGI - Sistema de Gestao de Inspecoes', pageWidth / 2, y, { align: 'center' });
  y += 8;
  doc.setFontSize(12);
  doc.text(`Laudo de Inspecao — ${inspection.inspectionNumber}`, pageWidth / 2, y, { align: 'center' });
  y += 6;
  doc.setDrawColor(200);
  doc.line(marginLeft, y, pageWidth - marginLeft, y);
  y += 8;

  // Inspection info
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Dados da Inspecao', marginLeft, y);
  y += 6;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');

  const infoRows: string[][] = [
    ['Numero:', inspection.inspectionNumber, 'Tipo:', inspection.inspectionType?.name || '-'],
    ['Data:', formatDate(inspection.inspectionDate), 'Status:', INSPECTION_STATUS_LABELS[inspection.status] || inspection.status],
    ['Cliente:', inspection.client?.razaoSocial || inspection.client?.name || '-', 'Equipamento:', inspection.equipment?.name || '-'],
    ['Unidade:', inspection.unit?.name || '-', 'Tecnico:', inspection.technician?.name || '-'],
    ['Engenheiro:', inspection.engineer?.name || '-', 'Resp. Cliente:', inspection.clientResponsible || '-'],
    ['Situacao Equip:', inspection.equipmentSituation || '-', 'Periodicidade:', inspection.periodicidade || '-'],
    ['Horario:', `${inspection.startTime || '-'} ${inspection.endTime ? `→ ${inspection.endTime}` : ''}`, 'Prox. Inspecao:', formatDate(inspection.nextInspectionDate)],
  ];

  autoTable(doc, {
    startY: y,
    margin: { left: marginLeft },
    body: infoRows,
    theme: 'plain',
    styles: { fontSize: 9, cellPadding: 2 },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 28 },
      1: { cellWidth: 48 },
      2: { fontStyle: 'bold', cellWidth: 30 },
      3: { cellWidth: 48 },
    },
  });

  y = (doc as any).lastAutoTable.finalY + 6;

  // Technical Opinion
  if (inspection.technicalOpinion) {
    const op = inspection.technicalOpinion;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Parecer Tecnico', marginLeft, y);
    y += 6;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    const opinionRows: string[][] = [];
    if (op.summary) opinionRows.push(['Resumo:', op.summary]);
    if (op.conclusion) opinionRows.push(['Conclusao:', op.conclusion]);
    if (op.finalStatus) opinionRows.push(['Status Final:', op.finalStatus]);
    if (op.restricoes) opinionRows.push(['Restricoes:', op.restricoes]);
    if (op.requiresNewInspection) opinionRows.push(['Requer nova inspecao:', 'Sim']);
    if (op.responsavel) opinionRows.push(['Responsavel:', op.responsavel]);
    if (op.registroProfissional) opinionRows.push(['Registro Profissional:', op.registroProfissional]);

    autoTable(doc, {
      startY: y,
      margin: { left: marginLeft },
      body: opinionRows.map((r) => [r[0], doc.splitTextToSize(r[1], pageWidth - marginLeft - 38)]),
      theme: 'plain',
      styles: { fontSize: 9, cellPadding: 2 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 36 } },
    });

    y = (doc as any).lastAutoTable.finalY + 6;
  }

  // Answers grouped by section
  if (inspection.answers && inspection.answers.length > 0) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Checklist', marginLeft, y);
    y += 6;

    const sectionMap = new Map<string, typeof inspection.answers>();
    for (const a of inspection.answers) {
      const key = a.sectionTitle || a.sectionKey || 'Geral';
      if (!sectionMap.has(key)) sectionMap.set(key, []);
      sectionMap.get(key)!.push(a);
    }

    for (const [sectionTitle, items] of sectionMap) {
      if (y > 240) { doc.addPage(); y = 20; }
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text(sectionTitle, marginLeft, y);
      y += 5;

      autoTable(doc, {
        startY: y,
        margin: { left: marginLeft },
        head: [['Pergunta', 'Resposta', 'Obs.']],
        body: items.map((a) => {
          let resposta = '-';
          if (a.notApplicable) resposta = 'N/A';
          else if (a.answerValue) resposta = a.answerValue;
          else if (a.answerNumeric != null) resposta = String(a.answerNumeric);
          else if (a.answerDate) resposta = formatDate(a.answerDate);
          return [a.questionText, resposta, a.observation || ''];
        }),
        theme: 'grid',
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [220, 220, 220], textColor: [0, 0, 0], fontStyle: 'bold' },
        columnStyles: { 0: { cellWidth: 80 }, 1: { cellWidth: 35 }, 2: { cellWidth: 40 } },
      });

      y = (doc as any).lastAutoTable.finalY + 4;
    }
  }

  // Measurements
  if (inspection.measurements && inspection.measurements.length > 0) {
    if (y > 230) { doc.addPage(); y = 20; }
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Medicoes', marginLeft, y);
    y += 6;

    autoTable(doc, {
      startY: y,
      margin: { left: marginLeft },
      head: [['Nome', 'Valor', 'Limites', 'Resultado', 'Instrumento']],
      body: inspection.measurements.map((m) => {
        let limites = '-';
        if (m.minValue != null && m.maxValue != null) limites = `${m.minValue} - ${m.maxValue} ${m.unit || ''}`;
        else if (m.expectedValue != null) limites = `Esperado: ${m.expectedValue}`;
        return [
          m.name,
          `${m.value ?? '-'}${m.unit ? ` ${m.unit}` : ''}`,
          limites,
          m.result || '-',
          m.instrument ? `${m.instrument}${m.instrumentNumber ? ` #${m.instrumentNumber}` : ''}` : '-',
        ];
      }),
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [220, 220, 220], textColor: [0, 0, 0], fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 40 }, 1: { cellWidth: 28 }, 2: { cellWidth: 35 }, 3: { cellWidth: 28 }, 4: { cellWidth: 34 } },
    });

    y = (doc as any).lastAutoTable.finalY + 6;
  }

  // Irregularities
  if (inspection.irregularities && inspection.irregularities.length > 0) {
    if (y > 230) { doc.addPage(); y = 20; }
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Irregularidades', marginLeft, y);
    y += 6;

    autoTable(doc, {
      startY: y,
      margin: { left: marginLeft },
      head: [['Codigo', 'Titulo', 'Criticidade', 'Status']],
      body: inspection.irregularities.map((i) => [i.code, doc.splitTextToSize(i.title, 70), i.criticidade || '-', i.status]),
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [220, 220, 220], textColor: [0, 0, 0], fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 25 }, 1: { cellWidth: 70 }, 2: { cellWidth: 25 }, 3: { cellWidth: 25 } },
    });

    y = (doc as any).lastAutoTable.finalY + 6;
  }

  // Recommendations
  if (inspection.recommendations && inspection.recommendations.length > 0) {
    if (y > 230) { doc.addPage(); y = 20; }
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Recomendacoes', marginLeft, y);
    y += 6;

    autoTable(doc, {
      startY: y,
      margin: { left: marginLeft },
      head: [['Titulo', 'Prioridade', 'Prazo']],
      body: inspection.recommendations.map((r) => [
        doc.splitTextToSize(r.title, 80),
        r.prioridade || '-',
        r.prazo ? formatDate(r.prazo) : '-',
      ]),
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [220, 220, 220], textColor: [0, 0, 0], fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 80 }, 1: { cellWidth: 30 }, 2: { cellWidth: 35 } },
    });

    y = (doc as any).lastAutoTable.finalY + 6;
  }

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(128);
  const now = new Date();
  doc.text(`Gerado em ${now.toLocaleDateString('pt-BR')} as ${now.toLocaleTimeString('pt-BR')} — SGI`, pageWidth / 2, 287, { align: 'center' });

  doc.save(`Laudo_${inspection.inspectionNumber}.pdf`);
}
