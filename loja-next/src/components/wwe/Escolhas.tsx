'use client';

import { useState } from 'react';
import { escolhasDa, lacunasDa, problemaEscolhas, type Escolhas, type FichaCompleta } from '@/lib/wwe/regras';
import { Quadro, Titulo, TextoLivro, cx, type Agir } from './ui';
import s from './wwe.module.css';

/**
 * Quem o personagem é: Origem, Instinto, Aparência, Posses Especiais e a frase da Trilha de Redenção.
 * Escolhido uma vez; depois de concluído vira um resumo no topo da ficha e só o mestre reabre.
 */
export function EscolherQuemE({ ficha: f, agir }: { ficha: FichaCompleta; agir: Agir }) {
  const c = escolhasDa(f.classe);
  const [e, setE] = useState<Escolhas>(() => ({
    ...f.escolhas,
    aparencia: c ? c.aparencia.map((_, i) => f.escolhas.aparencia[i] ?? '') : [],
    lacunas: c ? (lacunasDa(c.trilha.frase).slice(1).map((_, i) => f.escolhas.lacunas[i] ?? '') as string[]) : [],
  }));
  const [confirmar, setConfirmar] = useState(false);
  if (!c) return null;
  const problema = problemaEscolhas(f, e);
  const origem = c.origens.find((o) => o.id === e.origem);
  const instintoProprio = !!e.instinto && !c.instintos.some((i) => i.nome === e.instinto);
  const mudar = (parcial: Partial<Escolhas>) => {
    setConfirmar(false);
    setE({ ...e, ...parcial });
  };
  const partes = lacunasDa(c.trilha.frase);

  return (
    <Quadro titulo="Quem você é">
      <div className={s.pilha}>
        <p className={s.apoio}>
          Escolha uma vez. Depois de concluir, isto fica guardado no topo da ficha e só o mestre pode reabrir.
        </p>

        <Titulo nivel="h3" className={s.atributoNome}>
          Origem
        </Titulo>
        {c.origens.map((o) => (
          <label key={o.id} className={s.habilidade}>
            <input type="radio" name="origem" checked={e.origem === o.id} onChange={() => mudar({ origem: o.id })} />
            <span>
              <strong>{o.nome}</strong>
              <span className={s.habilidadeTexto}>
                <TextoLivro>{o.texto}</TextoLivro>
              </span>
            </span>
          </label>
        ))}
        {origem?.pergunta && (
          <label className={s.pilhaCurta}>
            <span className={s.rotulo}>Resposta da sua Origem</span>
            <input
              className={s.entrada}
              value={e.origemNota}
              maxLength={200}
              onChange={(x) => mudar({ origemNota: x.target.value })}
              placeholder={origem.texto.match(/([^.?!]*\?)\s*_{3,}/)?.[1]?.trim() ?? 'Responda a pergunta da Origem'}
            />
          </label>
        )}

        <Titulo nivel="h3" className={s.atributoNome}>
          Instinto
        </Titulo>
        <div className={s.escolhaGrade}>
          {c.instintos.map((i) => (
            <label key={i.nome} className={s.habilidade}>
              <input
                type="radio"
                name="instinto"
                checked={e.instinto === i.nome}
                onChange={() => mudar({ instinto: i.nome })}
              />
              <span>
                <strong>{i.nome}:</strong> {i.texto}
              </span>
            </label>
          ))}
        </div>
        {c.instintoLivre && (
          <input
            className={s.entrada}
            value={instintoProprio ? e.instinto : ''}
            maxLength={120}
            onChange={(x) => mudar({ instinto: x.target.value })}
            placeholder="Ou escreva o seu Instinto"
            aria-label="Instinto próprio"
          />
        )}

        <Titulo nivel="h3" className={s.atributoNome}>
          Aparência
        </Titulo>
        <p className={s.apoio}>Uma em cada linha, ou invente a sua.</p>
        {c.aparencia.map((linha, n) => {
          const atual = e.aparencia[n] ?? '';
          const propria = !!atual && !linha.includes(atual);
          const trocar = (v: string) => mudar({ aparencia: e.aparencia.map((a, j) => (j === n ? v : a)) });
          return (
            <div key={n} className={s.chips} role="radiogroup" aria-label={`Aparência, linha ${n + 1}`}>
              {linha.map((op) => (
                <button
                  key={op}
                  type="button"
                  role="radio"
                  aria-checked={atual === op}
                  className={cx(s.chip, atual === op && s.chipAtual)}
                  onClick={() => trocar(op)}
                >
                  {op}
                </button>
              ))}
              <input
                className={cx(s.entrada, s.chipEntrada)}
                value={propria ? atual : ''}
                maxLength={80}
                onChange={(x) => trocar(x.target.value)}
                placeholder="ou invente"
                aria-label={`Aparência própria, linha ${n + 1}`}
              />
            </div>
          );
        })}

        <Titulo nivel="h3" className={s.atributoNome}>
          {`Posses especiais (${e.posses.length} de ${c.possesQtd})`}
        </Titulo>
        {c.posses.map((p) => {
          const marcada = e.posses.includes(p.nome);
          const cheia = !marcada && e.posses.length >= c.possesQtd;
          return (
            <label key={p.nome} className={cx(s.habilidade, cheia && s.habilidadeTravada)}>
              <input
                type="checkbox"
                checked={marcada}
                disabled={cheia}
                onChange={() =>
                  mudar({ posses: marcada ? e.posses.filter((x) => x !== p.nome) : [...e.posses, p.nome] })
                }
              />
              <span>
                <strong>{p.nome}:</strong>{' '}
                <span style={{ whiteSpace: 'pre-line' }}>
                  <TextoLivro>{p.texto}</TextoLivro>
                </span>
              </span>
            </label>
          );
        })}

        <Titulo nivel="h3" className={s.atributoNome}>
          {`Trilha de redenção (${c.trilha.tema})`}
        </Titulo>
        <p className={s.frase}>
          {partes.map((parte, i) => (
            <span key={i}>
              <TextoLivro>{parte}</TextoLivro>
              {i < partes.length - 1 && (
                <input
                  className={cx(s.entrada, s.lacuna)}
                  value={e.lacunas[i] ?? ''}
                  maxLength={120}
                  onChange={(x) => mudar({ lacunas: e.lacunas.map((l, j) => (j === i ? x.target.value : l)) })}
                  aria-label={`Lacuna ${i + 1} da Trilha`}
                />
              )}
            </span>
          ))}
        </p>
        <p className={s.apoio}>
          <TextoLivro>{c.trilha.regra}</TextoLivro>
        </p>

        {problema && <p className={s.apoio}>{problema}</p>}
        {confirmar && !problema && (
          <p className={s.erro}>Depois de concluir, só o mestre pode mudar estas escolhas. Confirma?</p>
        )}
        <button
          type="button"
          className={cx(s.botao, s.botaoLargo)}
          disabled={!!problema}
          onClick={() => {
            if (!confirmar) return setConfirmar(true);
            void agir('concluirEscolhas', { escolhas: e });
          }}
        >
          {problema ? 'Complete as escolhas para concluir' : confirmar ? 'Sim, concluir' : 'Concluir quem eu sou'}
        </button>
      </div>
    </Quadro>
  );
}

