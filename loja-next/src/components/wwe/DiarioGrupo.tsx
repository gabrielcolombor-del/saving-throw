'use client';

import { useMemo, useRef, useState, type MouseEvent } from 'react';
import type { EntradaDiario, LocalMapa } from '@/lib/wwe/regras';
import { Quadro, Titulo, cx, type Agir } from './ui';
import s from './wwe.module.css';

/*
 * Diário do grupo: o que a mesa descobriu, escrito por quem estava lá.
 * Todo mundo escreve; cada entrada pode citar NPCs e marcar um local no mapa.
 * Busca por palavra-chave e filtros por NPC e local rodam aqui na tela.
 */

type Rascunho = {
  id: number | null;
  dia: string;
  titulo: string;
  texto: string;
  npcs: string;
  local: LocalMapa;
};

/** Hoje no fuso de quem está jogando (não em UTC). */
const hoje = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const vazio = (): Rascunho => ({ id: null, dia: hoje(), titulo: '', texto: '', npcs: '', local: { nome: '', x: null, y: null } });

const dataLonga = (dia: string) => {
  const [a, m, d] = dia.split('-').map(Number);
  return new Date(a, m - 1, d).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
};

/** Para buscar sem se preocupar com acentos e maiúsculas. */
const simples = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

const temPino = (l: LocalMapa | null): l is LocalMapa & { x: number; y: number } =>
  !!l && l.x !== null && l.y !== null;

