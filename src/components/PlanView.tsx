import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  ClipboardCopy,
  ClipboardEdit,
  Printer,
  Trash2,
} from 'lucide-react';
import { Activity, MOTOR_COMPONENTS } from '../data/activities';
import { ComponentIcon } from './ComponentIcon';

interface PlanViewProps {
  activities: Activity[];
  planIds: number[];
  isDark: boolean;
  onMove: (index: number, direction: -1 | 1) => void;
  onRemove: (id: number) => void;
  onClear: () => void;
  onCopy: (text: string, label: string) => void;
  onBrowseActivities: () => void;
  onGoRegister: (activityId: number) => void;
}

export function PlanView({
  activities,
  planIds,
  isDark,
  onMove,
  onRemove,
  onClear,
  onCopy,
  onBrowseActivities,
  onGoRegister,
}: PlanViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const items = planIds
    .map((id) => activities.find((a) => a.id === id))
    .filter((a): a is Activity => Boolean(a));

  const totalMinutes = items.reduce((sum, a) => sum + a.tm, 0);

  const buildText = () => {
    const header = `PLANO DE AULA — Movimento em Foco\nTotal estimado: ${totalMinutes} minutos (${items.length} atividades)\n`;
    const body = items
      .map(
        (a, i) =>
          `\n${i + 1}. ${a.t} (${a.tm} min — ${MOTOR_COMPONENTS[a.c].label})\nObjetivo: ${a.o}\nMateriais: ${a.m}\nPasso a passo:\n${a.p
            .map((step, j) => `   ${j + 1}) ${step}`)
            .join('\n')}`
      )
      .join('\n');
    return header + body;
  };

  return (
    <section aria-labelledby="plan-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div>
          <h2
            id="plan-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight"
          >
            Plano de aula
          </h2>
          <p className="text-sm sm:text-base mt-1" style={{ color: 'var(--muted)' }}>
            Organize a ordem das atividades, confira o tempo total e copie ou imprima para levar à quadra.
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed hc-border p-10 text-center space-y-4"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--line)',
          }}
        >
          <BookOpen
            className="w-8 h-8 mx-auto"
            style={{ color: 'var(--muted)' }}
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-display text-lg font-bold">Seu plano está vazio</p>
            <p className="text-sm max-w-md mx-auto" style={{ color: 'var(--muted)' }}>
              Abra qualquer atividade na aba Atividades e toque em “Adicionar ao plano” para montar sua aula.
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowseActivities}
            className="min-h-[44px] px-5 rounded-xl font-bold text-sm cursor-pointer"
            style={{
              backgroundColor: 'var(--brand)',
              color: 'var(--brand-ink)',
            }}
          >
            Explorar atividades
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 items-start">
          <ol className="space-y-3" aria-label="Atividades selecionadas no plano">
            {items.map((a, index) => {
              const comp = MOTOR_COMPONENTS[a.c];
              const accent = isDark ? comp.darkColor : comp.lightColor;
              const startMin = items
                .slice(0, index)
                .reduce((sum, prev) => sum + prev.tm, 0);
              const endMin = startMin + a.tm;
              return (
                <li
                  key={a.id}
                  className="print-card rounded-2xl border hc-border p-4 sm:p-5 space-y-3"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--line)',
                  }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span
                        className="w-9 h-9 rounded-lg flex items-center justify-center font-display font-bold text-sm tabular-nums shrink-0 mt-0.5"
                        style={{
                          backgroundColor: 'var(--surface-alt)',
                          color: 'var(--ink)',
                        }}
                      >
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <p
                          className="text-xs font-bold tabular-nums mb-0.5"
                          style={{ color: 'var(--muted)' }}
                        >
                          {startMin}–{endMin} min
                        </p>
                        <h3 className="font-display text-lg font-bold leading-snug">
                          {a.t}
                        </h3>
                        <p className="text-sm mt-0.5 tabular-nums flex flex-wrap items-center gap-x-1.5" style={{ color: 'var(--muted)' }}>
                          <span
                            className="inline-flex items-center gap-1 font-bold"
                            style={{ color: accent }}
                          >
                            <ComponentIcon component={a.c} className="w-3.5 h-3.5" />
                            {comp.label}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{a.tm} min</span>
                          <span aria-hidden="true">·</span>
                          <span>{a.u}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 no-print">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => onMove(index, -1)}
                        aria-label={`Subir ${a.t}`}
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border hc-border cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                        style={{
                          borderColor: 'var(--line)',
                          backgroundColor: 'var(--surface-alt)',
                          color: 'var(--ink)',
                        }}
                      >
                        <ArrowUp className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={index === items.length - 1}
                        onClick={() => onMove(index, 1)}
                        aria-label={`Descer ${a.t}`}
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border hc-border cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                        style={{
                          borderColor: 'var(--line)',
                          backgroundColor: 'var(--surface-alt)',
                          color: 'var(--ink)',
                        }}
                      >
                        <ArrowDown className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(a.id)}
                        aria-label={`Remover ${a.t} do plano`}
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border hc-border cursor-pointer"
                        style={{
                          borderColor: 'var(--line)',
                          color: 'var(--danger)',
                        }}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="text-sm space-y-2.5 pl-12">
                    <p>
                      <strong>Materiais:</strong> {a.m}
                    </p>
                    <p className="hidden print:block">
                      <strong>Objetivo:</strong> {a.o}
                    </p>
                    <ol className="hidden print:list-decimal print:block pl-5 space-y-0.5">
                      {a.p.map((s, j) => (
                        <li key={j}>{s}</li>
                      ))}
                    </ol>
                    <div className="no-print pt-0.5">
                      <button
                        type="button"
                        onClick={() => onGoRegister(a.id)}
                        className="min-h-[38px] px-3 rounded-lg border hc-border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--surface-alt)',
                          borderColor: 'var(--line)',
                          color: 'var(--brand)',
                        }}
                      >
                        <ClipboardEdit className="w-3.5 h-3.5" aria-hidden="true" />
                        Aplicar e registrar
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <aside
            className="rounded-2xl border hc-border p-5 space-y-4 lg:sticky lg:top-20 no-print"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--line)',
            }}
          >
            <div>
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                Resumo da aula
              </p>
              <p className="font-display text-3xl font-bold tabular-nums mt-1">
                {totalMinutes} min
              </p>
              <p className="text-sm mt-0.5 tabular-nums" style={{ color: 'var(--muted)' }}>
                {items.length} {items.length === 1 ? 'atividade selecionada' : 'atividades selecionadas'}
              </p>
            </div>

            <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--line)' }}>
              <button
                type="button"
                onClick={() => onCopy(buildText(), 'Plano copiado')}
                className="w-full min-h-[46px] px-4 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: 'var(--brand)',
                  color: 'var(--brand-ink)',
                }}
              >
                <ClipboardCopy className="w-4 h-4 shrink-0" aria-hidden="true" />
                Copiar plano em texto
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="w-full min-h-[46px] px-4 rounded-xl font-bold text-sm border hc-border inline-flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  borderColor: 'var(--line)',
                  backgroundColor: 'var(--surface-alt)',
                  color: 'var(--ink)',
                }}
              >
                <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                Imprimir / salvar PDF
              </button>

              {confirmClear ? (
                <div className="pt-2 space-y-2">
                  <p className="text-xs font-bold" style={{ color: 'var(--danger)' }}>
                    Remover todas as atividades do plano?
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClear();
                        setConfirmClear(false);
                      }}
                      className="flex-1 min-h-[42px] px-3 rounded-xl font-bold text-sm cursor-pointer"
                      style={{ backgroundColor: 'var(--danger)', color: '#fff' }}
                    >
                      Confirmar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="flex-1 min-h-[42px] px-3 rounded-xl border hc-border font-bold text-sm cursor-pointer"
                      style={{ borderColor: 'var(--line)' }}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="w-full min-h-[42px] px-4 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  style={{ color: 'var(--danger)' }}
                >
                  <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Limpar plano
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
