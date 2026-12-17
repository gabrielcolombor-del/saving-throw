'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ARMAS_CATALOGO, type ArmaCatalogo } from '@/lib/wwe/catalogo';
import { classePorId, type Habilidade } from '@/lib/wwe/classes';
import {
  ANTECEDENTES,
  ATRIBUTOS,
  EFEITOS_DOR,
  FIDELIDADE,
  DEFESA_MAX,
  DEFESA_MIN,
  MAX_ANTECEDENTE,
  MAX_DOR,
  NIVEIS_CONTATO,
  PERICIAS,
  maxAcoes,
  maxMovimentos,
  maxVida,
  maxVidaMontaria,
  bloqueioHabilidade,
  vagasHabilidade,
  vezesDa,
  semAcento,
  type Arma,
  type Contato,
  type Destino,
  type FichaCompleta,
  type Item,
  type PermissaoId,
} from '@/lib/wwe/regras';
import { EscolherQuemE, ResumoQuemE, TrilhaRedencao } from './Escolhas';
import { Circulos, Numero, Passo, Quadro, Texto, TextoLivro, Titulo, cx, type Agir } from './ui';
import s from './wwe.module.css';

/**
 * A ficha, igual para jogador e mestre: acompanha o que acontece na mesa física.
 * O jogador mexe no que o mestre liberou (`pode`); o mestre também altera os números.
 */
