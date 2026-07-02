import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { Inspection, INSPECTION_STATUS_COLORS, INSPECTION_STATUS_LABELS } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { MainLayout } from '../../components/layout/MainLayout';

const DAY_NAMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'];

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const STATUS_DOT_COLORS: Record<string, string> = {
  rascunho: 'bg-gray-400',
  em_andamento: 'bg-blue-500',
  aguardando_revisao: 'bg-yellow-500',
  em_revisao: 'bg-purple-500',
  aprovado: 'bg-green-500',
  reprovado: 'bg-red-500',
  finalizado: 'bg-emerald-500',
  cancelado: 'bg-slate-400',
};

export function CalendarPage() {
  const navigate = useNavigate();
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const dateFrom = useMemo(() => {
    const d = new Date(year, month, 1);
    return d.toISOString().slice(0, 10);
  }, [year, month]);

  const dateTo = useMemo(() => {
    const d = new Date(year, month + 1, 0);
    return d.toISOString().slice(0, 10);
  }, [year, month]);

  useEffect(() => {
    setLoading(true);
    setSelectedDate(null);
    api
      .get('/inspections', {
        params: { limit: 100, status: '', dateFrom, dateTo },
      })
      .then((res) => {
        setInspections(res.data.data || []);
      })
      .finally(() => setLoading(false));
  }, [dateFrom, dateTo]);

  const groupedByDate = useMemo(() => {
    const map: Record<string, Inspection[]> = {};
    for (const insp of inspections) {
      const d = insp.inspectionDate?.slice(0, 10);
      if (!d) continue;
      if (!map[d]) map[d] = [];
      map[d].push(insp);
    }
    return map;
  }, [inspections]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (number | null)[] = [];

    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);

    while (cells.length % 7 !== 0) cells.push(null);

    const weeks: (number | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) {
      weeks.push(cells.slice(i, i + 7));
    }
    return weeks;
  }, [year, month]);

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setYear(today.getFullYear());
    setMonth(today.getMonth());
  };

  const dateStr = (day: number) => {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const selectedInspections = selectedDate ? groupedByDate[selectedDate] || [] : [];

  return (
    <MainLayout>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold dark:text-gray-100">Calendário de Inspeções</h1>
            <p className="text-gray-500 dark:text-gray-400">Visualização mensal das inspeções</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={goToday}>Hoje</Button>
            <Button variant="outline" onClick={() => navigate('/inspections')}>Lista</Button>
          </div>
        </div>

        <Card>
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={prevMonth}
                className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
              >
                &#9664;
              </button>
              <h2 className="text-lg font-semibold dark:text-gray-100">
                {MONTH_NAMES[month]} de {year}
              </h2>
              <button
                onClick={nextMonth}
                className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300"
              >
                &#9654;
              </button>
            </div>

            <div className="grid grid-cols-7 gap-px bg-gray-200 dark:bg-gray-600 rounded-lg overflow-hidden">
              {DAY_NAMES.map((name) => (
                <div
                  key={name}
                  className="bg-gray-50 dark:bg-gray-700 text-center py-2 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400"
                >
                  {name}
                </div>
              ))}

              {calendarDays.flatMap((week, wi) =>
                week.map((day, di) => {
                  const ds = day ? dateStr(day) : null;
                  const dayInspections = ds ? groupedByDate[ds] || [] : [];
                  const isSelected = ds === selectedDate;
                  const isToday = ds === today.toISOString().slice(0, 10);

                  return (
                    <div
                      key={`${wi}-${di}`}
                      onClick={() => day && setSelectedDate(ds)}
                      className={`bg-white dark:bg-gray-800 min-h-[80px] p-1 cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-750 ${
                        !day ? 'bg-gray-50 dark:bg-gray-700 cursor-default' : ''
                      } ${isSelected ? 'ring-2 ring-blue-500 ring-inset' : ''}`}
                    >
                      {day && (
                        <>
                          <div
                            className={`text-sm font-medium mb-1 inline-flex items-center justify-center w-7 h-7 rounded-full ${
                              isToday
                                ? 'bg-blue-600 text-white'
                                : 'text-gray-700 dark:text-gray-300'
                            }`}
                          >
                            {day}
                          </div>
                          <div className="flex flex-wrap gap-0.5">
                            {dayInspections.slice(0, 3).map((insp) => (
                              <span
                                key={insp.id}
                                className={`inline-block w-2.5 h-2.5 rounded-full ${STATUS_DOT_COLORS[insp.status] || 'bg-gray-400'}`}
                                title={`${insp.inspectionNumber} - ${INSPECTION_STATUS_LABELS[insp.status] || insp.status}`}
                              />
                            ))}
                            {dayInspections.length > 3 && (
                              <span className="text-[10px] text-gray-500 dark:text-gray-400 leading-3">
                                +{dayInspections.length - 3}
                              </span>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </Card>

        {selectedDate && (
          <Card>
            <div className="p-4">
              <h3 className="text-lg font-semibold dark:text-gray-100 mb-3">
                Inspeções em {selectedDate.split('-').reverse().join('/')}
              </h3>

              {loading ? (
                <div className="py-8 text-center text-gray-500">Carregando...</div>
              ) : selectedInspections.length === 0 ? (
                <div className="py-8 text-center text-gray-500">Nenhuma inspeção neste dia</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-700 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                      <tr>
                        <th className="px-4 py-2">Nº / Tipo</th>
                        <th className="px-4 py-2">Cliente / Equipamento</th>
                        <th className="px-4 py-2">Técnico</th>
                        <th className="px-4 py-2">Status</th>
                        <th className="px-4 py-2 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y dark:divide-gray-700">
                      {selectedInspections.map((insp) => (
                        <tr key={insp.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                          <td className="px-4 py-3">
                            <div className="font-mono font-medium text-sm dark:text-gray-100">{insp.inspectionNumber}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{insp.inspectionType?.name}</div>
                          </td>
                          <td className="px-4 py-3 text-sm dark:text-gray-300">
                            <div>{insp.client?.razaoSocial || insp.client?.name}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{insp.equipment?.name}</div>
                          </td>
                          <td className="px-4 py-3 text-sm dark:text-gray-300">{insp.technician?.name}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${INSPECTION_STATUS_COLORS[insp.status] || 'bg-gray-100 text-gray-800'}`}>
                              {INSPECTION_STATUS_LABELS[insp.status] || insp.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => navigate(`/inspections/${insp.id}`)}
                              className="text-blue-600 text-sm font-medium"
                            >
                              Abrir
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </Card>
        )}
      </div>
    </MainLayout>
  );
}
