import { useMemo, useState } from 'react';
import {
  ClipboardCopy,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  Activity,
  BASE_CRITERIA,
  formatDateBR,
  LEVEL_META,
  todayISO,
} from '../data/activities';
import {
  Classroom,
  computeSuggestedStep,
  LessonRecord,
  ObservationLevel,
} from '../types/app';

interface RegisterViewProps {
  activities: Activity[];
  selectedActivityId: number;
  onSelectActivityId: (id: number) => void;
  classrooms: Classroom[];
  activeClassId: number;
  onSelectClassId: (id: number) => void;
  records: LessonRecord[];
  onSaveRecord: (record: LessonRecord) => void;
  onDeleteRecord: (uid: string) => void;
  onAddStudent: (classId: number, code: string) => void;
  onLoadDemo: () => void;
  onGoClasses: () => void;
  onCopy: (text: string, label: string) => void;
}

const RATING_OPTIONS = [
  'Funcionou bem',
  'Funcionou com ajustes',
  'Preciso repensar',
];

export function RegisterView({
  activities,
  selectedActivityId,
  onSelectActivityId,
  classrooms,
  activeClassId,
  onSelectClassId,
  records,
  onSaveRecord,
  onDeleteRecord,
  onAddStudent,
  onLoadDemo,
  onGoClasses,
  onCopy,
}: RegisterViewProps) {
  const [date, setDate] = useState(todayISO());
  const [rating, setRating] = useState('');
  const [notes, setNotes] = useState('');
  const [quickCheck, setQuickCheck] = useState<0 | 1 | 2 | 3>(0);
  const [observations, setObservations] = useState<Record<string, ObservationLevel>>({});
  const [studentQuery, setStudentQuery] = useState('');
  const [newStudentCode, setNewStudentCode] = useState('');
  const [confirmDelUid, setConfirmDelUid] = useState<string | null>(null);

  const activeClass = classrooms.find((c) => c.id === activeClassId) ?? null;
  const selectedActivity =
    activities.find((a) => a.id === selectedActivityId) ?? activities[0];

  const criteria = selectedActivity
    ? selectedActivity.mine
      ? selectedActivity.k ?? []
      : BASE_CRITERIA[selectedActivity.id] ?? []
    : [];

  const filteredStudents = useMemo(() => {
    if (!activeClass) return [];
    const q = studentQuery.trim().toLowerCase();
    if (!q) return activeClass.students;
    return activeClass.students.filter((s) => s.toLowerCase().includes(q));
  }, [activeClass, studentQuery]);

  const observedCount = activeClass
    ? activeClass.students.filter((s) => Boolean(observations[s])).length
    : 0;

  const toggleStudentLevel = (code: string, level: ObservationLevel) => {
    setObservations((prev) => {
      if (prev[code] === level) {
        const next = { ...prev };
        delete next[code];
        return next;
      }
      return { ...prev, [code]: level };
    });
  };

  const applyAll = (level: ObservationLevel | 0) => {
    if (!activeClass) return;
    if (level === 0) {
      setObservations({});
      return;
    }
    const next: Record<string, ObservationLevel> = {};
    for (const s of activeClass.students) next[s] = level;
    setObservations(next);
  };

  const handleQuickAddStudent = () => {
    if (!activeClass) return;
    const code = newStudentCode.trim().toUpperCase().replace(/\s+/g, '');
    if (!code) return;
    onAddStudent(activeClass.id, code);
    setNewStudentCode('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedActivity) return;
    const filteredObs: Record<string, ObservationLevel> = {};
    if (activeClass) {
      for (const s of activeClass.students) {
        if (observations[s]) filteredObs[s] = observations[s];
      }
    }
    onSaveRecord({
      uid: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      activityId: selectedActivity.id,
      component: selectedActivity.c,
      title: selectedActivity.t,
      date,
      classId: activeClass?.id ?? 0,
      className: activeClass?.name ?? '',
      rating,
      notes: notes.trim(),
      quickCheck,
      observations: filteredObs,
    });
    setRating('');
    setNotes('');
    setQuickCheck(0);
    setObservations({});
  };

  const copyRecordsText = () => {
    const text = records
      .map(
        (r) =>
          `${formatDateBR(r.date)} | ${r.title} | ${r.className || 'sem turma'} | ${
            r.rating || 'sem avaliação'
          }${r.notes ? ` | ${r.notes}` : ''}`
      )
      .join('\n');
    onCopy(text, 'Registros copiados');
  };

  return (
    <section aria-labelledby="register-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2
            id="register-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight"
          >
            Registro de aplicação
          </h2>
          <p className="text-sm sm:text-base mt-1" style={{ color: 'var(--muted)' }}>
            Registre rapidamente na quadra com seleção direta em um toque — sem precisar alternar ciclos.
          </p>
        </div>
        {classrooms.length === 0 && (
          <button
            type="button"
            onClick={onLoadDemo}
            className="min-h-[44px] px-4 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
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

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border hc-border p-5 sm:p-6 space-y-6"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--line)',
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="reg-activity" className="block text-sm font-bold mb-1.5">
                Atividade aplicada
              </label>
              <select
                id="reg-activity"
                value={selectedActivity?.id ?? ''}
                onChange={(e) => onSelectActivityId(Number(e.target.value))}
                className="w-full min-h-[46px] px-3 py-2 rounded-xl border hc-border font-bold"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--line)',
                  color: 'var(--ink)',
                }}
              >
                {activities.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="reg-class" className="block text-sm font-bold mb-1.5">
                Turma
              </label>
              {classrooms.length > 0 ? (
                <select
                  id="reg-class"
                  value={activeClass?.id ?? ''}
                  onChange={(e) => {
                    onSelectClassId(Number(e.target.value));
                    setObservations({});
                  }}
                  className="w-full min-h-[46px] px-3 py-2 rounded-xl border hc-border font-bold"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--line)',
                    color: 'var(--ink)',
                  }}
                >
                  {classrooms.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.students.length})
                    </option>
                  ))}
                </select>
              ) : (
                <button
                  type="button"
                  onClick={onGoClasses}
                  className="w-full min-h-[46px] px-3 py-2 rounded-xl border hc-border text-sm font-bold text-left inline-flex items-center justify-between cursor-pointer"
                  style={{
                    backgroundColor: 'var(--surface-alt)',
                    borderColor: 'var(--line)',
                    color: 'var(--brand)',
                  }}
                >
                  Criar primeira turma na aba Turmas
                  <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              )}
            </div>

            <div>
              <label htmlFor="reg-date" className="block text-sm font-bold mb-1.5">
                Data
              </label>
              <input
                id="reg-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[46px] px-3 py-2 rounded-xl border hc-border tabular-nums"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--line)',
                  color: 'var(--ink)',
                }}
              />
            </div>
          </div>

          {/* Criteria & Quick Check */}
          <fieldset
            className="rounded-xl p-4 border hc-border space-y-3"
            style={{
              backgroundColor: 'var(--surface-alt)',
              borderColor: 'var(--line)',
            }}
          >
            <legend className="font-display font-bold text-base px-1">
              Verificação rápida da turma
            </legend>
            {criteria.length > 0 && (
              <div className="text-sm space-y-1">
                <p style={{ color: 'var(--muted)' }}>Critérios desta atividade:</p>
                <ul className="list-disc pl-5 space-y-0.5">
                  {criteria.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </div>
            )}
            <p className="text-sm font-bold pt-1">
              Quantos alunos da turma conseguiram?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  { value: 3, label: 'Quase todos' },
                  { value: 2, label: 'Cerca de metade' },
                  { value: 1, label: 'Poucos' },
                ] as const
              ).map((opt) => {
                const active = quickCheck === opt.value;
                const meta = LEVEL_META[opt.value];
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setQuickCheck(active ? 0 : opt.value)}
                    aria-pressed={active}
                    className="min-h-[44px] px-3 py-2 rounded-xl border hc-border text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active ? meta.bgVar : 'var(--surface)',
                      borderColor: active ? meta.colorVar : 'var(--line)',
                      color: active ? meta.colorVar : 'var(--ink)',
                    }}
                  >
                    <span aria-hidden="true">{meta.symbol}</span>
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* How did it go */}
          <fieldset className="space-y-2">
            <legend className="text-sm font-bold">Como foi a aula?</legend>
            <div className="flex flex-wrap gap-2">
              {RATING_OPTIONS.map((opt) => {
                const active = rating === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setRating(active ? '' : opt)}
                    aria-pressed={active}
                    className="min-h-[44px] px-4 py-2 rounded-xl border hc-border text-sm font-bold cursor-pointer transition-colors whitespace-nowrap"
                    style={{
                      backgroundColor: active ? 'var(--ink)' : 'var(--surface-alt)',
                      color: active ? 'var(--bg)' : 'var(--ink)',
                      borderColor: active ? 'var(--ink)' : 'var(--line)',
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Individual student observation (1-tap direct selection!) */}
          <fieldset className="space-y-3 pt-2 border-t" style={{ borderColor: 'var(--line)' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <legend className="font-display font-bold text-base">
                Observação individual (opcional)
              </legend>
              {activeClass && activeClass.students.length > 0 && (
                <span className="text-sm tabular-nums" style={{ color: 'var(--muted)' }}>
                  <strong style={{ color: 'var(--ink)' }}>{observedCount}</strong> de{' '}
                  {activeClass.students.length} observados
                </span>
              )}
            </div>
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              Toque diretamente no nível observado. Toque novamente no botão selecionado para limpar.
              Use códigos (ex.: A01, A02) para proteger a identidade das crianças.
            </p>

            {/* Legend dual-coding reminder */}
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold">
              {([1, 2, 3] as const).map((lv) => (
                <span key={lv} style={{ color: LEVEL_META[lv].colorVar }}>
                  <span aria-hidden="true">{LEVEL_META[lv].symbol}</span> {LEVEL_META[lv].label}
                </span>
              ))}
            </div>

            {activeClass ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2">
                  <div className="relative">
                    <label htmlFor="quick-student" className="sr-only">
                      Adicionar código de aluno à turma ativa
                    </label>
                    <input
                      id="quick-student"
                      type="text"
                      value={newStudentCode}
                      onChange={(e) => setNewStudentCode(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleQuickAddStudent();
                        }
                      }}
                      placeholder="Novo código, ex.: A11"
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl border hc-border text-sm"
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: 'var(--line)',
                        color: 'var(--ink)',
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleQuickAddStudent}
                    className="min-h-[44px] px-4 rounded-xl border hc-border text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: 'var(--surface-alt)',
                      borderColor: 'var(--line)',
                      color: 'var(--ink)',
                    }}
                  >
                    <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Incluir código
                  </button>
                </div>

                {activeClass.students.length > 0 && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => applyAll(3)}
                          className="min-h-[38px] px-2.5 rounded-lg border hc-border text-xs font-bold cursor-pointer"
                          style={{ borderColor: 'var(--line)', color: 'var(--lv-3)' }}
                        >
                          Todos: ■ Autonomia
                        </button>
                        <button
                          type="button"
                          onClick={() => applyAll(2)}
                          className="min-h-[38px] px-2.5 rounded-lg border hc-border text-xs font-bold cursor-pointer"
                          style={{ borderColor: 'var(--line)', color: 'var(--lv-2)' }}
                        >
                          Todos: ● Apoio
                        </button>
                        <button
                          type="button"
                          onClick={() => applyAll(1)}
                          className="min-h-[38px] px-2.5 rounded-lg border hc-border text-xs font-bold cursor-pointer"
                          style={{ borderColor: 'var(--line)', color: 'var(--lv-1)' }}
                        >
                          Todos: ▲ Ajuda
                        </button>
                        {observedCount > 0 && (
                          <button
                            type="button"
                            onClick={() => applyAll(0)}
                            className="min-h-[38px] px-2.5 rounded-lg border hc-border text-xs font-bold cursor-pointer"
                            style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
                          >
                            Limpar
                          </button>
                        )}
                      </div>

                      {activeClass.students.length > 6 && (
                        <div className="relative flex-1 min-w-[160px] max-w-[220px]">
                          <label htmlFor="filter-student" className="sr-only">
                            Filtrar aluno por código
                          </label>
                          <Search
                            className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                            style={{ color: 'var(--muted)' }}
                            aria-hidden="true"
                          />
                          <input
                            id="filter-student"
                            type="search"
                            value={studentQuery}
                            onChange={(e) => setStudentQuery(e.target.value)}
                            placeholder="Filtrar código..."
                            className="w-full min-h-[38px] pl-8 pr-2.5 rounded-lg border hc-border text-xs"
                            style={{
                              backgroundColor: 'var(--bg)',
                              borderColor: 'var(--line)',
                              color: 'var(--ink)',
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <div
                      className="divide-y rounded-xl border hc-border overflow-hidden"
                      style={{ borderColor: 'var(--line)' }}
                    >
                      {filteredStudents.map((code) => {
                        const current = observations[code];
                        return (
                          <div
                            key={code}
                            className="p-2.5 sm:px-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            style={{ backgroundColor: 'var(--bg)' }}
                          >
                            <span className="font-mono font-bold text-sm tabular-nums min-w-[56px]">
                              {code}
                            </span>
                            <div
                              role="group"
                              aria-label={`Nível de ${code}`}
                              className="grid grid-cols-3 gap-1.5 sm:w-[320px]"
                            >
                              {([1, 2, 3] as const).map((lv) => {
                                const meta = LEVEL_META[lv];
                                const active = current === lv;
                                return (
                                  <button
                                    key={lv}
                                    type="button"
                                    onClick={() => toggleStudentLevel(code, lv)}
                                    aria-pressed={active}
                                    aria-label={`${code}: ${meta.label}`}
                                    className="min-h-[44px] px-2 rounded-lg border hc-border text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                                    style={{
                                      backgroundColor: active
                                        ? meta.bgVar
                                        : 'var(--surface)',
                                      borderColor: active
                                        ? meta.colorVar
                                        : 'var(--line)',
                                      color: active
                                        ? meta.colorVar
                                        : 'var(--ink)',
                                    }}
                                  >
                                    <span aria-hidden="true">{meta.symbol}</span>
                                    <span>{meta.short}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </>
            ) : (
              <p className="text-sm rounded-xl p-3 border border-dashed hc-border" style={{ color: 'var(--muted)', borderColor: 'var(--line)' }}>
                Nenhuma turma selecionada. Crie uma turma na aba Turmas ou carregue a turma de exemplo para testar a observação individual.
              </p>
            )}
          </fieldset>

          <div>
            <label htmlFor="reg-notes" className="block text-sm font-bold mb-1.5">
              Observações gerais da aula (opcional)
            </label>
            <textarea
              id="reg-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="O que funcionou, que adaptação foi útil, o que repetiria..."
              className="w-full px-3 py-2.5 rounded-xl border hc-border"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
            />
            <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
              Não escreva nomes completos de crianças. Os dados ficam salvos apenas neste aparelho.
            </p>
          </div>

          <div
            className="sticky bottom-[64px] md:bottom-4 z-20 -mx-2 sm:mx-0 px-4 py-3 rounded-2xl border hc-border shadow-md flex flex-wrap items-center justify-between gap-3"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--line)',
            }}
          >
            <div className="text-sm tabular-nums min-w-0">
              {activeClass && activeClass.students.length > 0 ? (
                <span>
                  <strong style={{ color: 'var(--ink)' }}>{observedCount}</strong> de{' '}
                  {activeClass.students.length} observado(s)
                </span>
              ) : (
                <span className="truncate block" style={{ color: 'var(--muted)' }}>
                  {selectedActivity?.t ?? 'Pronto para salvar'}
                </span>
              )}
            </div>
            <button
              type="submit"
              className="min-h-[46px] px-6 rounded-xl font-bold text-sm sm:text-base cursor-pointer hover:opacity-90 transition-opacity shrink-0 whitespace-nowrap"
              style={{
                backgroundColor: 'var(--brand)',
                color: 'var(--brand-ink)',
              }}
            >
              Salvar registro
            </button>
          </div>
        </form>

        {/* Saved history sidebar */}
        <aside className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold">
              Registros salvos ({records.length})
            </h3>
            {records.length > 0 && (
              <button
                type="button"
                onClick={copyRecordsText}
                className="min-h-[38px] px-3 rounded-lg border hc-border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                style={{
                  borderColor: 'var(--line)',
                  backgroundColor: 'var(--surface)',
                  color: 'var(--ink)',
                }}
              >
                <ClipboardCopy className="w-3.5 h-3.5" aria-hidden="true" />
                Copiar
              </button>
            )}
          </div>

          {records.length === 0 ? (
            <div
              className="rounded-2xl border border-dashed hc-border p-6 text-sm"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--line)',
                color: 'var(--muted)',
              }}
            >
              Nenhum registro salvo ainda. Após aplicar uma atividade, preencha o formulário ao lado para acompanhar a turma.
            </div>
          ) : (
            <div className="space-y-3">
              {records.map((r) => {
                const step = computeSuggestedStep(r);
                const obsCount = Object.keys(r.observations).length;
                return (
                  <article
                    key={r.uid}
                    className="rounded-2xl border hc-border p-4 space-y-2"
                    style={{
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--line)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="font-display font-bold text-base leading-snug">
                          {r.title}
                        </h4>
                        <p className="text-xs mt-0.5 tabular-nums" style={{ color: 'var(--muted)' }}>
                          {formatDateBR(r.date)} · {r.className || 'sem turma'}
                          {r.rating ? ` · ${r.rating}` : ''}
                          {obsCount > 0 ? ` · ${obsCount} aluno(s)` : ''}
                        </p>
                      </div>
                      {confirmDelUid === r.uid ? (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteRecord(r.uid);
                              setConfirmDelUid(null);
                            }}
                            className="min-h-[36px] px-2.5 rounded-lg text-xs font-bold cursor-pointer"
                            style={{ backgroundColor: 'var(--danger)', color: '#fff' }}
                          >
                            Excluir
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelUid(null)}
                            className="min-h-[36px] px-2 text-xs font-bold cursor-pointer"
                            style={{ color: 'var(--muted)' }}
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDelUid(r.uid)}
                          aria-label={`Excluir registro de ${r.title}`}
                          className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg shrink-0 cursor-pointer hover:opacity-80"
                          style={{ color: 'var(--danger)' }}
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    {r.notes && <p className="text-sm">{r.notes}</p>}
                    {step !== 0 && (
                      <p
                        className="text-xs rounded-lg p-2.5"
                        style={{
                          backgroundColor: LEVEL_META[step].bgVar,
                          color: LEVEL_META[step].colorVar,
                        }}
                      >
                        <strong>
                          <span aria-hidden="true">{LEVEL_META[step].symbol}</span> Próximo passo:
                        </strong>{' '}
                        {LEVEL_META[step].suggestion}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