/** Resumo travado, junto do nome. */
export function ResumoQuemE({
  ficha: f,
  mestre,
  reabrir,
}: {
  ficha: FichaCompleta;
  mestre: boolean;
  reabrir: () => void;
}) {
  const c = escolhasDa(f.classe);
  if (!c) return null;
  const e = f.escolhas;
  const origem = c.origens.find((o) => o.id === e.origem);
  const instinto = c.instintos.find((i) => i.nome === e.instinto);
  const partes = lacunasDa(c.trilha.frase);
  const posse = (nome: string) => c.posses.find((p) => p.nome === nome);
  return (
    <details className={s.quemE}>
      <summary>
        <span>
          <strong>{origem?.nome ?? e.origem}</strong>
          {e.origemNota && ` (${e.origemNota})`} · Instinto: <strong>{e.instinto}</strong> ·{' '}
          {e.aparencia.join(', ')} · Posses: {e.posses.join(', ')}
        </span>
      </summary>
      <dl>
        <dt>Origem</dt>
        <dd style={{ whiteSpace: 'pre-line' }}>
          <TextoLivro>{origem?.texto ?? ''}</TextoLivro>
          {e.origemNota && (
            <>
              <br />
              <em>Resposta: {e.origemNota}</em>
            </>
          )}
        </dd>
        <dt>Instinto</dt>
        <dd>{instinto ? `${instinto.nome}: ${instinto.texto}` : e.instinto}</dd>
        <dt>Aparência</dt>
        <dd>{e.aparencia.join(' · ')}</dd>
        <dt>Posses especiais</dt>
        <dd>
          {e.posses.map((nome) => (
            <span key={nome} style={{ display: 'block', whiteSpace: 'pre-line' }}>
              <strong>{nome}:</strong> <TextoLivro>{posse(nome)?.texto ?? ''}</TextoLivro>
            </span>
          ))}
        </dd>
        <dt>Trilha de Redenção ({c.trilha.tema})</dt>
        <dd>{partes.map((p, i) => (i < partes.length - 1 ? p + (e.lacunas[i] ?? '') : p)).join('')}</dd>
      </dl>
      {mestre && (
        <button type="button" className={s.ligacao} onClick={reabrir}>
          Reabrir as escolhas para o jogador
        </button>
      )}
    </details>
  );
}

/** Os passos da Trilha, marcados durante o jogo quando a mesa combina que valeram. */
export function TrilhaRedencao({ ficha: f, mestre, agir }: { ficha: FichaCompleta; mestre: boolean; agir: Agir }) {
  const c = escolhasDa(f.classe);
  if (!c || !f.escolhas.concluida) return null;
  const t = c.trilha;
  const partes = lacunasDa(t.frase);
  const ultimo = t.passos.length - 1;
  const faltaAntes = t.passos.slice(0, ultimo).some((_, j) => !f.escolhas.passos[j]);
  return (
    <Quadro titulo={`Trilha de redenção (${t.tema})`} moldura="bilhete">
      <div className={s.pilha}>
        <p className={s.frase}>
          {partes.map((p, i) => (
            <span key={i}>
              <TextoLivro>{p}</TextoLivro>
              {i < partes.length - 1 && <strong>{f.escolhas.lacunas[i]}</strong>}
            </span>
          ))}
        </p>
        <p className={s.apoio}>
          <TextoLivro>{t.regra}</TextoLivro>
        </p>
        {t.passos.map((passo, i) => {
          const feito = !!f.escolhas.passos[i];
          const travado = (feito && !mestre) || (!feito && i === ultimo && faltaAntes && !mestre);
          return (
            <label key={i} className={cx(s.habilidade, travado && !feito && s.habilidadeTravada)}>
              <input
                type="checkbox"
                checked={feito}
                disabled={travado}
                onChange={() => void agir('passoTrilha', { passo: i, marcar: !feito })}
              />
              <span>
                <TextoLivro>{passo}</TextoLivro>
              </span>
            </label>
          );
        })}
        <p className={s.apoio}>
          <TextoLivro>{t.redencao}</TextoLivro>
        </p>
      </div>
    </Quadro>
  );
}
