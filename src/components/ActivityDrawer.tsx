import { useEffect, useRef, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  ChevronLeft,
  ChevronRight,
  ClipboardEdit,
  Trash2,
  X,
} from 'lucide-react';
import {
  Activity,
  BASE_CRITERIA,
  formatYears,
  MOTOR_COMPONENTS,
} from '../data/activities';
import { ComponentIcon } from './ComponentIcon';

interface ActivityDrawerProps {
  activity: Activity | null;
  isDark: boolean;
  inPlan: boolean;
  onClose: () => void;
  onTogglePlan: (id: number) => void;
  onGoRegister: (id: number) => void;
  onDeleteActivity: (id: number) => void;
  onPrev?: () => void;
  onNext?: () => void;
  positionLabel?: string;
}

export function ActivityDrawer({
  activity,
  isDark,
  inPlan,
  onClose,
  onTogglePlan,
  onGoRegister,
  onDeleteActivity,
  onPrev,
  onNext,
  positionLabel,
}: ActivityDrawerProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setConfirmDelete(false);
  }, [activity?.id]);

  useEffect(() => {
    if (!activity) return;
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => closeRef.current?.focus(), 20);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft' && onPrev && !isTypingTarget(e.target)) {
        onPrev();
      } else if (e.key === 'ArrowRight' && onNext && !isTypingTarget(e.target)) {
        onNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      prevFocusRef.current?.focus();
    };
  }, [Boolean(activity), onClose, onPrev, onNext]);

  if (!activity) return null;

  const comp = MOTOR_COMPONENTS[activity.c];
  const accent = isDark ? comp.darkColor : comp.lightColor;
  const criteria = activity.mine
    ? activity.k ?? []
    : BASE_CRITERIA[activity.id] ?? [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-stretch justify-end bg-black/50 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-activity-title"
        className="w-full md:max-w-xl h-[90vh] md:h-full rounded-t-3xl md:rounded-none md:border-l hc-border flex flex-col shadow-2xl overflow-hidden"
        style={{
          backgroundColor: 'var(--surface)',
          color: 'var(--ink)',
          borderColor: 'var(--line)',
        }}
      >
        {/* Mobile grab affordance */}
        <div
          className="md:hidden w-10 h-1.5 rounded-full mx-auto mt-3 shrink-0"
          style={{ backgroundColor: 'var(--line)' }}
          aria-hidden="true"
        />

        {/* Header */}
        <div
          className="px-5 py-4 border-b flex items-start justify-between gap-3 shrink-0"
          style={{ borderColor: 'var(--line)' }}
        >
          <div className="flex items-start gap-3.5 min-w-0">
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
            <div className="min-w-0">
              <h2
                id="drawer-activity-title"
                className="font-display text-xl font-bold leading-snug"
              >
                {activity.t}
              </h2>
              <p
                className="text-sm mt-1 tabular-nums"
                style={{ color: 'var(--muted)' }}
              >
                <span className="font-bold" style={{ color: accent }}>
                  {comp.label}
                </span>
                {' · '}
                {activity.u}
                {' · '}
                {formatYears(activity.a)}
                {' · '}
                {activity.tm} min
              </p>
            </div>
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar ficha da atividade"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border hc-border cursor-pointer shrink-0"
            style={{
              borderColor: 'var(--line)',
              backgroundColor: 'var(--surface-alt)',
              color: 'var(--ink)',
            }}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <p className="text-base font-bold leading-relaxed">{activity.o}</p>

          <div>
            <h3
              className="font-display text-sm font-bold mb-1"
              style={{ color: 'var(--muted)' }}
            >
              Materiais
            </h3>
            <p className="text-sm sm:text-base">{activity.m}</p>
          </div>

          <div>
            <h3
              className="font-display text-sm font-bold mb-2"
              style={{ color: 'var(--muted)' }}
            >
              Passo a passo
            </h3>
            <ol className="list-decimal pl-5 space-y-2 text-sm sm:text-base">
              {activity.p.map((step, idx) => (
                <li key={idx} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>
          </div>

          {criteria.length > 0 && (
            <div
              className="rounded-xl p-4 border hc-border"
              style={{
                backgroundColor: 'var(--surface-alt)',
                borderColor: 'var(--line)',
              }}
            >
              <h3 className="font-display text-sm font-bold mb-1.5">
                O que observar na execução
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-sm">
                {criteria.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h3
              className="font-display text-sm font-bold mb-1"
              style={{ color: 'var(--muted)' }}
            >
              Variações e adaptações
            </h3>
            <p className="text-sm sm:text-base">{activity.v}</p>
          </div>

          <div>
            <h3
              className="font-display text-sm font-bold mb-1"
              style={{ color: 'var(--muted)' }}
            >
              Para conversar depois (opcional)
            </h3>
            <p className="text-sm sm:text-base">{activity.l}</p>
          </div>

          {activity.mine && (
            <div className="pt-2 border-t" style={{ borderColor: 'var(--line)' }}>
              {confirmDelete ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteActivity(activity.id);
                      setConfirmDelete(false);
                      onClose();
                    }}
                    className="min-h-[42px] px-4 rounded-xl font-bold text-sm cursor-pointer"
                    style={{ backgroundColor: 'var(--danger)', color: '#fff' }}
                  >
                    Confirmar exclusão
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[42px] px-3 rounded-xl text-sm font-bold cursor-pointer"
                    style={{ color: 'var(--muted)' }}
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="min-h-[42px] px-3 rounded-xl font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                  style={{ color: 'var(--danger)' }}
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  Excluir minha atividade
                </button>
              )}
            </div>
          )}
        </div>

        {/* Sticky action footer */}
        <div
          className="px-5 py-4 border-t hc-border space-y-3 shrink-0"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--line)',
            paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 0px))',
          }}
        >
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onTogglePlan(activity.id)}
              aria-pressed={inPlan}
              className="min-h-[46px] px-3 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 border hc-border cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: inPlan ? 'var(--surface-alt)' : 'var(--brand)',
                color: inPlan ? 'var(--brand)' : 'var(--brand-ink)',
                borderColor: 'var(--brand)',
              }}
            >
              {inPlan ? (
                <>
                  <BookmarkCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  No plano
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Por no plano
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onGoRegister(activity.id);
              }}
              className="min-h-[46px] px-3 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 border hc-border cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'var(--surface-alt)',
                borderColor: 'var(--line)',
                color: 'var(--ink)',
              }}
            >
              <ClipboardEdit className="w-4 h-4 shrink-0" aria-hidden="true" />
              Registrar
            </button>
          </div>

          {(onPrev || onNext) && (
            <div className="flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                disabled={!onPrev}
                onClick={onPrev}
                className="min-h-[38px] px-3 rounded-lg border hc-border font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                Anterior
              </button>
              {positionLabel && (
                <span className="tabular-nums font-bold" style={{ color: 'var(--muted)' }}>
                  {positionLabel}
                </span>
              )}
              <button
                type="button"
                disabled={!onNext}
                onClick={onNext}
                className="min-h-[38px] px-3 rounded-lg border hc-border font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
              >
                Próxima
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}
