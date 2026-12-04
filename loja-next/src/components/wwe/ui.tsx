'use client';

import { useState, type ReactNode } from 'react';
import { MODOS, RESULTADOS, nomeAlvo, semAcento, type Modo, type Registro, type Rolagem } from '@/lib/wwe/regras';
import s from './wwe.module.css';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

/** Corpo de uma ação para /api/wwe/acao. Devolve true quando o servidor aceitou. */
export type Agir = (tipo: string, dados?: Record<string, unknown>) => Promise<boolean>;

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

export function Quadro({
  titulo,
  extra,
  cheio,
  children,
}: {
  titulo?: string;
  extra?: ReactNode;
  cheio?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={cheio ? s.quadroCheio : s.quadro}>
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
  return (
    <span className={s.passo} role="group" aria-label={rotulo}>
      <button
        type="button"
        className={s.botaoMini}
        aria-label={`Diminuir ${rotulo}`}
        disabled={valor <= min}
        onClick={() => mudar(valor - 1)}
      >
        <i className="fa-solid fa-minus" aria-hidden />
      </button>
      {!soBotoes && <span className={s.passoValor}>{sinal && valor > 0 ? `+${valor}` : valor}</span>}
      <button
        type="button"
        className={s.botaoMini}
        aria-label={`Aumentar ${rotulo}`}
        disabled={valor >= max}
        onClick={() => mudar(valor + 1)}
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
  return (
    <div
      className={cx(s.circulos, pequenos && s.circulosPequenos)}
      role="group"
      aria-label={`${rotulo}: ${marcados} de ${max} marcados`}
    >
      {Array.from({ length: max }, (_, i) => (
        <button
          key={i}
          type="button"
          className={cx(s.circulo, i < marcados && s.circuloMarcado)}
          aria-label={`${rotulo} ${i + 1}`}
          aria-pressed={i < marcados}
          disabled={!mudar}
          onClick={() => mudar?.(i + 1 === marcados ? i : i + 1)}
        >
          <i className={`fa-solid ${icone}`} aria-hidden />
        </button>
      ))}
    </div>
  );
}

export function EscolhaModo({ modo, mudar }: { modo: Modo; mudar: (m: Modo) => void }) {
  return (
    <div className={s.segmentos} role="group" aria-label="Modo da rolagem">
      {MODOS.map((m) => (
        <button
          key={m.id}
          type="button"
          className={s.segmento}
          aria-pressed={modo === m.id}
          onClick={() => mudar(m.id)}
        >
          {m.nome}
        </button>
      ))}
    </div>
  );
}

/** Texto do livro com **negrito**. */
export function TextoLivro({ children }: { children: string }) {
  return <>{children.split('**').map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : t))}</>;
}

const comSinal = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);

export function Resultado({ r, fechar }: { r: Rolagem; fechar: () => void }) {
  const info = RESULTADOS[r.resultado];
  return (
    <div className={s.resultado} role="status">
      <Quadro cheio>
        <div className={cx(s.linha, s.entre)}>
          <Titulo className={s.quadroTitulo}>{info.nome}</Titulo>
          <button type="button" className={s.botaoMini} aria-label="Fechar resultado" onClick={fechar}>
            <i className="fa-solid fa-xmark" aria-hidden />
          </button>
        </div>
        <p>
          {r.quem}, teste de {nomeAlvo(r.alvo)}
          {r.motivo && `: ${r.motivo}`}
        </p>
        <div className={s.dados}>
          <span className={s.dadoBloco}>
            <span className={cx(s.dado, s.dadoEsperanca)}>{r.esperanca}</span>
            Esperança
          </span>
          <span className={s.dadoBloco}>
            <span className={cx(s.dado, s.dadoMedo)}>{r.medo}</span>
            Medo
          </span>
          {r.descartado !== null && (
            <span className={s.dadoBloco}>
              <span className={cx(s.dado, s.dadoFora)}>{r.descartado}</span>
              Fora
            </span>
          )}
          <span>
            {comSinal(r.valor)}
            {r.ajuste !== 0 && ` ${comSinal(r.ajuste)}`}
          </span>
          <span className={s.total} aria-label={`Total ${r.total}`}>
            {r.total}
          </span>
        </div>
        <p>{info.texto}</p>
        {r.ganhos.length > 0 && <p className={s.apoio}>{r.ganhos.join(', ')}</p>}
      </Quadro>
    </div>
  );
}

export function Registros({ registros }: { registros: Registro[] }) {
  return (
    <Quadro titulo="Diário da mesa">
      {registros.length === 0 && <p className={s.apoio}>Os testes e acontecimentos da sessão aparecem aqui.</p>}
      <ol className={s.registros}>
        {registros.map(({ id, texto, secreto, rolagem: r }) => (
          <li key={id} className={s.registro}>
            {r ? (
              <>
                <strong>{r.quem}</strong> rolou {nomeAlvo(r.alvo)}: {r.total}{' '}
                <span className={s.registroResultado}>{RESULTADOS[r.resultado].nome}</span>
                <br />
                <span className={s.apoio}>
                  Esperança {r.esperanca}, Medo {r.medo} {comSinal(r.valor + r.ajuste)}
                  {r.motivo && `. ${r.motivo}`}
                </span>
              </>
            ) : (
              texto
            )}
            {secreto && <span className={s.apoio}> (só você vê)</span>}
          </li>
        ))}
      </ol>
    </Quadro>
  );
}
