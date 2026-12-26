import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  ClipboardList,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { AccessibilityDrawer } from './components/AccessibilityDrawer';
import { ActivitiesView } from './components/ActivitiesView';
import { ClassesView } from './components/ClassesView';
import { EvolutionView } from './components/EvolutionView';
import { HomeView } from './components/HomeView';
import { InfoModal } from './components/InfoModal';
import { PlanView } from './components/PlanView';
import { RegisterView } from './components/RegisterView';
import { Activity, BASE_ACTIVITIES, ComponentKey } from './data/activities';
import { buildExampleDataset } from './data/exampleData';
import {
  AccessibilityPrefs,
  Classroom,
  LessonRecord,
  TabKey,
  ToastMessage,
} from './types/app';

const STORAGE_KEYS = {
  prefs: 'mef_a11y_prefs_v2',
  customActivities: 'mef_custom_activities_v2',
  planIds: 'mef_plan_ids_v2',
  classrooms: 'mef_classrooms_v2',
  activeClassId: 'mef_active_class_id_v2',
  records: 'mef_records_v2',
};

const DEFAULT_PREFS: AccessibilityPrefs = {
  theme: 'light',
  highContrast: false,
  fontScale: 100,
  extraSpacing: false,
  reduceMotion: false,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export default function App() {
  const [tab, setTab] = useState<TabKey>('home');
  const [componentFilter, setComponentFilter] = useState<ComponentKey | ''>('');
  const [prefs, setPrefs] = useState<AccessibilityPrefs>(() =>
    readStorage<AccessibilityPrefs>(STORAGE_KEYS.prefs, DEFAULT_PREFS)
  );
  const [customActivities, setCustomActivities] = useState<Activity[]>(() =>
    readStorage<Activity[]>(STORAGE_KEYS.customActivities, [])
  );
  const [planIds, setPlanIds] = useState<number[]>(() =>
    readStorage<number[]>(STORAGE_KEYS.planIds, [])
  );
  const [classrooms, setClassrooms] = useState<Classroom[]>(() =>
    readStorage<Classroom[]>(STORAGE_KEYS.classrooms, [])
  );
  const [activeClassId, setActiveClassId] = useState<number>(() =>
    readStorage<number>(STORAGE_KEYS.activeClassId, 0)
  );
  const [records, setRecords] = useState<LessonRecord[]>(() =>
    readStorage<LessonRecord[]>(STORAGE_KEYS.records, [])
  );
  const [selectedActivityId, setSelectedActivityId] = useState<number>(1);

  const [a11yOpen, setA11yOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<{
    open: boolean;
    section: 'improvements' | 'about';
  }>({ open: false, section: 'improvements' });
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);

  const allActivities = useMemo(
    () => [...BASE_ACTIVITIES, ...customActivities],
    [customActivities]
  );

  // Persist changes
  useEffect(() => writeStorage(STORAGE_KEYS.prefs, prefs), [prefs]);
  useEffect(
    () => writeStorage(STORAGE_KEYS.customActivities, customActivities),
    [customActivities]
  );
  useEffect(() => writeStorage(STORAGE_KEYS.planIds, planIds), [planIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.classrooms, classrooms), [classrooms]);
  useEffect(
    () => writeStorage(STORAGE_KEYS.activeClassId, activeClassId),
    [activeClassId]
  );
  useEffect(() => writeStorage(STORAGE_KEYS.records, records), [records]);

  // Apply accessibility preferences on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', prefs.theme === 'dark');
    root.classList.toggle('high-contrast', prefs.highContrast);
    root.classList.toggle('reduce-motion', prefs.reduceMotion);
    root.style.setProperty('--app-font-size', `${(16 * prefs.fontScale) / 100}px`);
    root.style.setProperty('--app-line-height', prefs.extraSpacing ? '1.78' : '1.55');
    root.style.setProperty('--app-letter-spacing', prefs.extraSpacing ? '0.03em' : '0em');
  }, [prefs]);

  // Ensure activeClassId points to a valid classroom if any exist
  useEffect(() => {
    if (classrooms.length === 0 && activeClassId !== 0) {
      setActiveClassId(0);
    } else if (
      classrooms.length > 0 &&
      !classrooms.some((c) => c.id === activeClassId)
    ) {
      setActiveClassId(classrooms[0].id);
    }
  }, [classrooms, activeClassId]);

  const showToast = useCallback(
    (text: string, undo?: { label: string; action: () => void }) => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      setToast({
        id: Date.now(),
        text,
        undoLabel: undo?.label,
        onUndo: undo?.action,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, undo ? 5000 : 2400);
    },
    []
  );

  const navigate = (next: TabKey) => {
    setTab(next);
    window.scrollTo({ top: 0, behavior: prefs.reduceMotion ? 'auto' : 'smooth' });
  };

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(label);
      } catch {
        showToast('Não foi possível copiar automaticamente.');
      }
      ta.remove();
    }
  };

  const handleTogglePlan = (id: number) => {
    setPlanIds((prev) => {
      if (prev.includes(id)) {
        showToast('Atividade removida do plano', {
          label: 'Desfazer',
          action: () => setPlanIds((cur) => (cur.includes(id) ? cur : [...cur, id])),
        });
        return prev.filter((x) => x !== id);
      }
      showToast('Adicionada ao plano de aula');
      return [...prev, id];
    });
  };

  const handleMovePlan = (index: number, direction: -1 | 1) => {
    setPlanIds((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const handleClearPlan = () => {
    const previous = [...planIds];
    setPlanIds([]);
    showToast('Plano limpo', {
      label: 'Desfazer',
      action: () => setPlanIds(previous),
    });
  };

  const handleAddActivity = (activity: Activity) => {
    setCustomActivities((prev) => [...prev, activity]);
    showToast('Atividade própria salva');
  };

  const handleDeleteActivity = (id: number) => {
    const removed = customActivities.find((a) => a.id === id);
    const wasInPlan = planIds.includes(id);
    setCustomActivities((prev) => prev.filter((a) => a.id !== id));
    setPlanIds((prev) => prev.filter((x) => x !== id));
    if (removed) {
      showToast('Atividade excluída', {
        label: 'Desfazer',
        action: () => {
          setCustomActivities((cur) => [...cur, removed]);
          if (wasInPlan) setPlanIds((cur) => [...cur, id]);
        },
      });
    }
  };

  const handleSaveRecord = (record: LessonRecord) => {
    setRecords((prev) => [record, ...prev]);
    showToast('Registro salvo com sucesso');
  };

  const handleDeleteRecord = (uid: string) => {
    const removed = records.find((r) => r.uid === uid);
    setRecords((prev) => prev.filter((r) => r.uid !== uid));
    if (removed) {
      showToast('Registro excluído', {
        label: 'Desfazer',
        action: () => setRecords((cur) => [removed, ...cur]),
      });
    }
  };

  const handleCreateClass = (name: string) => {
    const newClass: Classroom = {
      id: Date.now(),
      name,
      students: [],
      goalPercent: 70,
      plannedLessons: 4,
    };
    setClassrooms((prev) => [...prev, newClass]);
    setActiveClassId(newClass.id);
    showToast(`Turma "${name}" criada`);
  };

  const handleDeleteClass = (id: number) => {
    const removed = classrooms.find((c) => c.id === id);
    setClassrooms((prev) => prev.filter((c) => c.id !== id));
    if (removed) {
      showToast(`Turma "${removed.name}" excluída`, {
        label: 'Desfazer',
        action: () => {
          setClassrooms((cur) => [...cur, removed]);
          setActiveClassId(removed.id);
        },
      });
    }
  };

  const handleAddStudent = (classId: number, code: string) => {
    setClassrooms((prev) =>
      prev.map((c) => {
        if (c.id !== classId) return c;
        if (c.students.includes(code)) return c;
        return { ...c, students: [...c.students, code] };
      })
    );
    showToast(`Código ${code} incluído`);
  };

  const handleAddStudentsBulk = (classId: number, codes: string[]) => {
    let added = 0;
    setClassrooms((prev) =>
      prev.map((c) => {
        if (c.id !== classId) return c;
        const set = new Set(c.students);
        for (const code of codes) {
          if (!set.has(code)) {
            set.add(code);
            added += 1;
          }
        }
        return { ...c, students: Array.from(set) };
      })
    );
    showToast(`${added} código(s) adicionado(s)`);
  };

  const handleRemoveStudent = (classId: number, code: string) => {
    setClassrooms((prev) =>
      prev.map((c) =>
        c.id === classId
          ? { ...c, students: c.students.filter((s) => s !== code) }
          : c
      )
    );
    showToast(`Código ${code} removido`, {
      label: 'Desfazer',
      action: () => {
        setClassrooms((prev) =>
          prev.map((c) =>
            c.id === classId && !c.students.includes(code)
              ? { ...c, students: [...c.students, code] }
              : c
          )
        );
      },
    });
  };

  const handleUpdateParams = (
    classId: number,
    goalPercent: number,
    plannedLessons: number
  ) => {
    setClassrooms((prev) =>
      prev.map((c) =>
        c.id === classId ? { ...c, goalPercent, plannedLessons } : c
      )
    );
    showToast('Parâmetros da turma atualizados');
  };

  const handleImportCSV = (rows: { className: string; student: string }[]) => {
    let added = 0;
    setClassrooms((prev) => {
      const next = prev.map((c) => ({ ...c, students: [...c.students] }));
      for (const row of rows) {
        let cls = next.find(
          (c) => c.name.toLowerCase() === row.className.toLowerCase()
        );
        if (!cls) {
          cls = {
            id: Date.now() + Math.floor(Math.random() * 10000),
            name: row.className,
            students: [],
            goalPercent: 70,
            plannedLessons: 4,
          };
          next.push(cls);
        }
        if (!cls.students.includes(row.student)) {
          cls.students.push(row.student);
          added += 1;
        }
      }
      return next;
    });
    showToast(`${added} aluno(s) importado(s) da planilha CSV`);
  };

  const handleLoadDemo = () => {
    const demo = buildExampleDataset();
    setClassrooms(demo.classrooms);
    setActiveClassId(demo.classrooms[0].id);
    setRecords(demo.records);
    setPlanIds((prev) => (prev.length > 0 ? prev : demo.planIds));
    showToast('Turma e registros de exemplo carregados');
  };

  const handleExportBackup = () =>
    JSON.stringify(
      {
        version: 2,
        exportedAt: new Date().toISOString(),
        classrooms,
        records,
        planIds,
        customActivities,
      },
      null,
      2
    );

  const handleImportBackup = (raw: string) => {
    try {
      const data = JSON.parse(raw);
      if (Array.isArray(data.classrooms)) setClassrooms(data.classrooms);
      if (Array.isArray(data.records)) setRecords(data.records);
      if (Array.isArray(data.planIds)) setPlanIds(data.planIds);
      if (Array.isArray(data.customActivities)) {
        setCustomActivities(data.customActivities);
      }
      showToast('Backup restaurado com sucesso');
    } catch {
      showToast('Arquivo ou texto de backup inválido.');
    }
  };

  const handleEraseAll = () => {
    setClassrooms([]);
    setRecords([]);
    setPlanIds([]);
    setCustomActivities([]);
    setActiveClassId(0);
    showToast('Todos os dados locais foram apagados');
  };

  const navItems: {
    key: TabKey;
    label: string;
    mobileLabel: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: 'a',
      label: 'Atividades',
      mobileLabel: 'Atividades',
      icon: <ClipboardList className="w-5 h-5" aria-hidden="true" />,
    },
    {
      key: 'p',
      label: planIds.length ? `Plano (${planIds.length})` : 'Plano',
      mobileLabel: planIds.length ? `Plano (${planIds.length})` : 'Plano',
      icon: <BookOpen className="w-5 h-5" aria-hidden="true" />,
    },
    {
      key: 'r',
      label: 'Registro',
      mobileLabel: 'Registro',
      icon: <ClipboardCheck className="w-5 h-5" aria-hidden="true" />,
    },
    {
      key: 'e',
      label: 'Evolução',
      mobileLabel: 'Evolução',
      icon: <BarChart3 className="w-5 h-5" aria-hidden="true" />,
    },
    {
      key: 't',
      label: 'Turmas',
      mobileLabel: 'Turmas',
      icon: <Users className="w-5 h-5" aria-hidden="true" />,
    },
  ];

  const isDark = prefs.theme === 'dark';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Skip Navigation Link (WCAG 2.4.1 Bypass Blocks) */}
      <a
        href="#conteudo-principal"
        onClick={(e) => {
          e.preventDefault();
          mainRef.current?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2.5 focus:rounded-xl focus:font-bold focus:shadow-lg"
        style={{
          backgroundColor: 'var(--brand)',
          color: 'var(--brand-ink)',
        }}
      >
        Ir para o conteúdo principal
      </a>

      {/* Clean 3-Zone Top Bar */}
      <header
        className="sticky top-0 z-30 border-b hc-border"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--line)',
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            aria-current={tab === 'home' ? 'page' : undefined}
            title="Ir para a página inicial"
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
            style={{ color: 'var(--brand)' }}
          >
            Movimento em Foco
          </button>

          {/* Zone 2: Desktop Single-Line Nav Links */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-6 text-sm font-bold"
          >
            {navItems.map((item) => {
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigate(item.key)}
                  aria-current={active ? 'page' : undefined}
                  className="relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  style={{ color: active ? 'var(--ink)' : 'var(--muted)' }}
                >
                  {item.label}
                  {active && (
                    <span
                      className="block absolute left-0 right-0 -bottom-[19px] h-[3px]"
                      style={{ backgroundColor: 'var(--accent)' }}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Utility Action */}
          <button
            type="button"
            onClick={() => setA11yOpen(true)}
            className="min-h-[40px] px-3.5 rounded-xl border hc-border inline-flex items-center gap-2 text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            style={{
              backgroundColor: 'var(--surface-alt)',
              borderColor: 'var(--line)',
              color: 'var(--ink)',
            }}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Acessibilidade</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main
        id="conteudo-principal"
        ref={mainRef}
        tabIndex={-1}
        className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-28 md:pb-12 focus:outline-none"
      >
        {/* Quiet contextual strip on inner tabs only */}
        {tab !== 'home' && (
          <div
            className="no-print flex flex-wrap items-center justify-between gap-2 pb-5 mb-6 border-b text-sm"
            style={{ borderColor: 'var(--line)' }}
          >
            <button
              type="button"
              onClick={() => navigate('home')}
              className="font-bold cursor-pointer hover:underline whitespace-nowrap"
              style={{ color: 'var(--muted)' }}
            >
              ← Início
            </button>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  setInfoModal({ open: true, section: 'improvements' })
                }
                className="font-bold cursor-pointer hover:underline whitespace-nowrap"
                style={{ color: 'var(--brand)' }}
              >
                Ver melhorias aplicadas
              </button>
              <button
                type="button"
                onClick={() => setInfoModal({ open: true, section: 'about' })}
                className="font-bold cursor-pointer hover:underline whitespace-nowrap"
                style={{ color: 'var(--muted)' }}
              >
                Sobre
              </button>
            </div>
          </div>
        )}

        {tab === 'home' && (
          <HomeView
            activities={allActivities}
            planIds={planIds}
            classrooms={classrooms}
            activeClassId={activeClassId}
            records={records}
            isDark={isDark}
            onNavigate={navigate}
            onOpenComponent={(comp) => {
              setComponentFilter(comp);
              navigate('a');
            }}
            onGoRegister={(id) => {
              if (id) setSelectedActivityId(id);
              navigate('r');
            }}
            onLoadDemo={handleLoadDemo}
            onOpenInfo={(section) => setInfoModal({ open: true, section })}
          />
        )}

        {tab === 'a' && (
          <ActivitiesView
            activities={allActivities}
            planIds={planIds}
            isDark={isDark}
            componentFilter={componentFilter}
            onChangeComponentFilter={setComponentFilter}
            onTogglePlan={handleTogglePlan}
            onGoRegister={(id) => {
              setSelectedActivityId(id);
              navigate('r');
            }}
            onAddActivity={handleAddActivity}
            onDeleteActivity={handleDeleteActivity}
          />
        )}

        {tab === 'p' && (
          <PlanView
            activities={allActivities}
            planIds={planIds}
            isDark={isDark}
            onMove={handleMovePlan}
            onRemove={handleTogglePlan}
            onClear={handleClearPlan}
            onCopy={handleCopy}
            onBrowseActivities={() => navigate('a')}
            onGoRegister={(id) => {
              setSelectedActivityId(id);
              navigate('r');
            }}
          />
        )}

        {tab === 'r' && (
          <RegisterView
            activities={allActivities}
            selectedActivityId={selectedActivityId}
            onSelectActivityId={setSelectedActivityId}
            classrooms={classrooms}
            activeClassId={activeClassId}
            onSelectClassId={setActiveClassId}
            records={records}
            onSaveRecord={handleSaveRecord}
            onDeleteRecord={handleDeleteRecord}
            onAddStudent={handleAddStudent}
            onLoadDemo={handleLoadDemo}
            onGoClasses={() => navigate('t')}
            onCopy={handleCopy}
          />
        )}

        {tab === 'e' && (
          <EvolutionView
            classrooms={classrooms}
            activeClassId={activeClassId}
            onSelectClassId={setActiveClassId}
            records={records}
            isDark={isDark}
            onLoadDemo={handleLoadDemo}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onCopy={handleCopy}
          />
        )}

        {tab === 't' && (
          <ClassesView
            classrooms={classrooms}
            activeClassId={activeClassId}
            onSelectClassId={setActiveClassId}
            records={records}
            onCreateClass={handleCreateClass}
            onDeleteClass={handleDeleteClass}
            onAddStudentsBulk={handleAddStudentsBulk}
            onRemoveStudent={handleRemoveStudent}
            onUpdateParams={handleUpdateParams}
            onImportCSV={handleImportCSV}
            onLoadDemo={handleLoadDemo}
            onEraseAll={handleEraseAll}
          />
        )}
      </main>

      {/* Quiet Desktop Footer */}
      <footer
        className="hidden md:block no-print border-t py-6 text-sm"
        style={{
          borderColor: 'var(--line)',
          color: 'var(--muted)',
        }}
      >
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-between gap-4">
          <p>
            Movimento em Foco · Autor: Daril dos Santos Junior · Orientador: Prof. Dr. Rafael Campos Veloso
          </p>
          <p>Dados salvos localmente neste aparelho · Sem diagnóstico clínico</p>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (<= 15% viewport height with top bar) */}
      <nav
        aria-label="Navegação principal"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t hc-border grid grid-cols-5"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--line)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
      >
        {navItems.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => navigate(item.key)}
              aria-current={active ? 'page' : undefined}
              className="min-h-[56px] px-1 py-1.5 flex flex-col items-center justify-center gap-0.5 cursor-pointer border-t-[3px] transition-colors"
              style={{
                borderTopColor: active ? 'var(--accent)' : 'transparent',
                color: active ? 'var(--ink)' : 'var(--muted)',
              }}
            >
              {item.icon}
              <span className="text-[11px] font-bold leading-none whitespace-nowrap">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Accessible Live Region Toast with Undo */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="fixed left-1/2 -translate-x-1/2 bottom-20 md:bottom-6 z-40 px-4 w-full max-w-md pointer-events-none"
      >
        {toast && (
          <div
            className="pointer-events-auto rounded-xl px-4 py-3 shadow-lg flex items-center justify-between gap-4 text-sm font-bold border"
            style={{
              backgroundColor: 'var(--ink)',
              color: 'var(--bg)',
              borderColor: 'var(--line)',
            }}
          >
            <span>{toast.text}</span>
            {toast.undoLabel && toast.onUndo && (
              <button
                type="button"
                onClick={() => {
                  toast.onUndo?.();
                  setToast(null);
                }}
                className="underline cursor-pointer shrink-0 min-h-[32px] px-1"
                style={{ color: 'var(--accent)' }}
              >
                {toast.undoLabel}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Accessibility Preferences Modal */}
      <AccessibilityDrawer
        open={a11yOpen}
        onClose={() => setA11yOpen(false)}
        prefs={prefs}
        onChange={setPrefs}
        onReset={() => setPrefs(DEFAULT_PREFS)}
      />

      {/* Improvements Comparison & About ProEF Modal */}
      <InfoModal
        open={infoModal.open}
        initialSection={infoModal.section}
        onClose={() => setInfoModal((prev) => ({ ...prev, open: false }))}
        onLoadDemo={handleLoadDemo}
        hasDemoOrData={classrooms.length > 0 || records.length > 0}
      />
    </div>
  );
}
