import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  ClipboardList,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  Activity,
  COMPONENT_LIST,
  ComponentKey,
  formatDateBR,
  MOTOR_COMPONENTS,
} from '../data/activities';
import { Classroom, LessonRecord, TabKey } from '../types/app';
import { ComponentIcon } from './ComponentIcon';

interface HomeViewProps {
  activities: Activity[];
  planIds: number[];
  classrooms: Classroom[];
  activeClassId: number;
  records: LessonRecord[];
  isDark: boolean;
  onNavigate: (tab: TabKey) => void;
  onOpenComponent: (comp: ComponentKey) => void;
  onGoRegister: (activityId?: number) => void;
  onLoadDemo: () => void;
  onOpenInfo: (section: 'improvements' | 'about') => void;
}

export function HomeView({
  activities,
  planIds,
  classrooms,
  activeClassId,
  records,
  isDark,
  onNavigate,
  onOpenComponent,
  onGoRegister,
  onLoadDemo,
  onOpenInfo,
}: HomeViewProps) {
  const activeClass = classrooms.find((c) => c.id === activeClassId) ?? null;
  const planActivities = planIds
    .map((id) => activities.find((a) => a.id === id))
    .filter((a): a is Activity => Boolean(a));
  const totalPlanMin = planActivities.reduce((sum, a) => sum + a.tm, 0);
  const lastRecord = records[0] ?? null;

  const countsByComponent = activities.reduce<Record<ComponentKey, number>>(
    (acc, a) => {
      acc[a.c] = (acc[a.c] || 0) + 1;
      return acc;
    },
    { eq: 0, gl: 0, fi: 0, es: 0, te: 0, co: 0, la: 0 }
  );

  return (
    <div className="space-y-8">
      {/* Compact Entry Hero */}
      <section
        aria-labelledby="home-hero-heading"
        className="rounded-3xl border hc-border p-6 sm:p-8 lg:p-10"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--line)',
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 lg:gap-10 items-center">
          <div className="space-y-3 max-w-2xl">
            <p className="text-sm font-bold" style={{ color: 'var(--brand)' }}>
              Produto educacional do ProEF · UEM
            </p>
            <h1
              id="home-hero-heading"
              className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.12] [text-wrap:balance]"
              style={{ color: 'var(--ink)' }}
            >
              Planeje, aplique e acompanhe o aspecto motor nas aulas de Educação Física
            </h1>
            <p
              className="text-base leading-relaxed max-w-[60ch]"
              style={{ color: 'var(--muted)' }}
            >
              Reúna atividades práticas nos 7 componentes motores, monte seu plano com tempo estimado e registre a observação pedagógica direto da quadra — tudo salvo neste aparelho.
            </p>

            {/* Primary + secondary actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onGoRegister(planActivities[0]?.id)}
                className="min-h-[48px] px-5 rounded-xl font-bold text-sm sm:text-base inline-flex items-center gap-2 cursor-pointer whitespace-nowrap hover:opacity-90 transition-opacity"
                style={{
                  backgroundColor: 'var(--brand)',
                  color: 'var(--brand-ink)',
                }}
              >
                <ClipboardCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
                Registrar aula
              </button>

              <button
                type="button"
                onClick={() => onNavigate('a')}
                className="min-h-[48px] px-5 rounded-xl border hc-border font-bold text-sm sm:text-base inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
                style={{
                  backgroundColor: 'var(--surface-alt)',
                  borderColor: 'var(--line)',
                  color: 'var(--ink)',
                }}
              >
                <ClipboardList className="w-5 h-5 shrink-0" aria-hidden="true" />
                Explorar atividades
              </button>

              <button
                type="button"
                onClick={() => onNavigate('p')}
                className="min-h-[48px] px-4 rounded-xl font-bold text-sm sm:text-base inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap hover:underline"
                style={{ color: 'var(--brand)' }}
              >
                <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                {planActivities.length > 0
                  ? `Ver plano (${planActivities.length})`
                  : 'Montar plano'}
              </button>
            </div>
          </div>

          {/* Right concise status card — single level elevation */}
          <div
            className="rounded-2xl border hc-border p-5 space-y-4 lg:w-[290px]"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--line)',
            }}
          >
            <div className="space-y-1">
              <p className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
                Resumo do seu espaço
              </p>
              <p className="font-display text-2xl font-bold tabular-nums">
                {activities.length} atividades
              </p>
              <p className="text-sm tabular-nums" style={{ color: 'var(--muted)' }}>
                {planActivities.length} no plano
                {totalPlanMin > 0 ? ` · ${totalPlanMin} min` : ''}
              </p>
            </div>

            <div
              className="pt-3 border-t text-sm space-y-1"
              style={{ borderColor: 'var(--line)' }}
            >
              {activeClass ? (
                <>
                  <p className="font-bold truncate">{activeClass.name}</p>
                  <p className="tabular-nums text-xs" style={{ color: 'var(--muted)' }}>
                    {activeClass.students.length} aluno(s) · {records.length} registro(s)
                  </p>
                </>
              ) : (
                <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                  Nenhuma turma cadastrada ainda. Crie uma na aba Turmas ou carregue um exemplo.
                </p>
              )}
              {lastRecord && (
                <p className="text-xs tabular-nums pt-0.5" style={{ color: 'var(--muted)' }}>
                  Última aula: {formatDateBR(lastRecord.date)}
                </p>
              )}
            </div>

            {classrooms.length === 0 && (
              <button
                type="button"
                onClick={onLoadDemo}
                className="w-full min-h-[42px] px-3 rounded-xl font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                }}
              >
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                Testar com turma de exemplo
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 7 Motor Components Visual Shortcuts */}
      <section aria-labelledby="home-components-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="home-components-heading"
              className="font-display text-xl sm:text-2xl font-bold tracking-tight"
            >
              Explorar por componente motor
            </h2>
            <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>
              Escolha um aspecto motor para abrir o banco já filtrado.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('a')}
            className="text-sm font-bold inline-flex items-center gap-1 cursor-pointer hover:underline whitespace-nowrap"
            style={{ color: 'var(--brand)' }}
          >
            Ver todas
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {COMPONENT_LIST.map((comp) => {
            const accent = isDark ? comp.darkColor : comp.lightColor;
            const count = countsByComponent[comp.key];
            return (
              <button
                key={comp.key}
                type="button"
                onClick={() => onOpenComponent(comp.key)}
                className="group text-left rounded-2xl border hc-border p-4 sm:p-5 flex flex-col gap-3 min-h-[124px] cursor-pointer transition-colors hover:opacity-95"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--line)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--surface-alt)',
                      color: accent,
                    }}
                    aria-hidden="true"
                  >
                    <ComponentIcon component={comp.key} className="w-5 h-5" />
                  </span>
                  <span
                    className="text-xs font-bold tabular-nums"
                    style={{ color: 'var(--muted)' }}
                  >
                    {count}
                  </span>
                </div>

                <div className="space-y-1 mt-auto">
                  <span className="block font-display font-bold text-base leading-snug group-hover:underline">
                    {comp.label}
                  </span>
                  <span
                    className="block text-xs leading-snug line-clamp-2"
                    style={{ color: 'var(--muted)' }}
                  >
                    {comp.description}
                  </span>
                </div>
              </button>
            );
          })}

          {/* 8th balanced slot: Manage classes / Evolution shortcut */}
          <button
            type="button"
            onClick={() => onNavigate(classrooms.length > 0 ? 'e' : 't')}
            className="group text-left rounded-2xl border border-dashed hc-border p-4 sm:p-5 flex flex-col gap-3 min-h-[124px] cursor-pointer transition-colors"
            style={{
              backgroundColor: 'var(--surface-alt)',
              borderColor: 'var(--line)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--surface)',
                  color: 'var(--brand)',
                }}
                aria-hidden="true"
              >
                <Users className="w-5 h-5" />
              </span>
              <ArrowRight
                className="w-4 h-4 shrink-0"
                style={{ color: 'var(--muted)' }}
                aria-hidden="true"
              />
            </div>

            <div className="space-y-1 mt-auto">
              <span className="block font-display font-bold text-base leading-snug group-hover:underline">
                {classrooms.length > 0 ? 'Evolução das turmas' : 'Cadastrar turmas'}
              </span>
              <span
                className="block text-xs leading-snug"
                style={{ color: 'var(--muted)' }}
              >
                {classrooms.length > 0
                  ? 'Consulte gráficos e tabelas acessíveis da turma.'
                  : 'Adicione códigos de alunos ou importe CSV offline.'}
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Active Plan Preview Strip (when plan has items) */}
      {planActivities.length > 0 && (
        <section aria-labelledby="home-plan-heading" className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="home-plan-heading"
                className="font-display text-xl font-bold tracking-tight"
              >
                Plano em andamento
              </h2>
              <p className="text-sm tabular-nums" style={{ color: 'var(--muted)' }}>
                {planActivities.length} atividade(s) · cerca de {totalPlanMin} minutos no total
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('p')}
              className="text-sm font-bold inline-flex items-center gap-1 cursor-pointer hover:underline"
              style={{ color: 'var(--brand)' }}
            >
              Organizar plano
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {planActivities.slice(0, 3).map((a, idx) => {
              const comp = MOTOR_COMPONENTS[a.c];
              const startMin = planActivities
                .slice(0, idx)
                .reduce((s, item) => s + item.tm, 0);
              return (
                <article
                  key={a.id}
                  className="rounded-2xl border hc-border p-4 flex flex-col justify-between gap-3"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--line)',
                  }}
                >
                  <div>
                    <p
                      className="text-xs font-bold tabular-nums"
                      style={{ color: 'var(--muted)' }}
                    >
                      {startMin}–{startMin + a.tm} min · {comp.shortLabel}
                    </p>
                    <h3 className="font-display font-bold text-base mt-1 leading-snug">
                      {a.t}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onGoRegister(a.id)}
                    className="self-start text-sm font-bold inline-flex items-center gap-1 cursor-pointer hover:underline"
                    style={{ color: 'var(--brand)' }}
                  >
                    Aplicar e registrar
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Quiet contextual disclosure for ProEF info & UX comparison */}
      <section
        aria-label="Informações do projeto"
        className="rounded-2xl border hc-border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{
          backgroundColor: 'var(--surface-alt)',
          borderColor: 'var(--line)',
        }}
      >
        <div className="space-y-1">
          <p className="font-display font-bold text-base">
            Conheça as melhorias aplicadas e o contexto do ProEF
          </p>
          <p className="text-sm" style={{ color: 'var(--muted)' }}>
            Compare esta versão com o protótipo original ou consulte autoria e orientações de privacidade.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenInfo('improvements')}
            className="min-h-[42px] px-4 rounded-xl border hc-border text-sm font-bold cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--line)',
              color: 'var(--brand)',
            }}
          >
            Ver comparativo UX
          </button>
          <button
            type="button"
            onClick={() => onOpenInfo('about')}
            className="min-h-[42px] px-4 rounded-xl border hc-border text-sm font-bold cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--line)',
              color: 'var(--ink)',
            }}
          >
            Sobre o ProEF
          </button>
        </div>
      </section>
    </div>
  );
}
