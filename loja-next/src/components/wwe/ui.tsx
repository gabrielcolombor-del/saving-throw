'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { semAcento, type Registro } from '@/lib/wwe/regras';
import { Estrela } from './Ornamentos';
import s from './wwe.module.css';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

/** Corpo de uma ação para /api/wwe/acao. Devolve true quando o servidor aceitou. */
export type Agir = (tipo: string, dados?: Record<string, unknown>) => Promise<boolean>;

/**
 * Muda cada vez que a mesa termina de responder tudo o que foi enviado.
 * Até lá, botões de + e círculos mostram na hora o valor clicado (sem esperar o servidor).
 */
export const RodadaDaMesa = createContext(0);

/** Valor local enquanto o servidor não responde; depois, vale o que veio dele. */
function useOtimista(valor: number) {
  const rodada = useContext(RodadaDaMesa);
  const [pendente, setPendente] = useState<{ v: number; r: number } | null>(null);
  const atual = pendente && pendente.r === rodada ? pendente.v : valor;
  return [atual, (v: number) => setPendente({ v, r: rodada })] as const;
}

/** Todo título da mesa passa por aqui: Windlass e sem acentos (a fonte não tem). */
export function Titulo({
  children,
  nivel: Tag = 'h2',
  className,
}: {
  children: string;
  nivel?: 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
}) {
  const visivel = semAcento(children);
  return (
    <Tag className={cx(s.titulo, className)} aria-label={visivel === children || Tag === 'p' ? undefined : children}>
      {visivel}
    </Tag>
  );
}

/* ---------- Movimento ---------- */

const semMovimento = () =>
  typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let observador: IntersectionObserver | null = null;

/** Quadros entram na tela subindo um pouco, em cascata, quando aparecem na rolagem. */
function observar(el: HTMLElement) {
  if (typeof IntersectionObserver === 'undefined' || semMovimento()) {
    el.dataset.visto = '';
    return;
  }
  observador ??= new IntersectionObserver(
    (entradas) => {
      let n = 0;
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        const alvo = e.target as HTMLElement;
        alvo.style.setProperty('--atraso', `${Math.min(n++, 6) * 70}ms`);
        alvo.dataset.visto = '';
        observador?.unobserve(alvo);
      }
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.04 },
  );
  observador.observe(el);
  return () => observador?.unobserve(el);
}

export function useRevelar<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => (ref.current ? observar(ref.current) : undefined), []);
  return ref;
}

/**
 * Troca de tela com a View Transitions API quando o navegador tem: a tela velha sai, a nova
 * entra e o marcador da aba desliza. Sem a API (ou com "reduzir movimento"), só troca.
 */
export function comTransicao(trocar: () => void) {
  const d = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
  if (!d.startViewTransition || semMovimento()) return trocar();
  document.documentElement.dataset.wweTroca = '';
  const t = d.startViewTransition(() => flushSync(trocar));
  t.finished.finally(() => delete document.documentElement.dataset.wweTroca);
}

/** Número que vira como placa quando muda. */
export function Numero({ valor, className, sinal }: { valor: number; className?: string; sinal?: boolean }) {
  return (
    <span className={className}>
      <span key={valor} className={s.virar}>
        {sinal && valor > 0 ? `+${valor}` : valor}
      </span>
    </span>
  );
}

/** Barra do topo: estrela, abas (no celular viram barra de baixo) e Sair. */
export function Topo({
  abas,
  atual,
  mudar,
  sair,
  rotulo,
}: {
  abas: readonly (readonly [id: string, nome: string, icone: string])[];
  atual: string;
  mudar: (id: string) => void;
  sair?: () => void;
  rotulo: string;
}) {
  return (
    <header className={s.topo}>
      <div className={s.topoMarca}>
        <Estrela className={s.topoEstrela} />
        <Titulo nivel="p" className={s.marca}>
          WWE
        </Titulo>
      </div>
      <nav className={s.topoAbas} aria-label={rotulo}>
        {abas.map(([id, nome, icone]) => (
          <button
            key={id}
            type="button"
            className={s.aba}
            aria-current={atual === id ? 'page' : undefined}
            onClick={() => atual !== id && comTransicao(() => mudar(id))}
          >
            <i className={`fa-solid ${icone}`} aria-hidden />
            <span>{nome}</span>
            {atual === id && <span className={s.abaMarca} style={{ viewTransitionName: 'wwe-aba' }} aria-hidden />}
          </button>
        ))}
      </nav>
      <div className={s.topoFim}>
        {sair && (
          <button type="button" className={cx(s.botao, s.botaoClaro, s.botaoSair)} onClick={sair}>
            <i className="fa-solid fa-door-open" aria-hidden />
            <span>Sair</span>
          </button>
        )}
      </div>
      <span className={s.progresso} aria-hidden />
    </header>
  );
}

