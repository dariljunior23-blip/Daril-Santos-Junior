import { Contrast, Moon, RotateCcw, Sun, Type } from 'lucide-react';
import { AccessibilityPrefs, FontScale } from '../types/app';
import { Modal } from './Modal';

interface AccessibilityDrawerProps {
  open: boolean;
  onClose: () => void;
  prefs: AccessibilityPrefs;
  onChange: (next: AccessibilityPrefs) => void;
  onReset: () => void;
}

const FONT_OPTIONS: { value: FontScale; label: string; sample: string }[] = [
  { value: 100, label: 'Padrão', sample: '100%' },
  { value: 115, label: 'Grande', sample: '115%' },
  { value: 130, label: 'Muito grande', sample: '130%' },
];

export function AccessibilityDrawer({
  open,
  onClose,
  prefs,
  onChange,
  onReset,
}: AccessibilityDrawerProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Acessibilidade e leitura"
      description="Ajuste contraste, cores e tamanho do texto. As preferências ficam salvas neste aparelho."
    >
      <div className="space-y-6">
        {/* Theme */}
        <fieldset>
          <legend className="font-display font-bold text-base mb-2.5">
            Tema visual
          </legend>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onChange({ ...prefs, theme: 'light' })}
              aria-pressed={prefs.theme === 'light'}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border hc-border inline-flex items-center justify-center gap-2 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor:
                  prefs.theme === 'light' ? 'var(--brand)' : 'var(--surface-alt)',
                color: prefs.theme === 'light' ? 'var(--brand-ink)' : 'var(--ink)',
                borderColor:
                  prefs.theme === 'light' ? 'var(--brand)' : 'var(--line)',
              }}
            >
              <Sun className="w-4 h-4 shrink-0" aria-hidden="true" />
              Claro (ao sol)
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...prefs, theme: 'dark' })}
              aria-pressed={prefs.theme === 'dark'}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border hc-border inline-flex items-center justify-center gap-2 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor:
                  prefs.theme === 'dark' ? 'var(--brand)' : 'var(--surface-alt)',
                color: prefs.theme === 'dark' ? 'var(--brand-ink)' : 'var(--ink)',
                borderColor:
                  prefs.theme === 'dark' ? 'var(--brand)' : 'var(--line)',
              }}
            >
              <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />
              Escuro
            </button>
          </div>
        </fieldset>

        {/* High Contrast */}
        <div
          className="flex items-center justify-between gap-4 py-3 border-y"
          style={{ borderColor: 'var(--line)' }}
        >
          <div className="min-w-0">
            <p className="font-bold text-base inline-flex items-center gap-2">
              <Contrast className="w-4 h-4 shrink-0" aria-hidden="true" />
              Alto contraste (AAA)
            </p>
            <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>
              Reforça bordas e contraste para baixa visão ou sol intenso na quadra.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={prefs.highContrast}
            onClick={() =>
              onChange({ ...prefs, highContrast: !prefs.highContrast })
            }
            className="min-h-[44px] min-w-[82px] px-3 rounded-lg border hc-border font-bold text-sm cursor-pointer shrink-0 transition-colors"
            style={{
              backgroundColor: prefs.highContrast
                ? 'var(--brand)'
                : 'var(--surface-alt)',
              color: prefs.highContrast ? 'var(--brand-ink)' : 'var(--ink)',
              borderColor: prefs.highContrast ? 'var(--brand)' : 'var(--line)',
            }}
          >
            {prefs.highContrast ? 'Ativo' : 'Desligado'}
          </button>
        </div>

        {/* Font scale */}
        <fieldset>
          <legend className="font-display font-bold text-base mb-2.5 inline-flex items-center gap-2">
            <Type className="w-4 h-4 shrink-0" aria-hidden="true" />
            Tamanho do texto
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {FONT_OPTIONS.map((opt) => {
              const active = prefs.fontScale === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange({ ...prefs, fontScale: opt.value })}
                  aria-pressed={active}
                  className="min-h-[52px] px-2 py-2 rounded-xl border hc-border flex flex-col items-center justify-center cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active
                      ? 'var(--brand)'
                      : 'var(--surface-alt)',
                    color: active ? 'var(--brand-ink)' : 'var(--ink)',
                    borderColor: active ? 'var(--brand)' : 'var(--line)',
                  }}
                >
                  <span className="font-bold text-sm whitespace-nowrap">
                    {opt.label}
                  </span>
                  <span className="text-xs tabular-nums opacity-85">
                    {opt.sample}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-xs mt-2" style={{ color: 'var(--muted)' }}>
            Tipografia: Atkinson Hyperlegible (projetada para máxima diferenciação entre letras e números).
          </p>
        </fieldset>

        {/* Spacing & Motion */}
        <div
          className="space-y-4 pt-3 border-t"
          style={{ borderColor: 'var(--line)' }}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="font-bold text-base">Espaçamento ampliado</p>
              <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>
                Aumenta altura de linha e espaço entre letras para leitura confortável.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.extraSpacing}
              onClick={() =>
                onChange({ ...prefs, extraSpacing: !prefs.extraSpacing })
              }
              className="min-h-[44px] min-w-[82px] px-3 rounded-lg border hc-border font-bold text-sm cursor-pointer shrink-0 transition-colors"
              style={{
                backgroundColor: prefs.extraSpacing
                  ? 'var(--brand)'
                  : 'var(--surface-alt)',
                color: prefs.extraSpacing ? 'var(--brand-ink)' : 'var(--ink)',
                borderColor: prefs.extraSpacing ? 'var(--brand)' : 'var(--line)',
              }}
            >
              {prefs.extraSpacing ? 'Ativo' : 'Desligado'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="font-bold text-base">Reduzir animações</p>
              <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>
                Desativa transições e movimentos na interface.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.reduceMotion}
              onClick={() =>
                onChange({ ...prefs, reduceMotion: !prefs.reduceMotion })
              }
              className="min-h-[44px] min-w-[82px] px-3 rounded-lg border hc-border font-bold text-sm cursor-pointer shrink-0 transition-colors"
              style={{
                backgroundColor: prefs.reduceMotion
                  ? 'var(--brand)'
                  : 'var(--surface-alt)',
                color: prefs.reduceMotion ? 'var(--brand-ink)' : 'var(--ink)',
                borderColor: prefs.reduceMotion ? 'var(--brand)' : 'var(--line)',
              }}
            >
              {prefs.reduceMotion ? 'Ativo' : 'Desligado'}
            </button>
          </div>
        </div>

        {/* Keyboard shortcuts hint */}
        <div
          className="rounded-xl p-3.5 text-sm border hc-border"
          style={{
            backgroundColor: 'var(--surface-alt)',
            borderColor: 'var(--line)',
            color: 'var(--muted)',
          }}
        >
          <p className="font-bold mb-1" style={{ color: 'var(--ink)' }}>
            Navegação por teclado
          </p>
          <p>
            Use <kbd className="font-mono px-1.5 py-0.5 rounded border text-xs" style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}>Tab</kbd> para avançar entre controles,{' '}
            <kbd className="font-mono px-1.5 py-0.5 rounded border text-xs" style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}>Enter</kbd> ou{' '}
            <kbd className="font-mono px-1.5 py-0.5 rounded border text-xs" style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}>Espaço</kbd> para ativar e{' '}
            <kbd className="font-mono px-1.5 py-0.5 rounded border text-xs" style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}>Esc</kbd> para fechar janelas.
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={onReset}
            className="min-h-[44px] px-4 rounded-xl border hc-border inline-flex items-center gap-2 text-sm font-bold cursor-pointer hover:opacity-85"
            style={{
              borderColor: 'var(--line)',
              color: 'var(--ink)',
              backgroundColor: 'var(--surface)',
            }}
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            Restaurar padrão
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 rounded-xl font-bold text-sm cursor-pointer hover:opacity-90"
            style={{
              backgroundColor: 'var(--brand)',
              color: 'var(--brand-ink)',
            }}
          >
            Concluir
          </button>
        </div>
      </div>
    </Modal>
  );
}