/** Reduz a imagem do mapa antes de enviar: o banco guarda uma só, de até ~2000 px. */
async function prepararImagem(arquivo: File): Promise<string> {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const escala = Math.min(1, 2000 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * escala);
    canvas.height = Math.round(img.naturalHeight * escala);
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function DiarioGrupo({
  diario,
  mapaVersao,
  agir,
  mestre,
  meuId,
  inerte = false,
}: {
  diario: EntradaDiario[];
  mapaVersao: number;
  agir: Agir;
  mestre: boolean;
  /** Ficha de quem está vendo (null = mestre). */
  meuId: string | null;
  /** Visão do jogador aberta pelo mestre: só leitura. */
  inerte?: boolean;
}) {
  const [busca, setBusca] = useState('');
  const [npc, setNpc] = useState('');
  const [local, setLocal] = useState('');
  const [rascunho, setRascunho] = useState<Rascunho | null>(null);
  const [marcando, setMarcando] = useState(false);
  const [apagando, setApagando] = useState<number | null>(null);
  const [enviandoMapa, setEnviandoMapa] = useState(false);
  const formulario = useRef<HTMLDivElement>(null);

  const npcs = useMemo(
    () => [...new Set(diario.flatMap((e) => e.npcs))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [diario],
  );
  const locais = useMemo(
    () =>
      [...new Set(diario.map((e) => e.local?.nome?.trim() ?? '').filter(Boolean))].sort((a, b) =>
        a.localeCompare(b, 'pt-BR'),
      ),
    [diario],
  );

  const filtradas = useMemo(() => {
    const termos = simples(busca).split(/\s+/).filter(Boolean);
    return diario.filter((e) => {
      if (npc && !e.npcs.includes(npc)) return false;
      if (local && e.local?.nome?.trim() !== local) return false;
      if (!termos.length) return true;
      const tudo = simples([e.titulo, e.texto, e.autor, e.local?.nome ?? '', ...e.npcs].join(' '));
      return termos.every((t) => tudo.includes(t));
    });
  }, [diario, busca, npc, local]);

  const porDia = useMemo(() => {
    const grupos: { dia: string; entradas: EntradaDiario[] }[] = [];
    for (const e of filtradas) {
      const g = grupos.at(-1);
      if (g?.dia === e.dia) g.entradas.push(e);
      else grupos.push({ dia: e.dia, entradas: [e] });
    }
    return grupos;
  }, [filtradas]);

  const podeMexer = (e: EntradaDiario) => !inerte && (mestre || e.autorId === meuId);
  const filtrando = !!(busca || npc || local);

  const abrirRascunho = (r: Rascunho) => {
    setRascunho(r);
    setMarcando(false);
    requestAnimationFrame(() => formulario.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const salvar = async () => {
    if (!rascunho) return;
    const ok = await agir('diarioSalvar', {
      id: rascunho.id,
      dia: rascunho.dia,
      titulo: rascunho.titulo,
      texto: rascunho.texto,
      npcs: rascunho.npcs.split(',').map((n) => n.trim()).filter(Boolean),
      local: rascunho.local,
    });
    if (ok) {
      setRascunho(null);
      setMarcando(false);
    }
  };

  const cliqueNoMapa = (ev: MouseEvent<HTMLDivElement>) => {
    if (!marcando || !rascunho) return;
    const r = ev.currentTarget.getBoundingClientRect();
    const x = Math.round(((ev.clientX - r.left) / r.width) * 1000) / 10;
    const y = Math.round(((ev.clientY - r.top) / r.height) * 1000) / 10;
    setRascunho({ ...rascunho, local: { ...rascunho.local, x, y } });
    setMarcando(false);
  };

  const pinos = diario.filter((e) => temPino(e.local));

  return (
    <>
      <Quadro titulo="Diário do grupo">
        <p className={s.apoio}>
          O que o grupo descobriu, sessão a sessão. Todo mundo escreve; cite os NPCs e marque o lugar no mapa para achar
          depois.
        </p>
      </Quadro>

      <Quadro
        titulo="Mapa"
        extra={
          marcando ? <span className={s.erro}>Toque no mapa para marcar o local</span> : undefined
        }
      >
        <div className={s.pilha}>
          {mapaVersao > 0 ? (
            <div
              className={cx(s.mapa, marcando && s.mapaMarcando)}
              onClick={cliqueNoMapa}
              role={marcando ? 'button' : undefined}
              aria-label={marcando ? 'Marcar o local no mapa' : undefined}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/wwe/mapa?v=${mapaVersao}`} alt="Mapa do grupo" draggable={false} />
              {pinos.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  className={cx(s.pino, local && e.local?.nome?.trim() === local && s.pinoAtivo)}
                  style={{ left: `${e.local!.x}%`, top: `${e.local!.y}%` }}
                  title={`${e.local!.nome || e.titulo}`}
                  aria-label={`Local: ${e.local!.nome || e.titulo}`}
                  onClick={(ev) => {
                    if (marcando) return;
                    ev.stopPropagation();
                    const nome = e.local!.nome?.trim();
                    if (nome) setLocal(local === nome ? '' : nome);
                    else setBusca(e.titulo);
                  }}
                />
              ))}
              {rascunho && temPino(rascunho.local) && (
                <span
                  className={cx(s.pino, s.pinoNovo)}
                  style={{ left: `${rascunho.local.x}%`, top: `${rascunho.local.y}%` }}
                  aria-hidden
                />
              )}
            </div>
          ) : (
            <p className={s.apoio}>
              {mestre ? 'Envie a imagem do mapa da campanha para o grupo marcar os lugares.' : 'O mestre ainda não enviou o mapa.'}
            </p>
          )}
          {mestre && !inerte && (
            <div className={s.linha}>
              <label className={cx(s.botao, s.botaoClaro)}>
                {enviandoMapa ? 'Enviando...' : mapaVersao > 0 ? 'Trocar o mapa' : 'Enviar o mapa'}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  disabled={enviandoMapa}
                  onChange={async (e) => {
                    const arquivo = e.target.files?.[0];
                    e.target.value = '';
                    if (!arquivo) return;
                    setEnviandoMapa(true);
                    try {
                      await agir('mapa', { imagem: await prepararImagem(arquivo) });
                    } finally {
                      setEnviandoMapa(false);
                    }
                  }}
                />
              </label>
              {mapaVersao > 0 && (
                <button type="button" className={s.ligacao} onClick={() => void agir('mapa', { imagem: '' })}>
                  Tirar o mapa
                </button>
              )}
            </div>
          )}
        </div>
      </Quadro>

      <Quadro titulo="Procurar">
        <div className={s.filtrosDiario}>
          <label className={s.campo}>
            <span className={s.rotulo}>Palavra-chave</span>
            <input
              className={s.entrada}
              type="search"
              value={busca}
              placeholder="ferrovia, xerife, ouro..."
              onChange={(e) => setBusca(e.target.value)}
            />
          </label>
          <label className={s.campo}>
            <span className={s.rotulo}>NPC</span>
            <select className={s.entrada} value={npc} onChange={(e) => setNpc(e.target.value)}>
              <option value="">Todos</option>
              {npcs.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label className={s.campo}>
            <span className={s.rotulo}>Local</span>
            <select className={s.entrada} value={local} onChange={(e) => setLocal(e.target.value)}>
              <option value="">Todos</option>
              {locais.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
        {filtrando && (
          <p className={s.apoio} style={{ marginTop: '0.75rem' }}>
            {filtradas.length} de {diario.length} entradas.{' '}
            <button
              type="button"
              className={s.ligacao}
              onClick={() => {
                setBusca('');
                setNpc('');
                setLocal('');
              }}
            >
              Limpar filtros
            </button>
          </p>
        )}
      </Quadro>

      {!inerte && (
        <div ref={formulario}>
          {rascunho ? (
            <Quadro titulo={rascunho.id === null ? 'Nova entrada' : 'Editar entrada'}>
              <div className={s.pilha}>
                <div className={s.filtrosDiario}>
                  <label className={s.campo}>
                    <span className={s.rotulo}>Dia da sessão</span>
                    <input
                      className={s.entrada}
                      type="date"
                      value={rascunho.dia}
                      onChange={(e) => setRascunho({ ...rascunho, dia: e.target.value })}
                    />
                  </label>
                  <label className={cx(s.campo, s.campoLargo)}>
                    <span className={s.rotulo}>Título</span>
                    <input
                      className={s.entrada}
                      value={rascunho.titulo}
                      maxLength={120}
                      placeholder="O que aconteceu, em poucas palavras"
                      onChange={(e) => setRascunho({ ...rascunho, titulo: e.target.value })}
                    />
                  </label>
                </div>
                <label className={s.campo}>
                  <span className={s.rotulo}>O que o grupo descobriu</span>
                  <textarea
                    className={s.entrada}
                    rows={7}
                    value={rascunho.texto}
                    maxLength={8000}
                    onChange={(e) => setRascunho({ ...rascunho, texto: e.target.value })}
                  />
                </label>
                <label className={s.campo}>
                  <span className={s.rotulo}>NPCs (separe por vírgula)</span>
                  <input
                    className={s.entrada}
                    value={rascunho.npcs}
                    list="wwe-npcs"
                    placeholder="Xerife Cole, Ma Baker"
                    onChange={(e) => setRascunho({ ...rascunho, npcs: e.target.value })}
                  />
                  <datalist id="wwe-npcs">
                    {npcs.map((n) => (
                      <option key={n} value={n} />
                    ))}
                  </datalist>
                </label>
                <div className={s.filtrosDiario}>
                  <label className={cx(s.campo, s.campoLargo)}>
                    <span className={s.rotulo}>Local</span>
                    <input
                      className={s.entrada}
                      value={rascunho.local.nome}
                      list="wwe-locais"
                      maxLength={80}
                      placeholder="Rio Seco, mina abandonada..."
                      onChange={(e) => setRascunho({ ...rascunho, local: { ...rascunho.local, nome: e.target.value } })}
                    />
                    <datalist id="wwe-locais">
                      {locais.map((n) => (
                        <option key={n} value={n} />
                      ))}
                    </datalist>
                  </label>
                  {mapaVersao > 0 && (
                    <div className={s.linha} style={{ alignSelf: 'end' }}>
                      <button
                        type="button"
                        className={cx(s.botao, s.botaoClaro)}
                        onClick={() => {
                          setMarcando(true);
                          document.querySelector(`.${s.mapa}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }}
                      >
                        {temPino(rascunho.local) ? 'Marcar de novo no mapa' : 'Marcar no mapa'}
                      </button>
                      {temPino(rascunho.local) && (
                        <button
                          type="button"
                          className={s.ligacao}
                          onClick={() => setRascunho({ ...rascunho, local: { ...rascunho.local, x: null, y: null } })}
                        >
                          Tirar do mapa
                        </button>
                      )}
                    </div>
                  )}
                </div>
                <div className={s.linha}>
                  <button
                    type="button"
                    className={s.botao}
                    disabled={!rascunho.titulo.trim() && !rascunho.texto.trim()}
                    onClick={() => void salvar()}
                  >
                    Salvar no diário
                  </button>
                  <button
                    type="button"
                    className={cx(s.botao, s.botaoClaro)}
                    onClick={() => {
                      setRascunho(null);
                      setMarcando(false);
                    }}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </Quadro>
          ) : (
            <button type="button" className={cx(s.botao, s.botaoLargo)} onClick={() => abrirRascunho(vazio())}>
              Escrever no diário
            </button>
          )}
        </div>
      )}

      {porDia.length === 0 && (
        <Quadro>
          <p className={s.apoio}>
            {diario.length === 0 ? 'Nada escrito ainda. A primeira página é de vocês.' : 'Nenhuma entrada com esses filtros.'}
          </p>
        </Quadro>
      )}

      {porDia.map((g) => (
        <section key={g.dia} className={s.paginaDiario}>
          <Titulo nivel="h2" className={s.diaDiario}>
            {dataLonga(g.dia)}
          </Titulo>
          {g.entradas.map((e) => (
            <article key={e.id} className={s.entradaDiario}>
              {e.titulo && (
                <Titulo nivel="h3" className={s.movimentoNome}>
                  {e.titulo}
                </Titulo>
              )}
              <p className={s.apoio}>por {e.autor}</p>
              {e.texto && <p className={s.textoDiario}>{e.texto}</p>}
              {(e.npcs.length > 0 || e.local) && (
                <div className={s.pericias}>
                  {e.npcs.map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={s.pericia}
                      aria-pressed={npc === n}
                      onClick={() => setNpc(npc === n ? '' : n)}
                    >
                      <i className="fa-solid fa-user" aria-hidden /> {n}
                    </button>
                  ))}
                  {e.local && (e.local.nome || temPino(e.local)) && (
                    <button
                      type="button"
                      className={s.pericia}
                      aria-pressed={!!e.local.nome && local === e.local.nome.trim()}
                      onClick={() => {
                        const nome = e.local?.nome?.trim();
                        if (nome) setLocal(local === nome ? '' : nome);
                        if (temPino(e.local))
                          document.querySelector(`.${s.mapa}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }}
                    >
                      <i className="fa-solid fa-location-dot" aria-hidden /> {e.local.nome || 'no mapa'}
                    </button>
                  )}
                </div>
              )}
              {podeMexer(e) && (
                <div className={s.linha} style={{ marginTop: '0.5rem' }}>
                  <button
                    type="button"
                    className={s.ligacao}
                    onClick={() =>
                      abrirRascunho({
                        id: e.id,
                        dia: e.dia,
                        titulo: e.titulo,
                        texto: e.texto,
                        npcs: e.npcs.join(', '),
                        local: e.local ?? { nome: '', x: null, y: null },
                      })
                    }
                  >
                    Editar
                  </button>
                  {apagando === e.id ? (
                    <>
                      <button
                        type="button"
                        className={s.ligacao}
                        onClick={async () => {
                          await agir('diarioExcluir', { id: e.id });
                          setApagando(null);
                        }}
                      >
                        Apagar de vez
                      </button>
                      <button type="button" className={s.ligacao} onClick={() => setApagando(null)}>
                        Manter
                      </button>
                    </>
                  ) : (
                    <button type="button" className={s.ligacao} onClick={() => setApagando(e.id)}>
                      Apagar
                    </button>
                  )}
                </div>
              )}
            </article>
          ))}
        </section>
      ))}
    </>
  );
}