/* ---------- Molduras ---------- */

export type Moldura = 'corda' | 'cantoneira' | 'bilhete' | 'ingresso' | 'couro' | 'placa';

const CLASSE_MOLDURA: Record<Moldura, string> = {
  corda: s.molduraCorda,
  cantoneira: s.molduraCantoneira,
  bilhete: s.molduraBilhete,
  ingresso: s.molduraIngresso,
  couro: s.molduraCouro,
  placa: s.molduraPlaca,
};

/** Moldura de cada quadro pelo título, para a página alternar os estilos sem repetir vizinhos. */
const MOLDURA_POR_TITULO: Record<string, Moldura> = {
  atributos: 'couro',
  antecedentes: 'cantoneira',
  pericias: 'ingresso',
  combate: 'corda',
  'circulos de vida': 'cantoneira',
  'circulos de dor': 'bilhete',
  habilidades: 'corda',
  itens: 'couro',
  armas: 'placa',
  montaria: 'corda',
  'nivel de fidelidade': 'placa',
  dinheiro: 'ingresso',
  contatos: 'bilhete',
  anotacoes: 'bilhete',
  'diario da mesa': 'bilhete',
  'diario do grupo': 'cantoneira',
  mapa: 'corda',
  procurar: 'ingresso',
  'nova entrada': 'bilhete',
  'editar entrada': 'bilhete',
  'monte seu personagem': 'cantoneira',
  'novo npc': 'corda',
  'controle do mestre': 'cantoneira',
  'o que os jogadores podem fazer': 'corda',
  'contas dos jogadores': 'ingresso',
};

function molduraDe(titulo: string | undefined, cheio: boolean | undefined): Moldura {
  const chave = semAcento(titulo ?? '').toLowerCase();
  if (MOLDURA_POR_TITULO[chave]) return MOLDURA_POR_TITULO[chave];
  if (chave.startsWith('nivel')) return 'cantoneira';
  return cheio ? 'placa' : 'cantoneira';
}

