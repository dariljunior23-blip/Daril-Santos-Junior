import { useMemo, useState } from 'react';
import {
  BookmarkCheck,
  ChevronRight,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  Activity,
  COMPONENT_LIST,
  ComponentKey,
  formatYears,
  MOTOR_COMPONENTS,
  THEMATIC_UNITS,
  ThematicUnit,
  YEAR_OPTIONS,
} from '../data/activities';
import { ActivityDrawer } from './ActivityDrawer';
import { ComponentIcon } from './ComponentIcon';
import { Modal } from './Modal';

interface ActivitiesViewProps {
  activities: Activity[];
  planIds: number[];
  isDark: boolean;
  componentFilter: ComponentKey | '';
  onChangeComponentFilter: (c: ComponentKey | '') => void;
  onTogglePlan: (id: number) => void;
  onGoRegister: (id: number) => void;
  onAddActivity: (activity: Activity) => void;
  onDeleteActivity: (id: number) => void;
}

export function ActivitiesView({
  activities,
  planIds,
  isDark,
  componentFilter,
  onChangeComponentFilter,
  onTogglePlan,
  onGoRegister,
  onAddActivity,
  onDeleteActivity,
}: ActivitiesViewProps) {
  const [query, setQuery] = useState('');
  const [unitFilter, setUnitFilter] = useState<ThematicUnit | ''>('');
  const [yearFilter, setYearFilter] = useState<number | ''>('');
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [drawerActivityId, setDrawerActivityId] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  // Create form state
  const [newTitle, setNewTitle] = useState('');
  const [newComp, setNewComp] = useState<ComponentKey>('eq');
  const [newUnit, setNewUnit] = useState<ThematicUnit>('Brincadeiras e jogos');
  const [newYearIdx, setNewYearIdx] = useState(0);
  const [newTime, setNewTime] = useState(15);
  const [newObj, setNewObj] = useState('');
  const [newMat, setNewMat] = useState('');
  const [newSteps, setNewSteps] = useState('');
  const [newVar, setNewVar] = useState('');
  const [newTalk, setNewTalk] = useState('');
  const [newCriteria, setNewCriteria] = useState('');
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activities.filter((a) => {
      if (componentFilter && a.c !== componentFilter) return false;
      if (unitFilter && a.u !== unitFilter) return false;
      if (yearFilter && !a.a.includes(yearFilter)) return false;
      if (q) {
        const hay = `${a.t} ${a.o} ${a.m} ${MOTOR_COMPONENTS[a.c].label} ${a.u}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activities, query, componentFilter, unitFilter, yearFilter]);

  const secondaryFilterCount = (unitFilter ? 1 : 0) + (yearFilter ? 1 : 0);
  const hasFilters = Boolean(query || componentFilter || secondaryFilterCount > 0);

  const drawerIndex =
    drawerActivityId === null
      ? -1
      : filtered.findIndex((a) => a.id === drawerActivityId);
  const drawerActivity =
    drawerIndex >= 0
      ? filtered[drawerIndex]
      : drawerActivityId !== null
        ? activities.find((a) => a.id === drawerActivityId) ?? null
        : null;

  const clearFilters = () => {
    setQuery('');
    onChangeComponentFilter('');
    setUnitFilter('');
    setYearFilter('');
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const steps = newSteps
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!newTitle.trim() || steps.length === 0) {
      setFormError('Informe o título e pelo menos um passo da atividade.');
      return;
    }
    const created: Activity = {
      id: Date.now(),
      t: newTitle.trim(),
      c: newComp,
      u: newUnit,
      a: YEAR_OPTIONS[newYearIdx].years,
      tm: Math.max(1, Math.min(180, Number(newTime) || 15)),
      o: newObj.trim() || 'Objetivo não informado.',
      m: newMat.trim() || 'Sem material necessário.',
      p: steps,
      v: newVar.trim() || 'Sem variações cadastradas.',
      l: newTalk.trim() || 'Sem sugestão cadastrada.',
      k: newCriteria
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4),
      mine: true,
    };
    onAddActivity(created);
    setDrawerActivityId(created.id);
    setShowCreate(false);
    setNewTitle('');
    setNewObj('');
    setNewMat('');
    setNewSteps('');
    setNewVar('');
    setNewTalk('');
    setNewCriteria('');
    setFormError('');
  };

  return (
    <section aria-labelledby="activities-heading" className="space-y-5">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="min-w-0">
          <h1
            id="activities-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight"
          >
            Banco de atividades
          </h1>
          <p className="text-sm sm:text-base mt-1" style={{ color: 'var(--muted)' }}>
            Toque em qualquer atividade para abrir a ficha completa no painel lateral sem perder seu lugar na lista.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="min-h-[44px] px-4 py-2 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer whitespace-nowrap hover:opacity-90 transition-opacity"
          style={{
            backgroundColor: 'var(--brand)',
            color: 'var(--brand-ink)',
          }}
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          Nova atividade própria
        </button>
      </div>

      {/* Filters toolbar — streamlined on mobile with collapsible secondary filters */}
      <div
        className="rounded-2xl border hc-border p-3.5 sm:p-5 space-y-3"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--line)',
        }}
      >
        <div className="flex gap-2 md:grid md:grid-cols-[1fr_210px_150px] md:gap-3">
          <div className="relative flex-1 min-w-0">
            <label htmlFor="activity-search" className="sr-only">
              Buscar atividades por título, objetivo ou material
            </label>
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--muted)' }}
              aria-hidden="true"
            />
            <input
              id="activity-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar título, objetivo ou material..."
              className="w-full min-h-[44px] pl-10 pr-3 py-2 rounded-xl border hc-border text-sm sm:text-base"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
            />
          </div>

          {/* Mobile collapsible trigger */}
          <button
            type="button"
            onClick={() => setShowMobileFilters((v) => !v)}
            aria-expanded={showMobileFilters}
            aria-controls="secondary-filters"
            className="md:hidden min-h-[44px] px-3.5 rounded-xl border hc-border text-sm font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor:
                showMobileFilters || secondaryFilterCount > 0
                  ? 'var(--ink)'
                  : 'var(--surface-alt)',
              color:
                showMobileFilters || secondaryFilterCount > 0
                  ? 'var(--bg)'
                  : 'var(--ink)',
              borderColor:
                showMobileFilters || secondaryFilterCount > 0
                  ? 'var(--ink)'
                  : 'var(--line)',
            }}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Filtros{secondaryFilterCount > 0 ? ` (${secondaryFilterCount})` : ''}
            </span>
          </button>

          {/* Desktop inline secondary filters */}
          <div className="hidden md:block">
            <label htmlFor="unit-filter" className="sr-only">
              Unidade temática
            </label>
            <select
              id="unit-filter"
              value={unitFilter}
              onChange={(e) => setUnitFilter(e.target.value as ThematicUnit | '')}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border hc-border text-sm font-bold"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
            >
              <option value="">Todas as unidades</option>
              {THEMATIC_UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>

          <div className="hidden md:block">
            <label htmlFor="year-filter" className="sr-only">
              Ano escolar
            </label>
            <select
              id="year-filter"
              value={yearFilter}
              onChange={(e) =>
                setYearFilter(e.target.value ? Number(e.target.value) : '')
              }
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border hc-border text-sm font-bold"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
            >
              <option value="">Todos os anos</option>
              <option value={1}>1º ano</option>
              <option value={2}>2º ano</option>
              <option value={3}>3º ano</option>
            </select>
          </div>
        </div>

        {/* Mobile expanded secondary filters */}
        {showMobileFilters && (
          <div
            id="secondary-filters"
            className="grid grid-cols-2 gap-2 md:hidden pt-1"
          >
            <div>
              <label htmlFor="unit-filter-m" className="block text-xs font-bold mb-1" style={{ color: 'var(--muted)' }}>
                Unidade
              </label>
              <select
                id="unit-filter-m"
                value={unitFilter}
                onChange={(e) => setUnitFilter(e.target.value as ThematicUnit | '')}
                className="w-full min-h-[42px] px-2.5 rounded-xl border hc-border text-sm font-bold"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--line)',
                  color: 'var(--ink)',
                }}
              >
                <option value="">Todas</option>
                {THEMATIC_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="year-filter-m" className="block text-xs font-bold mb-1" style={{ color: 'var(--muted)' }}>
                Ano escolar
              </label>
              <select
                id="year-filter-m"
                value={yearFilter}
                onChange={(e) =>
                  setYearFilter(e.target.value ? Number(e.target.value) : '')
                }
                className="w-full min-h-[42px] px-2.5 rounded-xl border hc-border text-sm font-bold"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--line)',
                  color: 'var(--ink)',
                }}
              >
                <option value="">Todos</option>
                <option value={1}>1º ano</option>
                <option value={2}>2º ano</option>
                <option value={3}>3º ano</option>
              </select>
            </div>
          </div>
        )}

        {/* Motor component filter row */}
        <div
          role="group"
          aria-label="Filtrar por componente motor"
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          <button
            type="button"
            onClick={() => onChangeComponentFilter('')}
            aria-pressed={componentFilter === ''}
            className="min-h-[40px] px-3.5 rounded-lg border hc-border text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            style={{
              backgroundColor:
                componentFilter === '' ? 'var(--ink)' : 'var(--surface-alt)',
              color: componentFilter === '' ? 'var(--bg)' : 'var(--ink)',
              borderColor:
                componentFilter === '' ? 'var(--ink)' : 'var(--line)',
            }}
          >
            Todos
          </button>
          {COMPONENT_LIST.map((comp) => {
            const active = componentFilter === comp.key;
            const cColor = isDark ? comp.darkColor : comp.lightColor;
            return (
              <button
                key={comp.key}
                type="button"
                onClick={() => onChangeComponentFilter(active ? '' : comp.key)}
                aria-pressed={active}
                className="min-h-[40px] px-3.5 rounded-lg border hc-border text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--ink)' : 'var(--surface-alt)',
                  color: active ? 'var(--bg)' : 'var(--ink)',
                  borderColor: active ? 'var(--ink)' : 'var(--line)',
                }}
              >
                <span style={{ color: active ? 'var(--bg)' : cColor }}>
                  <ComponentIcon component={comp.key} className="w-4 h-4" />
                </span>
                {comp.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Status line */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <p aria-live="polite" style={{ color: 'var(--muted)' }} className="tabular-nums">
            Mostrando <strong style={{ color: 'var(--ink)' }}>{filtered.length}</strong> de{' '}
            {activities.length} atividades
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="min-h-[36px] px-2.5 rounded-lg inline-flex items-center gap-1.5 text-sm font-bold cursor-pointer hover:underline"
              style={{ color: 'var(--brand)' }}
            >
              <X className="w-4 h-4" aria-hidden="true" />
              Limpar filtros
            </button>
          )}
        </div>
      </div>

      {/* Stable 2-column Activity Grid */}
      {filtered.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed hc-border p-8 text-center space-y-3"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--line)',
          }}
        >
          <p className="font-display text-lg font-bold">
            Nenhuma atividade encontrada
          </p>
          <p className="text-sm" style={{ color: 'var(--muted)' }}>
            Ajuste os filtros ou limpe a busca para visualizar todas as atividades disponíveis.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="min-h-[44px] px-5 rounded-xl font-bold text-sm cursor-pointer"
            style={{
              backgroundColor: 'var(--brand)',
              color: 'var(--brand-ink)',
            }}
          >
            Mostrar todas as atividades
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((activity) => {
            const comp = MOTOR_COMPONENTS[activity.c];
            const accent = isDark ? comp.darkColor : comp.lightColor;
            const inPlan = planIds.includes(activity.id);
            const selected = drawerActivityId === activity.id;

            return (
              <button
                key={activity.id}
                type="button"
                onClick={() => setDrawerActivityId(activity.id)}
                className="group text-left rounded-2xl border hc-border p-4 sm:p-5 flex items-start gap-3.5 cursor-pointer transition-colors hover:opacity-95 min-h-[104px]"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: selected ? accent : 'var(--line)',
                }}
              >
                <span
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    backgroundColor: 'var(--surface-alt)',
                    color: accent,
                  }}
                  aria-hidden="true"
                >
                  <ComponentIcon component={activity.c} className="w-5 h-5" />
                </span>

                <span className="flex-1 min-w-0 space-y-1">
                  <span className="flex items-start justify-between gap-2">
                    <span className="font-display text-lg font-bold leading-snug group-hover:underline">
                      {activity.t}
                    </span>
                    <ChevronRight
                      className="w-5 h-5 shrink-0 mt-0.5"
                      style={{ color: 'var(--muted)' }}
                      aria-hidden="true"
                    />
                  </span>

                  <span
                    className="block text-xs sm:text-sm tabular-nums"
                    style={{ color: 'var(--muted)' }}
                  >
                    <span className="font-bold" style={{ color: accent }}>
                      {comp.shortLabel}
                    </span>
                    {' · '}
                    {activity.u}
                    {' · '}
                    {formatYears(activity.a)}
                    {' · '}
                    {activity.tm} min
                  </span>

                  <span
                    className="block text-sm line-clamp-1 pt-0.5"
                    style={{ color: 'var(--muted)' }}
                  >
                    {activity.o}
                  </span>

                  {(inPlan || activity.mine) && (
                    <span className="flex items-center gap-3 text-xs font-bold pt-1">
                      {inPlan && (
                        <span
                          className="inline-flex items-center gap-1"
                          style={{ color: 'var(--lv-3)' }}
                        >
                          <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          No plano
                        </span>
                      )}
                      {activity.mine && (
                        <span style={{ color: 'var(--brand)' }}>
                          Minha atividade
                        </span>
                      )}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Right-hand Side Drawer (Desktop) / Bottom Sheet (Mobile) */}
      <ActivityDrawer
        activity={drawerActivity}
        isDark={isDark}
        inPlan={drawerActivity ? planIds.includes(drawerActivity.id) : false}
        onClose={() => setDrawerActivityId(null)}
        onTogglePlan={onTogglePlan}
        onGoRegister={onGoRegister}
        onDeleteActivity={onDeleteActivity}
        onPrev={
          drawerIndex > 0
            ? () => setDrawerActivityId(filtered[drawerIndex - 1].id)
            : undefined
        }
        onNext={
          drawerIndex >= 0 && drawerIndex < filtered.length - 1
            ? () => setDrawerActivityId(filtered[drawerIndex + 1].id)
            : undefined
        }
        positionLabel={
          drawerIndex >= 0 ? `${drawerIndex + 1} de ${filtered.length}` : undefined
        }
      />

      {/* Modal: Create custom activity */}
      <Modal
        open={showCreate}
        onClose={() => {
          setShowCreate(false);
          setFormError('');
        }}
        title="Adicionar atividade própria"
        description="A atividade ficará salva apenas neste aparelho e poderá ser incluída no plano e nos registros."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-xl p-3 text-sm font-bold border"
              style={{
                backgroundColor: 'var(--danger-bg)',
                borderColor: 'var(--danger)',
                color: 'var(--danger)',
              }}
            >
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="new-title" className="block text-sm font-bold mb-1">
              Título da atividade *
            </label>
            <input
              id="new-title"
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Ex.: Circuito de equilíbrio"
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border hc-border"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="new-comp" className="block text-sm font-bold mb-1">
                Componente motor
              </label>
              <select
                id="new-comp"
                value={newComp}
                onChange={(e) => setNewComp(e.target.value as ComponentKey)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border hc-border"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--line)',
                  color: 'var(--ink)',
                }}
              >
                {COMPONENT_LIST.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="new-unit" className="block text-sm font-bold mb-1">
                Unidade temática
              </label>
              <select
                id="new-unit"
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value as ThematicUnit)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border hc-border"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--line)',
                  color: 'var(--ink)',
                }}
              >
                {THEMATIC_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="new-years" className="block text-sm font-bold mb-1">
                Anos escolares
              </label>
              <select
                id="new-years"
                value={newYearIdx}
                onChange={(e) => setNewYearIdx(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border hc-border"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--line)',
                  color: 'var(--ink)',
                }}
              >
                {YEAR_OPTIONS.map((y, idx) => (
                  <option key={y.label} value={idx}>
                    {y.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="new-time" className="block text-sm font-bold mb-1">
                Duração estimada (min)
              </label>
              <input
                id="new-time"
                type="number"
                min={1}
                max={180}
                value={newTime}
                onChange={(e) => setNewTime(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border hc-border tabular-nums"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--line)',
                  color: 'var(--ink)',
                }}
              />
            </div>
          </div>

          <div>
            <label htmlFor="new-obj" className="block text-sm font-bold mb-1">
              Objetivo
            </label>
            <textarea
              id="new-obj"
              rows={2}
              value={newObj}
              onChange={(e) => setNewObj(e.target.value)}
              placeholder="O que os estudantes vão desenvolver com esta proposta?"
              className="w-full px-3 py-2 rounded-xl border hc-border"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
            />
          </div>

          <div>
            <label htmlFor="new-mat" className="block text-sm font-bold mb-1">
              Materiais
            </label>
            <input
              id="new-mat"
              type="text"
              value={newMat}
              onChange={(e) => setNewMat(e.target.value)}
              placeholder="Ex.: Cordas, cones, giz"
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border hc-border"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
            />
          </div>

          <div>
            <label htmlFor="new-steps" className="block text-sm font-bold mb-1">
              Passo a passo (um passo por linha) *
            </label>
            <textarea
              id="new-steps"
              rows={4}
              required
              value={newSteps}
              onChange={(e) => setNewSteps(e.target.value)}
              placeholder={'1º passo...\n2º passo...\n3º passo...'}
              className="w-full px-3 py-2 rounded-xl border hc-border"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
            />
          </div>

          <div>
            <label htmlFor="new-criteria" className="block text-sm font-bold mb-1">
              Critérios de observação (um por linha, opcional)
            </label>
            <textarea
              id="new-criteria"
              rows={2}
              value={newCriteria}
              onChange={(e) => setNewCriteria(e.target.value)}
              placeholder="Ex.: Mantém equilíbrio ao mudar de direção"
              className="w-full px-3 py-2 rounded-xl border hc-border"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="new-var" className="block text-sm font-bold mb-1">
                Variações (opcional)
              </label>
              <input
                id="new-var"
                type="text"
                value={newVar}
                onChange={(e) => setNewVar(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border hc-border"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--line)',
                  color: 'var(--ink)',
                }}
              />
            </div>

            <div>
              <label htmlFor="new-talk" className="block text-sm font-bold mb-1">
                Para conversar depois (opcional)
              </label>
              <input
                id="new-talk"
                type="text"
                value={newTalk}
                onChange={(e) => setNewTalk(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border hc-border"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--line)',
                  color: 'var(--ink)',
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="min-h-[44px] px-4 rounded-xl border hc-border font-bold text-sm cursor-pointer"
              style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl font-bold text-sm cursor-pointer"
              style={{
                backgroundColor: 'var(--brand)',
                color: 'var(--brand-ink)',
              }}
            >
              Salvar atividade
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