export function Ficha({
  ficha: f,
  agir: agirMesa,
  pode,
  mestre = false,
  destinos = [],
}: {
  ficha: FichaCompleta;
  agir: Agir;
  pode: (p: PermissaoId) => boolean;
  mestre?: boolean;
  /** Outras fichas da mesa, para transferir dinheiro. */
  destinos?: Destino[];
}) {
  const agir: Agir = (tipo, dados) => agirMesa(tipo, { ...dados, fichaId: f.id });
  const editar = (campo: string, valor: unknown) => agir('editar', { campo, valor });
  const escrever = (campo: string) => (valor: string) => agir('escrever', { campo, valor });
  // Vida, Dor, usos, XP, montaria e anotações o jogador marca sozinho; o resto o mestre libera.
  const marcar = (campo: string) => (valor: number) => void agir('marcar', { campo, valor });
  const podeEscrever = true;
  const podeInventario = pode('inventario');
  const classe = classePorId(f.classe);
  const vidaCheia = f.vida >= maxVida(f);

  return (
    <>
      <header className={s.fichaNome}>
        <Texto
          rotulo="Nome do personagem"
          className={s.entradaNome}
          valor={f.nome}
          salvar={escrever('nome')}
          disabled={!podeEscrever}
          filtro={semAcento}
          maxLength={60}
        />
        <p>
          {classe && (
            <>
              <strong>{classe.nome}</strong>, nível {f.nivel}. Atributo principal: {classe.principal}.
            </>
          )}
          {!classe && <>Nível {f.nivel}</>}
        </p>
        <Texto
          rotulo="Conceito"
          valor={f.conceito}
          salvar={escrever('conceito')}
          disabled={!podeEscrever}
          placeholder="Conceito: quem é você, em uma frase curta?"
          maxLength={200}
        />
        {f.escolhas.concluida && (
          <ResumoQuemE ficha={f} mestre={mestre} reabrir={() => void editar('reabrirEscolhas', true)} />
        )}
      </header>

      {!f.escolhas.concluida && classe && <EscolherQuemE key={f.id} ficha={f} agir={agir} />}

      <div className={s.fichaMetade}>
        <Quadro cheio titulo="Atributos">
          <div className={s.pilha}>
            {ATRIBUTOS.map((a) => (
              <div key={a.id} className={s.atributo}>
                <span className={s.atributoCaixa} aria-label={`${a.nome} ${f.atributos[a.id]}`}>
                  <span key={f.atributos[a.id]} className={s.virar}>
                    {f.atributos[a.id]}
                  </span>
                </span>
                <div>
                  <Titulo nivel="h3" className={s.atributoNome}>
                    {a.nome}
                  </Titulo>
                  <span className={s.apoio}>{a.efeito}</span>
                  {mestre && (
                    <div>
                      <Passo
                        rotulo={a.nome}
                        valor={f.atributos[a.id]}
                        max={9}
                        soBotoes
                        mudar={(v) => void editar(a.id, v)}
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Quadro>

        <Quadro titulo="Antecedentes">
          <div className={s.antecedentes}>
            {ANTECEDENTES.map((a) => (
              <div key={a.id} className={s.antecedente}>
                <span className={s.antecedenteNome} title={a.dica} aria-label={`${a.nome} ${f.antecedentes[a.id]}`}>
                  <i className={`fa-solid ${a.icone}`} aria-hidden />
                  {semAcento(a.nome)}
                </span>
                <div className={s.bolinhas}>
                  {Array.from({ length: MAX_ANTECEDENTE }, (_, i) => {
                    const cheia = i < f.antecedentes[a.id];
                    const classeBolinha = cx(s.bolinha, cheia && s.bolinhaCheia);
                    return mestre ? (
                      <button
                        key={i}
                        type="button"
                        className={classeBolinha}
                        aria-label={`${a.nome}: definir ${i + 1}`}
                        aria-pressed={cheia}
                        onClick={() =>
                          void editar(`antecedente:${a.id}`, i + 1 === f.antecedentes[a.id] ? i : i + 1)
                        }
                      />
                    ) : (
                      <span key={i} className={classeBolinha} aria-hidden />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </Quadro>
      </div>

      <Pericias
        ficha={f}
        mestre={mestre}
        treinar={pode('evoluir')}
        alternar={(nome) => void (mestre ? editar('pericia', nome) : agir('pericia', { nome }))}
      />

      <Quadro titulo="Combate">
        <div className={s.numeros}>
          <div className={s.numero}>
            <Titulo nivel="h3" className={s.numeroNome}>
              Movimentos
            </Titulo>
            <Numero className={s.numeroValor} valor={maxMovimentos(f)} />
          </div>
          <div className={s.numero}>
            <Titulo nivel="h3" className={s.numeroNome}>
              Ações de combate
            </Titulo>
            <Numero className={s.numeroValor} valor={maxAcoes(f)} />
          </div>
          <div className={s.numero}>
            <Titulo nivel="h3" className={s.numeroNome}>
              Defesa
            </Titulo>
            {mestre ? (
              <Passo
                rotulo="defesa"
                valor={f.defesa}
                min={DEFESA_MIN}
                max={DEFESA_MAX}
                sinal
                mudar={(v) => void editar('defesa', v)}
              />
            ) : (
              <Numero className={s.numeroValor} valor={f.defesa} sinal />
            )}
          </div>
        </div>
      </Quadro>

      <Quadro titulo="Círculos de vida">
        <Circulos
          rotulo="Círculos de vida"
          icone="fa-skull"
          marcados={f.vida}
          max={maxVida(f)}
          mudar={marcar('vida')}
        />
        <p className={vidaCheia ? s.erro : s.apoio} style={{ marginTop: '0.75rem' }}>
          {vidaCheia
            ? 'Estado crítico: hora do Teste de Morte.'
            : 'Marque um por ferimento letal, como tiros e cortes profundos.'}
        </p>
      </Quadro>
      <Quadro titulo="Círculos de dor">
        <Circulos
          rotulo="Círculos de dor"
          icone="fa-hand-fist"
          marcados={f.dor}
          max={MAX_DOR}
          mudar={marcar('dor')}
        />
        {f.dor >= MAX_DOR && (
          <p className={s.erro} style={{ marginTop: '0.75rem' }}>
            Dor no limite: o próximo dano vai para a Vida.
          </p>
        )}
        <ol className={s.efeitos}>
          {EFEITOS_DOR.map(([nome, efeito], i) => (
            <li key={nome}>
              <strong>
                {i + 1}. {nome}
              </strong>
              <span>{efeito}</span>
            </li>
          ))}
        </ol>
      </Quadro>

      <Quadro titulo="Habilidades">
        <div className={s.pilha}>
          {f.recursos.map((r) => (
            <div key={r.id} className={s.linha}>
              <strong>{r.nome}</strong>
              <Circulos
                rotulo={`${r.nome}, usos gastos`}
                icone="fa-star"
                marcados={r.usado}
                max={r.max}
                mudar={(valor) => void agir('recurso', { id: r.id, valor })}
                pequenos
              />
            </div>
          ))}
          <Habilidades
            ficha={f}
            mestre={mestre}
            pode={mestre || pode('habilidades')}
            marcar={(id, marcar) => void agir('habilidade', { id, marcar })}
          />
        </div>
      </Quadro>

      <div className={s.fichaMetade}>
        <Tabela<Item>
          titulo="Itens"
          linhas={f.itens}
          colunas={[
            { campo: 'nome', nome: 'Item', max: 120 },
            { campo: 'espaco', nome: 'Espaço', max: 10 },
          ]}
          nova={{ nome: '', espaco: '1' }}
          salvar={podeInventario ? (valor) => agir('itens', { valor }) : undefined}
        />
        <Tabela<Arma>
          titulo="Armas"
          linhas={f.armas}
          colunas={[
            { campo: 'nome', nome: 'Arma', max: 120 },
            { campo: 'espaco', nome: 'Espaço', max: 10 },
            { campo: 'dano', nome: 'Dano', max: 40 },
          ]}
          nova={{ nome: '', espaco: '1', dano: '' }}
          salvar={podeInventario ? (valor) => agir('armas', { valor }) : undefined}
        />
      </div>

      <div className={s.fichaMetade}>
        <Quadro titulo="Montaria">
          <div className={s.pilha}>
            <Texto
              rotulo="Nome da montaria"
              mostrarRotulo
              valor={f.montaria.nome}
              salvar={escrever('montaria')}
              disabled={!podeEscrever}
              maxLength={60}
            />
            <div className={s.numeros}>
              {(['potencia', 'resistencia'] as const).map((campo) => {
                const nome = campo === 'potencia' ? 'Potência' : 'Resistência';
                return (
                  <div key={campo} className={s.numero}>
                    <Titulo nivel="h3" className={s.numeroNome}>
                      {nome}
                    </Titulo>
                    <Passo
                      rotulo={nome}
                      valor={f.montaria[campo]}
                      max={9}
                      mudar={(v) => void agir('montaria', { campo, valor: v })}
                    />
                  </div>
                );
              })}
            </div>
            <span className={s.rotulo}>Dor da montaria</span>
            <Circulos
              rotulo="Dor da montaria"
              icone="fa-hand-fist"
              marcados={f.montaria.dor}
              max={MAX_DOR}
              mudar={marcar('montariaDor')}
              pequenos
            />
            <span className={s.rotulo}>Vida da montaria</span>
            <Circulos
              rotulo="Vida da montaria"
              icone="fa-skull"
              marcados={f.montaria.vida}
              max={maxVidaMontaria(f)}
              mudar={marcar('montariaVida')}
              pequenos
            />
          </div>
        </Quadro>
        <Quadro cheio titulo="Nível de fidelidade">
          <div className={s.fidelidade}>
            {FIDELIDADE.map((texto, i) => (
              <button
                key={i}
                type="button"
                className={cx(s.fidelidadeLinha, i === f.montaria.fidelidade && s.fidelidadeAtual)}
                aria-pressed={i === f.montaria.fidelidade}
                onClick={() => void agir('montaria', { campo: 'fidelidade', valor: i })}
              >
                <span className={s.fidelidadeNum}>{i}</span>
                {texto}
              </button>
            ))}
          </div>
        </Quadro>
      </div>

      <Dinheiro
        ficha={f}
        pode={mestre || pode('dinheiro')}
        podeComprar={mestre || pode('compras')}
        destinos={destinos}
        agir={agir}
      />

      <Contatos
        contatos={f.contatos}
        mestre={mestre}
        salvar={podeInventario ? (valor) => agir('contatos', { valor }) : undefined}
      />

      <TrilhaRedencao ficha={f} mestre={mestre} agir={agir} />

      <Quadro titulo="Anotações">
        <Texto
          rotulo="Anotações"
          area
          valor={f.anotacoes}
          salvar={escrever('anotacoes')}
          disabled={!podeEscrever}
          placeholder="Pistas, dívidas, nomes e rancores"
          maxLength={8000}
        />
      </Quadro>
    </>
  );
}

/** Lista de itens ou armas: cada célula salva ao sair dela. */
function Tabela<T extends Record<string, string>>({
  titulo,
  linhas,
  colunas,
  nova,
  salvar,
}: {
  titulo: string;
  linhas: T[];
  colunas: { campo: keyof T & string; nome: string; max: number }[];
  nova: T;
  salvar?: (linhas: T[]) => Promise<boolean>;
}) {
  return (
    <Quadro cheio titulo={titulo}>
      <div className={cx(s.tabela, colunas.length > 2 && s.tabelaArmas)}>
        {linhas.length > 0 && (
          <div className={cx(s.tabelaLinha, s.tabelaCabeca)} aria-hidden>
            {colunas.map((c) => (
              <span key={c.campo}>{c.nome}</span>
            ))}
          </div>
        )}
        {linhas.map((linha, i) => (
          <div key={i} className={s.tabelaLinha}>
            {colunas.map((c) => (
              <Texto
                key={c.campo}
                rotulo={`${c.nome}, linha ${i + 1}`}
                valor={linha[c.campo]}
                disabled={!salvar}
                maxLength={c.max}
                salvar={async (v) => salvar?.(linhas.map((l, j) => (j === i ? { ...l, [c.campo]: v } : l)))}
              />
            ))}
            {salvar && (
              <button
                type="button"
                className={s.botaoMini}
                aria-label={`Remover ${linha.nome || 'linha'}`}
                onClick={() => void salvar(linhas.filter((_, j) => j !== i))}
              >
                <i className="fa-solid fa-xmark" aria-hidden />
              </button>
            )}
          </div>
        ))}
      </div>
      {linhas.length === 0 && <p className={s.apoio}>Nada por aqui ainda.</p>}
      {salvar && (
        <button
          type="button"
          className={cx(s.botao, s.botaoClaro)}
          style={{ marginTop: '0.9rem' }}
          onClick={() => void salvar([...linhas, nova])}
        >
          Adicionar {titulo === 'Armas' ? 'arma' : 'item'}
        </button>
      )}
    </Quadro>
  );
}

/** Perícias: o jogador vê as suas; o mestre marca (treinada → Mestre ★ → nenhuma). */
function Pericias({
  ficha: f,
  mestre,
  treinar,
  alternar,
}: {
  ficha: FichaCompleta;
  mestre: boolean;
  treinar: boolean;
  alternar: (nome: string) => void;
}) {
  const estado = (nome: string) => f.pericias.find((p) => p.nome === nome);
  return (
    <Quadro titulo="Perícias">
      <div className={s.pilha}>
        <p className={s.apoio}>
          Perícia que se aplica ao teste soma +1 por cima do Antecedente (só uma por teste). Mestre ★: +1 e uma
          Vantagem grátis por sessão.
        </p>
        {treinar && !mestre && (
          <p className={s.apoio}>
            Toque numa Perícia para treiná-la, ou numa que você já tem para virar Mestre (nível
            5+). Treinar leva 4 semanas, um professor e $50.
          </p>
        )}
        {mestre || treinar ? (
          PERICIAS.map((g) => (
            <div key={g.grupo}>
              <span className={s.rotulo}>{g.grupo}</span>
              <div className={s.pericias}>
                {g.nomes.map((nome) => {
                  const p = estado(nome);
                  return (
                    <button
                      key={nome}
                      type="button"
                      className={s.pericia}
                      aria-pressed={!!p}
                      title={mestre ? 'Clique para marcar: treinada, Mestre ★, nenhuma' : 'Treinar ou virar Mestre'}
                      disabled={!mestre && !!p?.mestre}
                      onClick={() => alternar(nome)}
                    >
                      {nome}
                      {p?.mestre && ' ★'}
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        ) : f.pericias.length > 0 ? (
          <div className={s.pericias}>
            {f.pericias.map((p) => (
              <span key={p.nome} className={s.pericia} aria-pressed>
                {p.nome}
                {p.mestre && ' ★'}
              </span>
            ))}
          </div>
        ) : (
          <p className={s.apoio}>Nenhuma Perícia ainda. O mestre marca as suas iniciais e as que você treinar.</p>
        )}
      </div>
    </Quadro>
  );
}

/** Dinheiro: toda entrada e saída pede um motivo e vai para o Diário da Mesa. */
function Dinheiro({
  ficha: f,
  pode,
  podeComprar,
  destinos,
  agir,
}: {
  ficha: FichaCompleta;
  pode: boolean;
  podeComprar: boolean;
  destinos: Destino[];
  agir: Agir;
}) {
  const [lojaAberta, setLojaAberta] = useState(false);
  const [para, setPara] = useState('');
  const destino = destinos.find((d) => d.id === para);
  const [valor, setValor] = useState('');
  const [motivo, setMotivo] = useState('');
  const n = Math.trunc(Number(valor));
  const ok = n > 0 && motivo.trim().length > 0;
  const podeTransferir = n > 0 && n <= f.dinheiro && !!destino;
  const transferir = async () => {
    if (await agir('transferir', { para, valor: n, motivo })) {
      setValor('');
      setMotivo('');
      setPara('');
    }
  };
  const mover = async (sinal: 1 | -1) => {
    if (await agir('dinheiro', { valor: sinal * n, motivo })) {
      setValor('');
      setMotivo('');
    }
  };
  return (
    <Quadro
      titulo="Dinheiro"
      extra={
        <span className={s.dinheiro}>
          $<Numero valor={f.dinheiro} />
        </span>
      }
    >
      {podeComprar && (
        <>
          <button type="button" className={cx(s.botao, s.botaoComprar)} onClick={() => setLojaAberta(true)}>
            <i className="fa-solid fa-store" aria-hidden /> Comprar no Grande Catálogo
          </button>
          {lojaAberta && <Loja ficha={f} agir={agir} fechar={() => setLojaAberta(false)} />}
        </>
      )}
      {pode ? (
        <div className={s.pilha}>
          <div className={s.dinheiroLinha}>
            <label className={s.campo}>
              <span className={s.rotulo}>Quanto ($)</span>
              <input
                className={s.entrada}
                inputMode="numeric"
                value={valor}
                onChange={(e) => setValor(e.target.value.replace(/\D/g, '').slice(0, 6))}
              />
            </label>
            <label className={s.campo}>
              <span className={s.rotulo}>Motivo</span>
              <input
                className={s.entrada}
                value={motivo}
                maxLength={120}
                placeholder="Recompensa, munição, quarto no hotel..."
                onChange={(e) => setMotivo(e.target.value)}
              />
            </label>
          </div>
          <div className={s.linha}>
            <button type="button" className={s.botao} disabled={!ok} onClick={() => void mover(1)}>
              Receber
            </button>
            <button
              type="button"
              className={cx(s.botao, s.botaoClaro)}
              disabled={!ok || n > f.dinheiro}
              onClick={() => void mover(-1)}
            >
              Gastar
            </button>
          </div>
          {destinos.length > 0 && (
            <div className={s.transferir}>
              <label className={s.campo}>
                <span className={s.rotulo}>Transferir para</span>
                <select className={s.entrada} value={para} onChange={(e) => setPara(e.target.value)}>
                  <option value="">Escolha quem recebe</option>
                  {(['pj', 'npc'] as const).map((tipo) => {
                    const grupo = destinos.filter((d) => d.tipo === tipo);
                    return (
                      grupo.length > 0 && (
                        <optgroup key={tipo} label={tipo === 'pj' ? 'Jogadores' : 'NPCs'}>
                          {grupo.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.nome}
                            </option>
                          ))}
                        </optgroup>
                      )
                    );
                  })}
                </select>
              </label>
              <button
                type="button"
                className={cx(s.botao, s.botaoClaro)}
                disabled={!podeTransferir}
                onClick={() => void transferir()}
              >
                <i className="fa-solid fa-right-left" aria-hidden />
                {destino && n > 0 ? `Passar $${n} para ${destino.nome}` : 'Transferir'}
              </button>
            </div>
          )}
          <p className={s.apoio}>
            Cada entrada, saída e transferência fica anotada para o mestre. Na transferência o motivo é opcional.
          </p>
        </div>
      ) : (
        !podeComprar && <p className={s.apoio}>O mestre liberou só a leitura agora.</p>
      )}
    </Quadro>
  );
}

/**
 * Loja do Grande Catálogo: janela com as armas e o preço. Comprar desconta o dinheiro na hora
 * (o servidor confere o saldo e anota no Diário da Mesa) e põe a arma na ficha.
 */
function Loja({ ficha: f, agir, fechar }: { ficha: FichaCompleta; agir: Agir; fechar: () => void }) {
  const janela = useRef<HTMLDialogElement>(null);
  const [comprando, setComprando] = useState<string | null>(null);
  const [comprada, setComprada] = useState<{ nome: string; vez: number } | null>(null);
  const compras = useRef(0); // chave do recibo: cada compra anima de novo

  useEffect(() => {
    const d = janela.current;
    if (d && !d.open) d.showModal();
  }, []);

  useEffect(() => {
    if (!comprada) return;
    const t = setTimeout(() => setComprada(null), 2600);
    return () => clearTimeout(t);
  }, [comprada]);

  const comprar = async (a: ArmaCatalogo) => {
    setComprando(a.id);
    if (await agir('comprar', { arma: a.id })) setComprada({ nome: a.nome, vez: ++compras.current });
    setComprando(null);
  };

  const grupo = (titulo: string, armas: readonly ArmaCatalogo[]) => (
    <section className={s.lojaGrupo}>
      <Titulo nivel="h3" className={s.lojaGrupoTitulo}>
        {titulo}
      </Titulo>
      <ul className={s.lojaLista}>
        {armas.map((a, i) => {
          const falta = a.preco - f.dinheiro;
          return (
            <li key={a.id} className={s.lojaArma} style={{ '--i': i } as CSSProperties}>
              <div className={s.lojaArmaInfo}>
                <strong className={s.lojaArmaNome}>{a.nome}</strong>
                <span className={s.lojaArmaDados}>
                  <span>
                    <i className="fa-solid fa-skull" aria-hidden /> {a.dano}
                  </span>
                  {a.balas !== undefined && <span>{a.balas === 1 ? '1 bala' : `${a.balas} balas`}</span>}
                  {a.recarga && <span>recarga {a.recarga}</span>}
                  <span>espaço {a.espaco}</span>
                </span>
                {a.nota && <span className={s.apoio}>{a.nota}</span>}
              </div>
              <div className={s.lojaComprar}>
                <button
                  type="button"
                  className={cx(s.botao, s.lojaPreco)}
                  disabled={falta > 0 || comprando !== null}
                  aria-label={`Comprar ${a.nome} por $${a.preco}`}
                  onClick={() => void comprar(a)}
                >
                  {comprando === a.id ? '...' : `$${a.preco}`}
                </button>
                {falta > 0 && <span className={s.lojaFalta}>faltam ${falta}</span>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );

  return (
    <dialog
      ref={janela}
      className={s.loja}
      aria-labelledby="loja-titulo"
      onClose={fechar}
      onClick={(e) => e.target === e.currentTarget && janela.current?.close()}
    >
      <div className={s.lojaCaixa}>
        <header className={s.lojaTopo}>
          <div className={s.lojaCabeca}>
            <Titulo nivel="h2" className={s.lojaTitulo}>
              Grande Catálogo
            </Titulo>
            <span className={s.apoio} id="loja-titulo">
              Armas à venda. O preço sai do seu dinheiro na hora.
            </span>
          </div>
          <span className={s.lojaSaldo} aria-live="polite">
            <span className={s.apoio}>Seu dinheiro</span>
            <span className={s.dinheiro}>
              $<Numero valor={f.dinheiro} />
            </span>
          </span>
          <button type="button" className={s.botaoMini} aria-label="Fechar a loja" onClick={() => janela.current?.close()}>
            <i className="fa-solid fa-xmark" aria-hidden />
          </button>
        </header>
        <div className={s.lojaCorpo}>
          {grupo('Armas', ARMAS_CATALOGO.filter((a) => !a.especial))}
          {grupo('Armas especiais', ARMAS_CATALOGO.filter((a) => a.especial))}
        </div>
        {comprada && (
          <p key={comprada.vez} className={s.lojaRecibo} role="status">
            <i className="fa-solid fa-circle-check" aria-hidden /> {comprada.nome} foi para a sua ficha, em Armas.
          </p>
        )}
      </div>
    </dialog>
  );
}

/** Contatos com nível 1 a 3. O jogador anota; só o mestre muda o nível. */
function Contatos({
  contatos,
  mestre,
  salvar,
}: {
  contatos: Contato[];
  mestre: boolean;
  salvar?: (c: Contato[]) => Promise<boolean>;
}) {
  const trocar = (i: number, mudanca: Partial<Contato>) =>
    salvar?.(contatos.map((c, j) => (j === i ? { ...c, ...mudanca } : c)));
  return (
    <Quadro titulo="Contatos">
      <div className={s.pilha}>
        <ol className={s.efeitos}>
          {NIVEIS_CONTATO.map(([nome, texto], i) => (
            <li key={nome}>
              <strong>
                {i + 1}. {nome}
              </strong>
              <span>{texto}</span>
            </li>
          ))}
        </ol>
        {contatos.length === 0 && <p className={s.apoio}>Nenhum contato ainda.</p>}
        {contatos.map((c, i) => (
          <div key={i} className={s.contato}>
            <Texto
              rotulo="Nome"
              mostrarRotulo
              valor={c.nome}
              disabled={!salvar}
              maxLength={80}
              salvar={async (v) => trocar(i, { nome: v })}
            />
            <Texto
              rotulo="Quem é e onde vive"
              mostrarRotulo
              valor={c.quem}
              disabled={!salvar}
              maxLength={160}
              salvar={async (v) => trocar(i, { quem: v })}
            />
            <Texto
              rotulo="O que um deve ao outro"
              mostrarRotulo
              valor={c.deve}
              disabled={!salvar}
              maxLength={160}
              salvar={async (v) => trocar(i, { deve: v })}
            />
            <div className={s.campo}>
              <span className={s.rotulo}>Nível</span>
              {mestre ? (
                <Passo
                  rotulo={`nível de ${c.nome || 'contato'}`}
                  valor={c.nivel}
                  min={1}
                  max={NIVEIS_CONTATO.length}
                  mudar={(v) => void trocar(i, { nivel: v })}
                />
              ) : (
                <strong>
                  {c.nivel} · {NIVEIS_CONTATO[c.nivel - 1]?.[0]}
                </strong>
              )}
            </div>
            {salvar && (
              <button
                type="button"
                className={s.botaoMini}
                aria-label={`Remover ${c.nome || 'contato'}`}
                onClick={() => void salvar(contatos.filter((_, j) => j !== i))}
              >
                <i className="fa-solid fa-xmark" aria-hidden />
              </button>
            )}
          </div>
        ))}
        {salvar && (
          <button
            type="button"
            className={cx(s.botao, s.botaoClaro)}
            onClick={() => void salvar([...contatos, { nome: '', quem: '', deve: '', nivel: 1 }])}
          >
            Adicionar contato
          </button>
        )}
      </div>
    </Quadro>
  );
}

/**
 * Todas as Habilidades da ficha da classe. As que o personagem tem ficam em cima;
 * as outras aparecem com uma caixa para marcar (quando o mestre libera).
 */
function Habilidades({
  ficha: f,
  mestre,
  pode,
  marcar,
}: {
  ficha: FichaCompleta;
  mestre: boolean;
  pode: boolean;
  marcar: (id: string, marcar: boolean) => void;
}) {
  const classe = classePorId(f.classe);
  if (!classe) return <p className={s.apoio}>Sem classe, sem Habilidades da ficha.</p>;
  const tem = classe.habilidades.filter((h) => vezesDa(f, h) > 0);
  const outras = classe.habilidades.filter((h) => vezesDa(f, h) < h.vezes);
  const vagas = vagasHabilidade(f);
  const cabecalho = (h: Habilidade) => (
    <span className={s.apoio}>
      {h.grau}
      {h.nivel > 1 && ` · nível ${h.nivel}+`} · Custo: {h.custo}
      {h.requisito && ` · Exige ${h.requisito}`}
    </span>
  );
  return (
    <>
      <div className={s.movimentos}>
        {tem.map((h) => {
          const vezes = vezesDa(f, h);
          return (
            <div key={h.id}>
              <Titulo nivel="h3" className={s.movimentoNome}>
                {vezes > 1 ? `${h.nome} x${vezes}` : h.nome}
              </Titulo>
              {cabecalho(h)}
              <p style={{ whiteSpace: 'pre-line' }}>
                <TextoLivro>{h.texto}</TextoLivro>
              </p>
              {pode && !h.inicial && (
                <button type="button" className={s.ligacao} onClick={() => marcar(h.id, false)}>
                  Desmarcar
                </button>
              )}
            </div>
          );
        })}
      </div>
      <details className={s.outrasHabilidades} open>
        <summary className={s.ligacao}>
          Todas as Habilidades de {classe.nome} ({outras.length} para marcar
          {pode && !mestre ? `, ${Math.max(0, vagas)} vaga${vagas === 1 ? '' : 's'} agora` : ''})
        </summary>
        <p className={s.apoio}>
          {pode
            ? 'Marque a caixa: a Habilidade sobe para as que você tem. No total você marca nível + 1 (a da Origem, mais 1 no começo e 1 por nível).'
            : 'Para marcar Habilidades novas, peça ao mestre para liberar.'}
        </p>
        <div className={s.pilha}>
          {outras.map((h) => {
            const bloqueio = bloqueioHabilidade(f, h);
            const travada = !pode || (!mestre && !!bloqueio);
            return (
              <label key={h.id} className={cx(s.habilidade, travada && s.habilidadeTravada)}>
                <input
                  type="checkbox"
                  checked={false}
                  disabled={travada}
                  onChange={() => marcar(h.id, true)}
                />
                <span>
                  <strong>{h.nome}</strong>
                  <br />
                  {cabecalho(h)}
                  {pode && bloqueio && <span className={s.selo}>{bloqueio}</span>}
                  <span className={s.habilidadeTexto}>
                    <TextoLivro>{h.texto}</TextoLivro>
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </details>
    </>
  );
}
