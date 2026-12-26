import { useMemo, useRef, useState } from 'react';
import {
  ClipboardCopy,
  Download,
  Sparkles,
  Table2,
  Upload,
} from 'lucide-react';
import {
  COMPONENT_LIST,
  ComponentKey,
  formatDateBR,
  LEVEL_META,
  MOTOR_COMPONENTS,
} from '../data/activities';
import {
  Classroom,
  downloadFile,
  LessonRecord,
  ObservationLevel,
} from '../types/app';

interface EvolutionViewProps {
  classrooms: Classroom[];
  activeClassId: number;
  onSelectClassId: (id: number) => void;
  records: LessonRecord[];
  isDark: boolean;
  onLoadDemo: () => void;
  onExportBackup: () => string;
  onImportBackup: (json: string) => void;
  onCopy: (text: string, label: string) => void;
}

export function EvolutionView({
  classrooms,
  activeClassId,
  onSelectClassId,
  records,
  isDark,
  onLoadDemo,
  onExportBackup,
  onImportBackup,
  onCopy,
}: EvolutionViewProps) {
  const [selectedStudent, setSelectedStudent] = useState('');
  const [evolutionComponent, setEvolutionComponent] = useState<ComponentKey | ''>('');
  const [showGoalTable, setShowGoalTable] = useState(false);
  const [showCompTable, setShowCompTable] = useState(false);
  const [backupText, setBackupText] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const activeClass = classrooms.find((c) => c.id === activeClassId) ?? null;

  const classRecords = useMemo(() => {
    if (!activeClass) return [];
    return records.filter((r) => r.classId === activeClass.id);
  }, [records, activeClass]);

  // Latest observation per student per motor component
  const latestByStudent = useMemo(() => {
    const map: Record<string, Record<string, { d: string; v: ObservationLevel }>> = {};
    const sorted = classRecords
      .slice()
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    for (const r of sorted) {
      for (const [student, lv] of Object.entries(r.observations)) {
        if (!map[student]) map[student] = {};
        map[student][r.component] = { d: r.date, v: lv };
      }
    }
    return map;
  }, [classRecords]);

  // Stats per component
  const componentStats = useMemo(() => {
    if (!activeClass) return [];
    const meta = activeClass.goalPercent || 70;
    return COMPONENT_LIST.map((comp) => {
      const counts = { 1: 0, 2: 0, 3: 0 };
      for (const s of activeClass.students) {
        const entry = latestByStudent[s]?.[comp.key];
        if (entry) counts[entry.v] += 1;
      }
      const observed = counts[1] + counts[2] + counts[3];
      const autonomyPct = observed ? Math.round((counts[3] / observed) * 100) : 0;
      const lessonsCount = classRecords.filter((r) => r.component === comp.key).length;
      return {
        comp,
        counts,
        observed,
        autonomyPct,
        lessonsCount,
        reached: observed > 0 && autonomyPct >= meta,
      };
    });
  }, [activeClass, latestByStudent, classRecords]);

  // Cumulative autonomy evolution line series
  const evolutionSeries = useMemo(() => {
    if (!activeClass) return [];
    const sorted = classRecords
      .filter(
        (r) =>
          Object.keys(r.observations).length > 0 &&
          (!evolutionComponent || r.component === evolutionComponent)
      )
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

    const lastMap: Record<string, ObservationLevel> = {};
    return sorted.map((r) => {
      for (const [s, lv] of Object.entries(r.observations)) {
        lastMap[`${s}|${r.component}`] = lv;
      }
      const vals = Object.values(lastMap);
      const pct = vals.length
        ? Math.round((vals.filter((v) => v === 3).length / vals.length) * 100)
        : 0;
      return { date: r.date, pct, total: vals.length };
    });
  }, [activeClass, classRecords, evolutionComponent]);

  const studentRecords = useMemo(() => {
    if (!selectedStudent) return [];
    return classRecords
      .filter((r) => Boolean(r.observations[selectedStudent]))
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  }, [classRecords, selectedStudent]);

  const goalsReached = componentStats.filter((s) => s.reached).length;
  const maxLessons = Math.max(
    activeClass?.plannedLessons ?? 4,
    1,
    ...componentStats.map((s) => s.lessonsCount)
  );

  const handleDownloadBackup = () => {
    const json = onExportBackup();
    downloadFile(json, 'movimento-em-foco-backup.json', 'application/json');
  };

  const handleFileBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    onImportBackup(text);
    e.target.value = '';
  };

  return (
    <section aria-labelledby="evo-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2
            id="evo-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight"
          >
            Evolução e metas
          </h2>
          <p className="text-sm sm:text-base mt-1" style={{ color: 'var(--muted)' }}>
            Acompanhe a turma e cada aluno com gráficos de alto contraste e tabelas acessíveis para leitores de tela.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {classrooms.length > 0 && (
            <div className="min-w-[200px]">
              <label htmlFor="evo-class" className="sr-only">
                Selecionar turma
              </label>
              <select
                id="evo-class"
                value={activeClass?.id ?? ''}
                onChange={(e) => {
                  onSelectClassId(Number(e.target.value));
                  setSelectedStudent('');
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border hc-border font-bold text-sm"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--line)',
                  color: 'var(--ink)',
                }}
              >
                {classrooms.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {records.length === 0 && (
            <button
              type="button"
              onClick={onLoadDemo}
              className="min-h-[44px] px-4 rounded-xl font-bold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
            >
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              Carregar turma de exemplo
            </button>
          )}
        </div>
      </div>

      {!activeClass ? (
        <div
          className="rounded-2xl border border-dashed hc-border p-10 text-center space-y-3"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--line)',
          }}
        >
          <p className="font-display text-lg font-bold">
            Nenhuma turma cadastrada ainda
          </p>
          <p className="text-sm max-w-md mx-auto" style={{ color: 'var(--muted)' }}>
            Crie uma turma na aba Turmas ou clique em “Carregar turma de exemplo” acima para visualizar os gráficos de evolução.
          </p>
        </div>
      ) : (
        <>
          {/* Summary KPI strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div
              className="rounded-2xl border hc-border p-5"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--line)',
              }}
            >
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                Aulas registradas
              </p>
              <p className="font-display text-3xl font-bold tabular-nums mt-1">
                {classRecords.length}
              </p>
              <p className="text-xs mt-1 tabular-nums" style={{ color: 'var(--muted)' }}>
                Previstas por componente: {activeClass.plannedLessons}
              </p>
            </div>

            <div
              className="rounded-2xl border hc-border p-5"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--line)',
              }}
            >
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                Metas alcançadas
              </p>
              <p className="font-display text-3xl font-bold tabular-nums mt-1">
                {goalsReached} de {COMPONENT_LIST.length}
              </p>
              <p className="text-xs mt-1 tabular-nums" style={{ color: 'var(--muted)' }}>
                Meta atual: {activeClass.goalPercent}% com autonomia
              </p>
            </div>

            <div
              className="rounded-2xl border hc-border p-5"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--line)',
              }}
            >
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                Estudantes na turma
              </p>
              <p className="font-display text-3xl font-bold tabular-nums mt-1">
                {activeClass.students.length}
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                {activeClass.name}
              </p>
            </div>
          </div>

          {/* Goal & Lessons charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div
              className="rounded-2xl border hc-border p-5 space-y-4"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--line)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold">
                    Autonomia e meta por componente
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                    Linha tracejada indica a meta de {activeClass.goalPercent}%.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGoalTable((v) => !v)}
                  aria-pressed={showGoalTable}
                  className="min-h-[38px] px-3 rounded-lg border hc-border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                  style={{
                    borderColor: 'var(--line)',
                    backgroundColor: showGoalTable ? 'var(--ink)' : 'var(--surface-alt)',
                    color: showGoalTable ? 'var(--bg)' : 'var(--ink)',
                  }}
                >
                  <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {showGoalTable ? 'Ver gráfico' : 'Ver tabela'}
                </button>
              </div>

              {showGoalTable ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead>
                      <tr className="border-b" style={{ borderColor: 'var(--line)' }}>
                        <th className="py-2 pr-2 font-bold">Componente</th>
                        <th className="py-2 px-2 font-bold text-right tabular-nums">Aulas</th>
                        <th className="py-2 px-2 font-bold text-right tabular-nums">Autonomia</th>
                        <th className="py-2 pl-2 font-bold">Situação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: 'var(--line)' }}>
                      {componentStats.map((s) => (
                        <tr key={s.comp.key} style={{ borderColor: 'var(--line)' }}>
                          <td className="py-2 pr-2 font-bold">{s.comp.shortLabel}</td>
                          <td className="py-2 px-2 text-right tabular-nums">{s.lessonsCount}</td>
                          <td className="py-2 px-2 text-right tabular-nums">
                            {s.observed ? `${s.autonomyPct}%` : '—'}
                          </td>
                          <td className="py-2 pl-2 font-bold text-xs">
                            {s.observed === 0 ? (
                              <span style={{ color: 'var(--muted)' }}>Sem registro</span>
                            ) : s.reached ? (
                              <span style={{ color: 'var(--lv-3)' }}>■ Meta atingida</span>
                            ) : (
                              <span style={{ color: 'var(--lv-2)' }}>● Abaixo da meta</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="space-y-3">
                  {componentStats.map((s) => {
                    const statusColor = s.reached ? 'var(--lv-3)' : 'var(--lv-2)';
                    return (
                      <div key={s.comp.key} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <span className="font-bold truncate">{s.comp.label}</span>
                          <span className="tabular-nums shrink-0 font-bold text-xs">
                            {s.observed === 0 ? (
                              <span style={{ color: 'var(--muted)' }}>sem registro</span>
                            ) : (
                              <span style={{ color: statusColor }}>
                                {s.reached ? '■ ' : '● '}
                                {s.autonomyPct}%
                              </span>
                            )}
                          </span>
                        </div>
                        <div
                          className="relative h-5 rounded-md overflow-hidden border"
                          style={{
                            backgroundColor: 'var(--surface-alt)',
                            borderColor: 'var(--line)',
                          }}
                          role="img"
                          aria-label={`${s.comp.label}: ${
                            s.observed ? `${s.autonomyPct}% com autonomia` : 'sem registro'
                          }`}
                        >
                          <div
                            className="h-full transition-all"
                            style={{
                              width: `${s.autonomyPct}%`,
                              backgroundColor: s.observed ? statusColor : 'transparent',
                            }}
                          />
                          <div
                            className="absolute top-0 bottom-0 border-r-2 border-dashed"
                            style={{
                              left: `${activeClass.goalPercent}%`,
                              borderColor: 'var(--ink)',
                            }}
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    );
                  })}
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs pt-1" style={{ color: 'var(--muted)' }}>
                    <span style={{ color: 'var(--lv-3)' }} className="font-bold">
                      ■ Meta alcançada
                    </span>
                    <span style={{ color: 'var(--lv-2)' }} className="font-bold">
                      ● Abaixo da meta
                    </span>
                    <span>Tracejado: meta ({activeClass.goalPercent}%)</span>
                  </div>
                </div>
              )}
            </div>

            {/* Lessons registered per component */}
            <div
              className="rounded-2xl border hc-border p-5 space-y-4"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--line)',
              }}
            >
              <div>
                <h3 className="font-display text-lg font-bold">
                  Aulas registradas por componente
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                  Comparativo com as {activeClass.plannedLessons} aulas previstas.
                </p>
              </div>
              <div className="space-y-3">
                {componentStats.map((s) => {
                  const accent = isDark ? s.comp.darkColor : s.comp.lightColor;
                  const pct = Math.min(100, (s.lessonsCount / maxLessons) * 100);
                  const targetPct = Math.min(
                    100,
                    (activeClass.plannedLessons / maxLessons) * 100
                  );
                  return (
                    <div key={s.comp.key} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-bold">{s.comp.label}</span>
                        <span className="tabular-nums font-bold text-xs">
                          {s.lessonsCount} / {activeClass.plannedLessons} aula(s)
                        </span>
                      </div>
                      <div
                        className="relative h-5 rounded-md overflow-hidden border"
                        style={{
                          backgroundColor: 'var(--surface-alt)',
                          borderColor: 'var(--line)',
                        }}
                      >
                        <div
                          className="h-full"
                          style={{ width: `${pct}%`, backgroundColor: accent }}
                        />
                        {activeClass.plannedLessons > 0 && (
                          <div
                            className="absolute top-0 bottom-0 border-r-2 border-dashed"
                            style={{
                              left: `${targetPct}%`,
                              borderColor: 'var(--ink)',
                            }}
                            aria-hidden="true"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Evolution Over Time Line Chart */}
          <div
            className="rounded-2xl border hc-border p-5 space-y-4"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--line)',
            }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold">
                  Evolução da turma ao longo das aulas
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                  Percentual acumulado de observações com autonomia em relação à meta.
                </p>
              </div>
              <div className="min-w-[210px]">
                <label htmlFor="evo-comp" className="sr-only">
                  Filtrar evolução por componente
                </label>
                <select
                  id="evo-comp"
                  value={evolutionComponent}
                  onChange={(e) =>
                    setEvolutionComponent(e.target.value as ComponentKey | '')
                  }
                  className="w-full min-h-[42px] px-3 rounded-xl border hc-border text-sm font-bold"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--line)',
                    color: 'var(--ink)',
                  }}
                >
                  <option value="">Todos os componentes</option>
                  {COMPONENT_LIST.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {evolutionSeries.length < 2 ? (
              <p
                className="text-sm rounded-xl p-5 border border-dashed hc-border"
                style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
              >
                Registre pelo menos duas aulas com observações de alunos para exibir a linha de evolução.
              </p>
            ) : (
              <div>
                <svg
                  viewBox="0 0 680 210"
                  className="w-full h-auto"
                  role="img"
                  aria-label={`Gráfico de evolução da turma: de ${evolutionSeries[0].pct}% em ${formatDateBR(
                    evolutionSeries[0].date
                  )} até ${
                    evolutionSeries[evolutionSeries.length - 1].pct
                  }% em ${formatDateBR(
                    evolutionSeries[evolutionSeries.length - 1].date
                  )}.`}
                >
                  {(() => {
                    const W = 680;
                    const H = 210;
                    const L = 46;
                    const R = 20;
                    const T = 18;
                    const B = 32;
                    const xAt = (i: number) =>
                      L + (i / (evolutionSeries.length - 1)) * (W - L - R);
                    const yAt = (v: number) =>
                      T + ((100 - v) / 100) * (H - T - B);
                    const points = evolutionSeries
                      .map((p, i) => `${xAt(i)},${yAt(p.pct)}`)
                      .join(' ');
                    return (
                      <>
                        {[0, 50, 100].map((v) => (
                          <g key={v}>
                            <line
                              x1={L}
                              x2={W - R}
                              y1={yAt(v)}
                              y2={yAt(v)}
                              stroke="var(--line)"
                              strokeWidth="1"
                            />
                            <text
                              x={L - 8}
                              y={yAt(v) + 4}
                              textAnchor="end"
                              fontSize="12"
                              fill="var(--muted)"
                            >
                              {v}%
                            </text>
                          </g>
                        ))}
                        <line
                          x1={L}
                          x2={W - R}
                          y1={yAt(activeClass.goalPercent)}
                          y2={yAt(activeClass.goalPercent)}
                          stroke="var(--lv-3)"
                          strokeWidth="2"
                          strokeDasharray="6 4"
                        />
                        <polyline
                          points={points}
                          fill="none"
                          stroke="var(--brand)"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {evolutionSeries.map((p, i) => (
                          <g key={`${p.date}-${i}`}>
                            <circle
                              cx={xAt(i)}
                              cy={yAt(p.pct)}
                              r="5"
                              fill="var(--brand)"
                              stroke="var(--surface)"
                              strokeWidth="2"
                            />
                            <text
                              x={xAt(i)}
                              y={Math.max(12, yAt(p.pct) - 10)}
                              textAnchor="middle"
                              fontSize="11"
                              fontWeight="700"
                              fill="var(--ink)"
                            >
                              {p.pct}%
                            </text>
                            {(evolutionSeries.length < 9 ||
                              i % Math.ceil(evolutionSeries.length / 8) === 0) && (
                              <text
                                x={xAt(i)}
                                y={H - 8}
                                textAnchor="middle"
                                fontSize="12"
                                fill="var(--muted)"
                              >
                                {formatDateBR(p.date).slice(0, 5)}
                              </text>
                            )}
                          </g>
                        ))}
                      </>
                    );
                  })()}
                </svg>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs mt-2" style={{ color: 'var(--muted)' }}>
                  <span className="font-bold" style={{ color: 'var(--brand)' }}>
                    ● % de observações com autonomia
                  </span>
                  <span className="font-bold" style={{ color: 'var(--lv-3)' }}>
                    - - Meta ({activeClass.goalPercent}%)
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Distribution by component */}
          <div
            className="rounded-2xl border hc-border p-5 space-y-4"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--line)',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold">
                  Distribuição por componente motor
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                  Considera a observação mais recente de cada estudante em cada componente.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCompTable((v) => !v)}
                aria-pressed={showCompTable}
                className="min-h-[38px] px-3 rounded-lg border hc-border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                style={{
                  borderColor: 'var(--line)',
                  backgroundColor: showCompTable ? 'var(--ink)' : 'var(--surface-alt)',
                  color: showCompTable ? 'var(--bg)' : 'var(--ink)',
                }}
              >
                <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
                {showCompTable ? 'Ver barras' : 'Ver tabela'}
              </button>
            </div>

            {showCompTable ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b" style={{ borderColor: 'var(--line)' }}>
                      <th className="py-2 pr-2 font-bold">Componente</th>
                      <th className="py-2 px-2 font-bold text-right tabular-nums">▲ Ajuda</th>
                      <th className="py-2 px-2 font-bold text-right tabular-nums">● Apoio</th>
                      <th className="py-2 px-2 font-bold text-right tabular-nums">■ Autonomia</th>
                      <th className="py-2 pl-2 font-bold text-right tabular-nums">Não obs.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--line)' }}>
                    {componentStats.map((s) => (
                      <tr key={s.comp.key} style={{ borderColor: 'var(--line)' }}>
                        <td className="py-2 pr-2 font-bold">{s.comp.label}</td>
                        <td className="py-2 px-2 text-right tabular-nums">{s.counts[1]}</td>
                        <td className="py-2 px-2 text-right tabular-nums">{s.counts[2]}</td>
                        <td className="py-2 px-2 text-right tabular-nums">{s.counts[3]}</td>
                        <td className="py-2 pl-2 text-right tabular-nums" style={{ color: 'var(--muted)' }}>
                          {Math.max(0, activeClass.students.length - s.observed)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="space-y-3">
                {componentStats.map((s) => {
                  const total = Math.max(activeClass.students.length, 1);
                  return (
                    <div key={s.comp.key} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-bold">{s.comp.label}</span>
                        <span className="text-xs tabular-nums" style={{ color: 'var(--muted)' }}>
                          ▲{s.counts[1]} · ●{s.counts[2]} · ■{s.counts[3]}
                        </span>
                      </div>
                      <div
                        className="h-6 rounded-md overflow-hidden flex border"
                        style={{
                          backgroundColor: 'var(--surface-alt)',
                          borderColor: 'var(--line)',
                        }}
                      >
                        {([1, 2, 3] as const).map((lv) =>
                          s.counts[lv] > 0 ? (
                            <div
                              key={lv}
                              style={{
                                width: `${(s.counts[lv] / total) * 100}%`,
                                backgroundColor: LEVEL_META[lv].colorVar,
                                color: '#fff',
                              }}
                              className="text-xs font-bold tabular-nums flex items-center justify-center"
                            >
                              {s.counts[lv]}
                            </div>
                          ) : null
                        )}
                      </div>
                    </div>
                  );
                })}
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs pt-1" style={{ color: 'var(--muted)' }}>
                  {([1, 2, 3] as const).map((lv) => (
                    <span key={lv} style={{ color: LEVEL_META[lv].colorVar }} className="font-bold">
                      {LEVEL_META[lv].symbol} {LEVEL_META[lv].label}
                    </span>
                  ))}
                  <span>Largura total: {activeClass.students.length} aluno(s)</span>
                </div>
              </div>
            )}
          </div>

          {/* Individual student view */}
          <div
            className="rounded-2xl border hc-border p-5 space-y-4"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--line)',
            }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold">
                  Evolução individual por aluno
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                  Escolha um código para consultar o histórico por componente motor.
                </p>
              </div>
              <div className="min-w-[200px]">
                <label htmlFor="evo-student" className="sr-only">
                  Código do aluno
                </label>
                <select
                  id="evo-student"
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border hc-border font-bold text-sm"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--line)',
                    color: 'var(--ink)',
                  }}
                >
                  <option value="">Escolha um código</option>
                  {activeClass.students.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {!selectedStudent ? (
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                Selecione um código de aluno acima para visualizar as observações registradas.
              </p>
            ) : studentRecords.length === 0 ? (
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                Ainda não há observações para <strong>{selectedStudent}</strong> nesta turma.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {COMPONENT_LIST.map((comp) => {
                  const list = studentRecords.filter((r) => r.component === comp.key);
                  return (
                    <div
                      key={comp.key}
                      className="rounded-xl p-3.5 border hc-border space-y-2"
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: 'var(--line)',
                      }}
                    >
                      <p className="font-display font-bold text-sm">
                        {MOTOR_COMPONENTS[comp.key].label}
                      </p>
                      {list.length === 0 ? (
                        <p className="text-xs" style={{ color: 'var(--muted)' }}>
                          Sem observação ainda
                        </p>
                      ) : (
                        <ul className="space-y-1.5">
                          {list.map((r) => {
                            const lv = r.observations[selectedStudent];
                            const meta = LEVEL_META[lv];
                            return (
                              <li
                                key={r.uid}
                                className="rounded-lg px-2.5 py-2 text-xs border"
                                style={{
                                  backgroundColor: meta.bgVar,
                                  borderColor: meta.colorVar,
                                }}
                              >
                                <span className="font-bold" style={{ color: meta.colorVar }}>
                                  {meta.symbol} {formatDateBR(r.date).slice(0, 5)} · {meta.label}
                                </span>
                                <span className="block mt-0.5" style={{ color: 'var(--ink)' }}>
                                  {r.title}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {/* Disclaimer */}
      <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
        Observação pedagógica do professor. Não mede o desenvolvimento motor em termos clínicos, não é diagnóstico e não permite concluir causalidade isolada de uma única atividade.
      </p>

      {/* Safe Offline Backup */}
      <div
        className="rounded-2xl border hc-border p-5 space-y-4"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--line)',
        }}
      >
        <div>
          <h3 className="font-display text-lg font-bold">Cópia de segurança offline</h3>
          <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>
            Os dados ficam somente neste aparelho. Baixe um arquivo JSON para guardar ou restaurar em outro dispositivo — sem precisar copiar textos longos.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="min-h-[44px] px-4 rounded-xl font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--brand)',
              color: 'var(--brand-ink)',
            }}
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            Baixar arquivo de backup (.json)
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="min-h-[44px] px-4 rounded-xl border hc-border font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            style={{
              borderColor: 'var(--line)',
              backgroundColor: 'var(--surface-alt)',
              color: 'var(--ink)',
            }}
          >
            <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
            Restaurar de arquivo
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileBackup}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => onCopy(onExportBackup(), 'Cópia JSON copiada')}
            className="min-h-[44px] px-4 rounded-xl border hc-border font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            style={{
              borderColor: 'var(--line)',
              color: 'var(--ink)',
            }}
          >
            <ClipboardCopy className="w-4 h-4 shrink-0" aria-hidden="true" />
            Copiar em texto
          </button>
        </div>

        <details className="text-sm">
          <summary className="font-bold cursor-pointer py-1" style={{ color: 'var(--muted)' }}>
            Ou colar backup em texto manualmente
          </summary>
          <div className="space-y-2 pt-2">
            <label htmlFor="bk-text" className="sr-only">
              Texto de backup JSON
            </label>
            <textarea
              id="bk-text"
              rows={3}
              value={backupText}
              onChange={(e) => setBackupText(e.target.value)}
              placeholder="Cole aqui o conteúdo JSON..."
              className="w-full px-3 py-2 rounded-xl border hc-border font-mono text-xs"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
            />
            <button
              type="button"
              onClick={() => {
                onImportBackup(backupText);
                setBackupText('');
              }}
              className="min-h-[42px] px-4 rounded-xl border hc-border font-bold text-sm cursor-pointer"
              style={{
                borderColor: 'var(--brand)',
                color: 'var(--brand)',
              }}
            >
              Restaurar texto colado
            </button>
          </div>
        </details>
      </div>
    </section>
  );
}
