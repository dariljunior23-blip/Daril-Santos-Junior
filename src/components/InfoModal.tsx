import { Check, Sparkles } from 'lucide-react';
import { Modal } from './Modal';

interface InfoModalProps {
  open: boolean;
  onClose: () => void;
  initialSection?: 'improvements' | 'about';
  onLoadDemo: () => void;
  hasDemoOrData: boolean;
}

const IMPROVEMENTS: {
  area: string;
  before: string;
  after: string;
}[] = [
  {
    area: 'Abertura sem barreira',
    before: 'Tela de introdução e bloqueio obrigatório de senha impediam ver as atividades imediatamente.',
    after: 'Acesso direto ao banco de 33 atividades na primeira carga; bloqueio opcional e apresentação acessíveis no rodapé.',
  },
  {
    area: 'Registro na quadra (menos toques)',
    before: 'Um único botão girava ciclicamente entre 4 estados (até 4 toques por aluno, fácil errar com uma mão).',
    after: 'Botões diretos Ajuda (▲), Apoio (●) e Autonomia (■) com toque mínimo de 44px e busca rápida por código.',
  },
  {
    area: 'Acessibilidade para daltônicos e leitores de tela',
    before: 'Níveis e gráficos dependiam apenas de cor; sem tabela alternativa e contraste baixo no amarelo (#A87400).',
    after: 'Dupla codificação (símbolo + cor + texto), paleta ajustada WCAG AA/AAA, tabela acessível nos gráficos e live regions.',
  },
  {
    area: 'Painel de Acessibilidade ao vivo',
    before: 'Sem controle manual de tema, alto contraste, tamanho de fonte ou espaçamento de leitura.',
    after: 'Temas Claro/Escuro, modo Alto Contraste (AAA), fonte até 130%, espaçamento ampliado e redução de animações.',
  },
  {
    area: 'Proteção contra perda acidental',
    before: 'Botões de excluir registro, limpar plano e remover aluno agiam instantaneamente sem confirmação.',
    after: 'Confirmação em dois passos para exclusões críticas e aviso com botão “Desfazer” no rodapé.',
  },
  {
    area: 'Uso realmente offline e bug corrigido',
    before: 'Exportação Excel dependia de CDN externa e remover aluno no Registro salvava na chave antiga (fq_al).',
    after: 'Importação/exportação CSV nativa offline, backup por arquivo JSON, impressão limpa do plano e persistência unificada por turma.',
  },
  {
    area: 'Layout responsivo desktop e mobile',
    before: 'No computador o app ficava espremido em uma faixa de 720px com barra inferior fixa ocupando a tela toda.',
    after: 'Navegação superior limpa no desktop com grade em colunas e barra inferior ergonômica no celular (dentro do limite de 15%).',
  },
  {
    area: 'Hierarquia visual e foco por teclado',
    before: 'Várias etiquetas em cápsula sobre os cartões, bordas laterais grossas e ausência de link para pular navegação.',
    after: 'Metadados em texto limpo com separador (·), link “Ir para o conteúdo principal”, Esc para fechar modais e retorno automático do foco.',
  },
];

export function InfoModal({
  open,
  onClose,
  initialSection = 'improvements',
  onLoadDemo,
  hasDemoOrData,
}: InfoModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        initialSection === 'about'
          ? 'Sobre o Movimento em Foco'
          : 'Melhorias de UX e Acessibilidade'
      }
      description={
        initialSection === 'about'
          ? 'Produto educacional do Programa de Mestrado Profissional em Educação Física (ProEF / UEM).'
          : 'Comparativo direto entre o protótipo original e esta prévia aprimorada.'
      }
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-6">
        {initialSection === 'improvements' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                Todas as 33 atividades, 33 critérios e 7 componentes motores do protótipo foram preservados integralmente.
              </p>
              {!hasDemoOrData && (
                <button
                  type="button"
                  onClick={() => {
                    onLoadDemo();
                    onClose();
                  }}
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

            <div className="divide-y border rounded-xl hc-border" style={{ borderColor: 'var(--line)' }}>
              {IMPROVEMENTS.map((item) => (
                <div key={item.area} className="p-4 space-y-1.5">
                  <p className="font-display font-bold text-base flex items-center gap-2">
                    <Check
                      className="w-4 h-4 shrink-0"
                      style={{ color: 'var(--lv-3)' }}
                      aria-hidden="true"
                    />
                    {item.area}
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3 text-sm pt-1">
                    <div>
                      <p className="font-bold text-xs mb-0.5" style={{ color: 'var(--muted)' }}>
                        Protótipo original
                      </p>
                      <p style={{ color: 'var(--muted)' }}>{item.before}</p>
                    </div>
                    <div>
                      <p className="font-bold text-xs mb-0.5" style={{ color: 'var(--lv-3)' }}>
                        Nesta versão
                      </p>
                      <p style={{ color: 'var(--ink)' }}>{item.after}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div
          className={initialSection === 'improvements' ? 'pt-4 border-t space-y-3' : 'space-y-4'}
          style={{ borderColor: 'var(--line)' }}
        >
          <h3 className="font-display font-bold text-lg">
            Produto educacional do ProEF
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>
            Este aplicativo surge como produto educacional do ProEF (Programa de Mestrado Profissional em Educação Física — UEM) e busca apoiar professores de Educação Física no trabalho e na observação pedagógica de 7 aspectos motores nos anos iniciais.
          </p>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            Observação importante: o aplicativo não faz diagnóstico, não substitui avaliação especializada e não armazena informações em servidores externos. Prefira usar códigos ou iniciais em vez de nomes completos de estudantes.
          </p>
          <div
            className="rounded-xl p-4 border hc-border text-sm space-y-1"
            style={{
              backgroundColor: 'var(--surface-alt)',
              borderColor: 'var(--line)',
            }}
          >
            <p>
              <strong>Autor:</strong> Daril dos Santos Junior
            </p>
            <p>
              <strong>Orientador:</strong> Prof. Dr. Rafael Campos Veloso
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
