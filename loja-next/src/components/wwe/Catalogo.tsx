'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { GRANDE_CATALOGO, type ItemCatalogo } from '@/lib/wwe/grande-catalogo';
import { dinheiroTexto, semAcento, type FichaCompleta } from '@/lib/wwe/regras';
import { Titulo, cx, type Agir } from './ui';
import s from './wwe.module.css';

const CATEGORIAS = [...new Set(GRANDE_CATALOGO.map((i) => i.categoria))];
const normal = (t: string) => semAcento(t).toLowerCase();

/**
 * O Grande Catálogo inteiro. Todo mundo vê; o botão de preço só compra quando `podeComprar`
 * (ficha em montagem, ou loja aberta pelo mestre). Sem ficha (mestre), é só consulta.
 */
export function Catalogo({
  ficha: f,
  agir,
  podeComprar = false,
  aviso,
}: {
  ficha?: FichaCompleta;
  agir?: Agir;
  podeComprar?: boolean;
  /** Linha sobre o estado da loja, mostrada no topo. */
  aviso?: string;
}) {
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState<string | null>(null);
  const [comprando, setComprando] = useState<string | null>(null);
  const [comprada, setComprada] = useState<{ nome: string; onde: string; vez: number } | null>(null);
  const vez = useRef(0);

  useEffect(() => {
    if (!comprada) return;
    const t = setTimeout(() => setComprada(null), 2600);
    return () => clearTimeout(t);
  }, [comprada]);

  const lista = useMemo(() => {
    const q = normal(busca.trim());
    return GRANDE_CATALOGO.filter(
      (i) =>
        (!categoria || i.categoria === categoria) &&
        (!q || normal(`${i.nome} ${i.grupo} ${i.categoria} ${i.detalhe}`).includes(q)),
    );
  }, [busca, categoria]);

  const comprar = async (i: ItemCatalogo) => {
    if (!agir) return;
    setComprando(i.id);
    if (await agir('comprarItem', { item: i.id }))
      setComprada({ nome: i.nome, onde: i.dano ? 'Armas' : 'Itens', vez: ++vez.current });
    setComprando(null);
  };

  const porCategoria = CATEGORIAS.map((c) => [c, lista.filter((i) => i.categoria === c)] as const).filter(
    ([, itens]) => itens.length,
  );

  return (
    <div className={cx(s.pilha, s.catalogo)}>
      <div className={s.catalogoTopo}>
        <div className={s.pilhaCurta}>
          <span className={s.apoio}>
            Preço da primeira compra: o máximo da faixa. Depois, o Juiz combina o preço conforme a cidade.
          </span>
          {aviso && <strong className={podeComprar ? undefined : s.apoio}>{aviso}</strong>}
        </div>
        {f && (
          <span className={s.catalogoSaldo} aria-live="polite">
            <span className={s.apoio}>Seu dinheiro</span>
            <span className={s.dinheiro}>{dinheiroTexto(f.dinheiro)}</span>
          </span>
        )}
      </div>
      <input
        className={s.entrada}
        type="search"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Procurar no catálogo (corda, revólver, uísque...)"
        aria-label="Procurar no catálogo"
      />
      <div className={s.chips} role="group" aria-label="Seções do catálogo">
        <button
          type="button"
          className={cx(s.chip, !categoria && s.chipAtual)}
          aria-pressed={!categoria}
          onClick={() => setCategoria(null)}
        >
          Tudo
        </button>
        {CATEGORIAS.map((c) => (
          <button
            key={c}
            type="button"
            className={cx(s.chip, categoria === c && s.chipAtual)}
            aria-pressed={categoria === c}
            onClick={() => setCategoria(categoria === c ? null : c)}
          >
            {c}
          </button>
        ))}
      </div>
      {!porCategoria.length && <p className={s.apoio}>Nada no catálogo com esse nome.</p>}
      {porCategoria.map(([c, itens]) => (
        <section key={c} className={s.lojaGrupo}>
          <Titulo nivel="h3" className={s.lojaGrupoTitulo}>
            {c}
          </Titulo>
          <ul className={s.lojaLista}>
            {itens.map((i, n) => {
              const falta = f && i.preco !== null ? i.preco - f.dinheiro : 0;
              return (
                <li key={i.id} className={s.lojaArma} style={{ '--i': Math.min(n, 12) } as CSSProperties}>
                  <div className={s.lojaArmaInfo}>
                    <strong className={s.lojaArmaNome}>{i.nome}</strong>
                    <span className={s.lojaArmaDados}>
                      {i.grupo && <span>{i.grupo}</span>}
                      <span>{i.precoTexto}</span>
                      {i.espaco !== '—' && <span>espaço {i.espaco}</span>}
                    </span>
                    {i.detalhe && <span className={s.apoio}>{i.detalhe}</span>}
                  </div>
                  <div className={s.lojaComprar}>
                    {i.preco === null ? (
                      <span className={s.lojaFalta}>não se vende</span>
                    ) : f && podeComprar ? (
                      <>
                        <button
                          type="button"
                          className={cx(s.botao, s.lojaPreco)}
                          disabled={falta > 0 || comprando !== null}
                          aria-label={`Comprar ${i.nome} por ${dinheiroTexto(i.preco)}`}
                          onClick={() => void comprar(i)}
                        >
                          {comprando === i.id ? '...' : dinheiroTexto(i.preco)}
                        </button>
                        {falta > 0 && <span className={s.lojaFalta}>faltam {dinheiroTexto(falta)}</span>}
                      </>
                    ) : (
                      <span className={s.catalogoPreco}>{dinheiroTexto(i.preco)}</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {comprada && (
        <p key={comprada.vez} className={s.lojaRecibo} role="status">
          <i className="fa-solid fa-circle-check" aria-hidden /> {comprada.nome} foi para a sua ficha, em{' '}
          {comprada.onde}.
        </p>
      )}
    </div>
  );
}