export function Quadro({
  titulo,
  extra,
  cheio,
  moldura,
  className,
  children,
}: {
  titulo?: string;
  extra?: ReactNode;
  cheio?: boolean;
  moldura?: Moldura;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRevelar<HTMLElement>();
  return (
    <section
      ref={ref}
      className={cx(
        cheio ? s.quadroCheio : s.quadro,
        CLASSE_MOLDURA[moldura ?? molduraDe(titulo, cheio)],
        s.revelar,
        className,
      )}
    >
      {titulo && (
        <div className={s.cabecalhoQuadro}>
          <Titulo className={s.quadroTitulo}>{titulo}</Titulo>
          {extra}
        </div>
      )}
      {children}
    </section>
  );
}

/**
 * Campo que salva ao sair dele. Enquanto se digita vale o rascunho, então a atualização
 * automática da mesa não apaga o que está sendo escrito.
 */
export function Texto({
  valor,
  salvar,
  rotulo,
  mostrarRotulo,
  area,
  className,
  disabled,
  placeholder,
  filtro = (t) => t,
  maxLength,
}: {
  valor: string;
  salvar: (v: string) => Promise<unknown>;
  rotulo: string;
  mostrarRotulo?: boolean;
  area?: boolean;
  className?: string;
  disabled?: boolean;
  placeholder?: string;
  filtro?: (t: string) => string;
  maxLength?: number;
}) {
  const [rascunho, setRascunho] = useState<string | null>(null);
  const props = {
    className: className ?? s.entrada,
    'aria-label': rotulo,
    disabled,
    placeholder: disabled ? '' : placeholder,
    maxLength,
    // Fora de edição o título aparece filtrado (sem acentos); editando, aparece o texto real.
    value: rascunho ?? filtro(valor),
    onFocus: () => setRascunho(valor),
    onChange: (e: { target: { value: string } }) => setRascunho(e.target.value),
    onBlur: async () => {
      if (rascunho !== null && rascunho !== valor) await salvar(rascunho);
      setRascunho(null);
    },
  };
  const campo = area ? (
    <textarea {...props} />
  ) : (
    <input type="text" {...props} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
  );
  if (!mostrarRotulo) return campo;
  return (
    <label className={s.campo}>
      <span className={s.rotulo}>{rotulo}</span>
      {campo}
    </label>
  );
}

export function Passo({
  valor,
  mudar,
  rotulo,
  min = 0,
  max = 99,
  sinal,
  soBotoes,
}: {
  valor: number;
  mudar: (v: number) => void;
  rotulo: string;
  min?: number;
  max?: number;
  sinal?: boolean;
  /** quando o valor já aparece ao lado */
  soBotoes?: boolean;
}) {
  const [atual, mostrar] = useOtimista(valor);
  const ir = (v: number) => {
    mostrar(v);
    mudar(v);
  };
  return (
    <span className={s.passo} role="group" aria-label={rotulo}>
      <button
        type="button"
        className={s.botaoMini}
        aria-label={`Diminuir ${rotulo}`}
        disabled={atual <= min}
        onClick={() => ir(atual - 1)}
      >
        <i className="fa-solid fa-minus" aria-hidden />
      </button>
      {!soBotoes && <Numero className={s.passoValor} valor={atual} sinal={sinal} />}
      <button
        type="button"
        className={s.botaoMini}
        aria-label={`Aumentar ${rotulo}`}
        disabled={atual >= max}
        onClick={() => ir(atual + 1)}
      >
        <i className="fa-solid fa-plus" aria-hidden />
      </button>
    </span>
  );
}

/** Círculos riscáveis da ficha. Clicar no último marcado desmarca só ele. */
export function Circulos({
  rotulo,
  icone,
  marcados,
  max,
  mudar,
  pequenos,
}: {
  rotulo: string;
  icone: string;
  marcados: number;
  max: number;
  mudar?: (v: number) => void;
  pequenos?: boolean;
}) {
  const [atual, mostrar] = useOtimista(marcados);
  return (
    <div
      className={cx(s.circulos, pequenos && s.circulosPequenos)}
      role="group"
      aria-label={`${rotulo}: ${atual} de ${max} marcados`}
    >
      {Array.from({ length: max }, (_, i) => (
        <button
          key={i}
          type="button"
          className={cx(s.circulo, i < atual && s.circuloMarcado)}
          aria-label={`${rotulo} ${i + 1}`}
          aria-pressed={i < atual}
          disabled={!mudar}
          onClick={() => {
            if (!mudar) return;
            const v = i + 1 === atual ? i : i + 1;
            mostrar(v);
            mudar(v);
          }}
        >
          <i className={`fa-solid ${icone}`} aria-hidden />
        </button>
      ))}
    </div>
  );
}

/** Texto do livro com **negrito**. */
export function TextoLivro({ children }: { children: string }) {
  return <>{children.split('**').map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : t))}</>;
}

export function Registros({ registros }: { registros: Registro[] }) {
  return (
    <Quadro titulo="Diário da mesa">
      {registros.length === 0 && <p className={s.apoio}>Fichas concluídas, níveis e outros marcos aparecem aqui.</p>}
      <ol className={s.registros}>
        {registros.map(({ id, texto, secreto }) => (
          <li key={id} className={s.registro}>
            {texto}
            {secreto && <span className={s.apoio}> (só você vê)</span>}
          </li>
        ))}
      </ol>
    </Quadro>
  );
}
