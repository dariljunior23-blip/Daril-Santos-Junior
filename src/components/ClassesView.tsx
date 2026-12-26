import { useRef, useState } from 'react';
import {
  Download,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { LEVEL_META, MOTOR_COMPONENTS } from '../data/activities';
import {
  Classroom,
  downloadFile,
  escapeCSV,
  LessonRecord,
} from '../types/app';

interface ClassesViewProps {
  classrooms: Classroom[];
  activeClassId: number;
  onSelectClassId: (id: number) => void;
  records: LessonRecord[];
  onCreateClass: (name: string) => void;
  onDeleteClass: (id: number) => void;
  onAddStudentsBulk: (classId: number, codes: string[]) => void;
  onRemoveStudent: (classId: number, code: string) => void;
  onUpdateParams: (classId: number, goalPercent: number, plannedLessons: number) => void;
  onImportCSV: (rows: { className: string; student: string }[]) => void;
  onLoadDemo: () => void;
  onEraseAll: () => void;
}

export function ClassesView({
  classrooms,
  activeClassId,
  onSelectClassId,
  records,
  onCreateClass,
  onDeleteClass,
  onAddStudentsBulk,
  onRemoveStudent,
  onUpdateParams,
  onImportCSV,
  onLoadDemo,
  onEraseAll,
}: ClassesViewProps) {
  const [newClassName, setNewClassName] = useState('');
  const [bulkText, setBulkText] = useState('');
  const [confirmDeleteClass, setConfirmDeleteClass] = useState(false);
  const [confirmEraseAll, setConfirmEraseAll] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const activeClass = classrooms.find((c) => c.id === activeClassId) ?? null;

  const [goalInput, setGoalInput] = useState<string>('');
  const [plannedInput, setPlannedInput] = useState<string>('');

  const displayedGoal =
    goalInput !== '' ? goalInput : String(activeClass?.goalPercent ?? 70);
  const displayedPlanned =
    plannedInput !== '' ? plannedInput : String(activeClass?.plannedLessons ?? 4);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newClassName.trim();
    if (!trimmed) return;
    onCreateClass(trimmed);
    setNewClassName('');
    setGoalInput('');
    setPlannedInput('');
  };

  const handleAddBulk = () => {
    if (!activeClass) return;
    const codes = bulkText
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!codes.length) return;
    onAddStudentsBulk(activeClass.id, codes);
    setBulkText('');
  };

  const handleDownloadTemplate = () => {
    const csv = ['Turma;Aluno', '2º A;A01', '2º A;A02', '3º B;B01'].join('\r\n');
    downloadFile('\uFEFF' + csv, 'modelo-turmas-alunos.csv', 'text/csv;charset=utf-8');
  };

  const handleExportClasses = () => {
    const rows = ['Turma;Aluno'];
    for (const c of classrooms) {
      if (c.students.length === 0) {
        rows.push(`${escapeCSV(c.name)};`);
      } else {
        for (const s of c.students) {
          rows.push(`${escapeCSV(c.name)};${escapeCSV(s)}`);
        }
      }
    }
    downloadFile(
      '\uFEFF' + rows.join('\r\n'),
      'turmas-e-alunos.csv',
      'text/csv;charset=utf-8'
    );
  };

  const handleExportPerformance = () => {
    const rows = ['Data;Turma;Aluno;Componente;Atividade;Nivel'];
    for (const r of records) {
      for (const [s, lv] of Object.entries(r.observations)) {
        rows.push(
          [
            escapeCSV(r.date),
            escapeCSV(r.className),
            escapeCSV(s),
            escapeCSV(MOTOR_COMPONENTS[r.component]?.label ?? r.component),
            escapeCSV(r.title),
            escapeCSV(LEVEL_META[lv]?.label ?? lv),
          ].join(';')
        );
      }
    }
    downloadFile(
      '\uFEFF' + rows.join('\r\n'),
      'desempenho-movimento-em-foco.csv',
      'text/csv;charset=utf-8'
    );
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text
      .replace(/^\uFEFF/, '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const parsed: { className: string; student: string }[] = [];
    for (let i = 0; i < lines.length; i++) {
      const sep = lines[i].includes(';') ? ';' : ',';
      const parts = lines[i].split(sep).map((p) => p.replace(/^"|"$/g, '').trim());
      if (i === 0 && /turma/i.test(parts[0])) continue;
      if (parts[0] && parts[1]) {
        parsed.push({ className: parts[0], student: parts[1] });
      }
    }
    if (parsed.length > 0) {
      onImportCSV(parsed);
    }
    e.target.value = '';
  };

  return (
    <section aria-labelledby="classes-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2
            id="classes-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight"
          >
            Turmas e planilhas
          </h2>
          <p className="text-sm sm:text-base mt-1" style={{ color: 'var(--muted)' }}>
            Gerencie turmas, códigos de estudantes e metas — com importação/exportação CSV que funciona 100% offline.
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
        <div className="space-y-6">
          {/* Create / select class */}
          <div
            className="rounded-2xl border hc-border p-5 space-y-4"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--line)',
            }}
          >
            <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-2.5">
              <div className="flex-1">
                <label htmlFor="new-class-name" className="sr-only">
                  Nome da nova turma
                </label>
                <input
                  id="new-class-name"
                  type="text"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="Nome da nova turma (ex.: 2º ano A)"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border hc-border"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--line)',
                    color: 'var(--ink)',
                  }}
                />
              </div>
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--brand)',
                  color: 'var(--brand-ink)',
                }}
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                Criar turma
              </button>
            </form>

            {classrooms.length > 0 && (
              <div
                role="group"
                aria-label="Selecionar turma ativa"
                className="flex flex-wrap gap-2 pt-1"
              >
                {classrooms.map((c) => {
                  const active = c.id === activeClass?.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        onSelectClassId(c.id);
                        setConfirmDeleteClass(false);
                        setGoalInput('');
                        setPlannedInput('');
                      }}
                      aria-pressed={active}
                      className="min-h-[42px] px-4 rounded-xl border hc-border text-sm font-bold tabular-nums cursor-pointer whitespace-nowrap"
                      style={{
                        backgroundColor: active ? 'var(--ink)' : 'var(--surface-alt)',
                        color: active ? 'var(--bg)' : 'var(--ink)',
                        borderColor: active ? 'var(--ink)' : 'var(--line)',
                      }}
                    >
                      {c.name} ({c.students.length})
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active class management */}
          {activeClass && (
            <div
              className="rounded-2xl border hc-border p-5 space-y-5"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--line)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold">
                  Alunos de {activeClass.name} ({activeClass.students.length})
                </h3>
                {confirmDeleteClass ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteClass(activeClass.id);
                        setConfirmDeleteClass(false);
                      }}
                      className="min-h-[38px] px-3 rounded-lg text-xs font-bold cursor-pointer"
                      style={{ backgroundColor: 'var(--danger)', color: '#fff' }}
                    >
                      Confirmar exclusão
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteClass(false)}
                      className="min-h-[38px] px-2 text-xs font-bold cursor-pointer"
                      style={{ color: 'var(--muted)' }}
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteClass(true)}
                    className="min-h-[38px] px-3 rounded-lg border hc-border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    style={{ borderColor: 'var(--line)', color: 'var(--danger)' }}
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Excluir turma
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="bulk-students" className="block text-sm font-bold">
                  Adicionar códigos ou iniciais (um por linha ou separados por vírgula)
                </label>
                <textarea
                  id="bulk-students"
                  rows={3}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={'A01\nA02\nA03'}
                  className="w-full px-3 py-2 rounded-xl border hc-border font-mono text-sm"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--line)',
                    color: 'var(--ink)',
                  }}
                />
                <button
                  type="button"
                  onClick={handleAddBulk}
                  className="min-h-[44px] px-4 rounded-xl font-bold text-sm cursor-pointer"
                  style={{
                    backgroundColor: 'var(--brand)',
                    color: 'var(--brand-ink)',
                  }}
                >
                  Adicionar à turma
                </button>
              </div>

              {activeClass.students.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--muted)' }}>
                  Nenhum código cadastrado nesta turma ainda.
                </p>
              ) : (
                <ul
                  className="flex flex-wrap gap-2 pt-2 border-t"
                  style={{ borderColor: 'var(--line)' }}
                  aria-label="Lista de códigos da turma"
                >
                  {activeClass.students.map((s) => (
                    <li
                      key={s}
                      className="inline-flex items-center gap-1.5 pl-3 pr-1 py-1 rounded-lg border hc-border font-mono text-sm"
                      style={{
                        backgroundColor: 'var(--surface-alt)',
                        borderColor: 'var(--line)',
                      }}
                    >
                      <span>{s}</span>
                      <button
                        type="button"
                        onClick={() => onRemoveStudent(activeClass.id, s)}
                        aria-label={`Remover ${s} da turma`}
                        className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded-md cursor-pointer hover:opacity-80"
                        style={{ color: 'var(--danger)' }}
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {/* Parameters */}
              <div
                className="pt-4 border-t space-y-3"
                style={{ borderColor: 'var(--line)' }}
              >
                <h4 className="font-display font-bold text-base">
                  Parâmetros da turma
                </h4>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="param-goal" className="block text-sm font-bold mb-1">
                      Meta de autonomia (%)
                    </label>
                    <input
                      id="param-goal"
                      type="number"
                      min={1}
                      max={100}
                      value={displayedGoal}
                      onChange={(e) => setGoalInput(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl border hc-border tabular-nums"
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: 'var(--line)',
                        color: 'var(--ink)',
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor="param-planned" className="block text-sm font-bold mb-1">
                      Aulas previstas por componente
                    </label>
                    <input
                      id="param-planned"
                      type="number"
                      min={0}
                      max={60}
                      value={displayedPlanned}
                      onChange={(e) => setPlannedInput(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl border hc-border tabular-nums"
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: 'var(--line)',
                        color: 'var(--ink)',
                      }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateParams(
                      activeClass.id,
                      Math.min(100, Math.max(1, Number(displayedGoal) || 70)),
                      Math.max(0, Math.min(60, Number(displayedPlanned) || 0))
                    );
                    setGoalInput('');
                    setPlannedInput('');
                  }}
                  className="min-h-[44px] px-5 rounded-xl font-bold text-sm border hc-border cursor-pointer"
                  style={{
                    borderColor: 'var(--brand)',
                    color: 'var(--brand)',
                  }}
                >
                  Salvar parâmetros
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right rail: Offline CSV & Privacy */}
        <aside className="space-y-4">
          <div
            className="rounded-2xl border hc-border p-5 space-y-4"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--line)',
            }}
          >
            <div>
              <h3 className="font-display text-lg font-bold">
                Planilhas CSV (100% offline)
              </h3>
              <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
                Compatível com Excel e LibreOffice, sem depender de internet ou bibliotecas externas.
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full min-h-[44px] px-4 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: 'var(--brand)',
                  color: 'var(--brand-ink)',
                }}
              >
                <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                Importar planilha CSV
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleImportFile}
                className="hidden"
              />

              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="w-full min-h-[44px] px-4 rounded-xl border hc-border font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  borderColor: 'var(--line)',
                  backgroundColor: 'var(--surface-alt)',
                  color: 'var(--ink)',
                }}
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                Baixar modelo CSV
              </button>

              <button
                type="button"
                onClick={handleExportClasses}
                disabled={classrooms.length === 0}
                className="w-full min-h-[44px] px-4 rounded-xl border hc-border font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                style={{
                  borderColor: 'var(--line)',
                  color: 'var(--ink)',
                }}
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                Exportar turmas e alunos
              </button>

              <button
                type="button"
                onClick={handleExportPerformance}
                disabled={records.length === 0}
                className="w-full min-h-[44px] px-4 rounded-xl border hc-border font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                style={{
                  borderColor: 'var(--line)',
                  color: 'var(--ink)',
                }}
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                Exportar desempenho
              </button>
            </div>
          </div>

          <div
            className="rounded-2xl border hc-border p-5 space-y-3"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--line)',
            }}
          >
            <h3 className="font-display text-lg font-bold">Privacidade local</h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
              Todos os dados ficam armazenados exclusivamente no navegador deste aparelho. Nenhum dado de estudante é enviado para a internet.
            </p>
            {confirmEraseAll ? (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-bold" style={{ color: 'var(--danger)' }}>
                  Apagar todas as turmas, registros e atividades próprias?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onEraseAll();
                      setConfirmEraseAll(false);
                    }}
                    className="flex-1 min-h-[42px] rounded-xl text-sm font-bold cursor-pointer"
                    style={{ backgroundColor: 'var(--danger)', color: '#fff' }}
                  >
                    Confirmar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmEraseAll(false)}
                    className="flex-1 min-h-[42px] rounded-xl border hc-border text-sm font-bold cursor-pointer"
                    style={{ borderColor: 'var(--line)' }}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmEraseAll(true)}
                className="min-h-[42px] px-4 rounded-xl border hc-border text-sm font-bold cursor-pointer"
                style={{ borderColor: 'var(--line)', color: 'var(--danger)' }}
              >
                Apagar todos os dados locais
              </button>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
