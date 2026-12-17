'use client';

import { useState, type FormEvent } from 'react';
import { CLASSES, classePorId } from '@/lib/wwe/classes';
import {
  MAX_DOR,
  PERMISSOES,
  custoNivel,
  maxVida,
  type EstadoJogador,
  type EstadoMestre,
  type FichaCompleta,
  type Pedido,
} from '@/lib/wwe/regras';
import { Catalogo } from './Catalogo';
import { Acampamento, Manual } from './Manual';
import { DiarioGrupo } from './DiarioGrupo';
import { Dependentes } from './Dependentes';
import { Ficha } from './Ficha';
import { TelaJogador } from './TelaJogador';
import { Circulos, Passo, Quadro, Registros, Texto, Titulo, Topo, cx, type Agir } from './ui';
import s from './wwe.module.css';

type Aba = 'mesa' | 'diario' | 'acessos' | 'manual' | 'catalogo' | 'acampamento';

/*
 * Tela do mestre: acompanha as fichas de jogadores e NPCs. Dados, testes, iniciativa e Medo
 * ficam na mesa física, de propósito.
 */
export function TelaMestre({
  estado,
  agir,
  sair,
  senhas,
}: {
  estado: EstadoMestre;
  agir: Agir;
  sair: () => void;
  senhas: Record<string, string>;
}) {
  const [aba, setAba] = useState<Aba>('mesa');
  const [abertaId, setAbertaId] = useState<string | null>(null);
  const [vendoId, setVendoId] = useState<string | null>(null);
  const aberta = estado.fichas.find((f) => f.id === abertaId) ?? null;
  const vendo = estado.fichas.find((f) => f.id === vendoId) ?? null;
  const pjs = estado.fichas.filter((f) => f.tipo === 'pj');
  const npcs = estado.fichas.filter((f) => f.tipo === 'npc');

  const abrir = (id: string | null) => {
    setAbertaId(id);
    window.scrollTo({ top: 0 });
  };
  const ver = (id: string | null) => {
    setVendoId(id);
    window.scrollTo({ top: 0 });
  };

  const pedidos = <Pedidos pedidos={estado.pedidos} agir={agir} />;
  if (vendo)
    return (
      <>
        <VisaoDoJogador ficha={vendo} estado={estado} voltar={() => ver(null)} />
        {pedidos}
      </>
    );

  return (
    <>
      <Topo
        rotulo="Telas do mestre"
        abas={[
          ['mesa', 'Fichas', 'fa-users'],
          ['diario', 'Diário do grupo', 'fa-book-open'],
          ['acessos', 'Acessos', 'fa-key'],
          ['catalogo', 'Catálogo', 'fa-store'],
          ['acampamento', 'Acampamento', 'fa-campground'],
          ['manual', 'Manual', 'fa-book'],
        ]}
        atual={aba}
        mudar={(id) => {
          setAba(id as Aba);
          abrir(null);
        }}
        sair={sair}
      />
      {pedidos}
      <div className={s.corpo}>
        <div className={s.principal}>
          {aba === 'diario' && (
            <DiarioGrupo diario={estado.diario} mapaVersao={estado.mapaVersao} agir={agir} mestre meuId={null} />
          )}
          {aba === 'manual' && <Manual />}
          {aba === 'acampamento' && <Acampamento />}
          {aba === 'catalogo' && (
            <Catalogo aviso={estado.permissoes.compras ? 'Loja aberta para os jogadores.' : 'Loja fechada: os jogadores só olham (fora da montagem da ficha).'} />
          )}
          {aba === 'acessos' && <Acessos estado={estado} agir={agir} senhas={senhas} ver={ver} />}
          {aba === 'mesa' && aberta && (
            <FichaDoMestre key={aberta.id} ficha={aberta} outras={estado.fichas} agir={agir} voltar={() => abrir(null)} />
          )}
          {aba === 'mesa' && !aberta && (
            <>
              <div className={s.lojaChave}>
                <span>
                  <strong>
                    <i className="fa-solid fa-store" aria-hidden /> Loja do Grande Catálogo
                  </strong>
                  <br />
                  <span className={s.apoio}>
                    {estado.permissoes.compras
                      ? 'Aberta: os jogadores compram na aba Catálogo e no Dinheiro.'
                      : 'Fechada: os jogadores só olham o Catálogo. Na montagem da ficha ele fica aberto até concluírem.'}
                  </span>
                </span>
                <button
                  type="button"
                  className={cx(s.botao, !estado.permissoes.compras && s.botaoClaro)}
                  aria-pressed={estado.permissoes.compras}
                  onClick={() => void agir('permissao', { id: 'compras', valor: !estado.permissoes.compras })}
                >
                  <i className={`fa-solid ${estado.permissoes.compras ? 'fa-lock-open' : 'fa-lock'}`} aria-hidden /> Loja
                </button>
              </div>
              <Titulo nivel="h1" className={s.cartaoNome}>
                Jogadores
              </Titulo>
              <div className={s.cartoes}>
                {pjs.map((f) => (
                  <Cartao key={f.id} ficha={f} agir={agir} abrir={() => abrir(f.id)} />
                ))}
              </div>
              <Titulo className={s.cartaoNome}>NPCs</Titulo>
              <div className={s.cartoes}>
                {npcs.map((f) => (
                  <Cartao key={f.id} ficha={f} agir={agir} abrir={() => abrir(f.id)} />
                ))}
                <NovoNpc agir={agir} />
              </div>
            </>
          )}
        </div>
        <aside className={s.lateral}>
          <Registros registros={estado.registros} />
        </aside>
      </div>
    </>
  );
}

/**
 * A tela do jogador exatamente como ele a vê, com os dados e as permissões de agora.
 * Fica inerte: o mestre olha, mas nada ali muda a ficha.
 */
function VisaoDoJogador({ ficha, estado, voltar }: { ficha: FichaCompleta; estado: EstadoMestre; voltar: () => void }) {
  const { segredo: _segredo, ...daFicha } = ficha; // eslint-disable-line @typescript-eslint/no-unused-vars
  const comoJogador: EstadoJogador = {
    papel: 'jogador',
    ficha: daFicha,
    destinos: estado.fichas.filter((x) => x.id !== ficha.id).map(({ id, nome, tipo }) => ({ id, nome, tipo })),
    permissoes: estado.permissoes,
    diario: estado.diario,
    mapaVersao: estado.mapaVersao,
    pedidos: estado.pedidos.filter((p) => p.fichaId === ficha.id),
    trocarSenha: false,
  };
  return (
    <>
      <div className={s.faixaVisao}>
        <span>
          <strong>Visualizando a tela de {ficha.nome}</strong>. Só leitura: nada aqui altera a ficha.
        </span>
        <button type="button" className={cx(s.botao, s.botaoClaro)} onClick={voltar}>
          <i className="fa-solid fa-arrow-left" aria-hidden /> Voltar aos acessos
        </button>
      </div>
      <div inert>
        <TelaJogador estado={comoJogador} agir={async () => false} />
      </div>
    </>
  );
}

/** Resumo de uma ficha, com dor e vida à mão. */
function Cartao({ ficha: f, agir, abrir }: { ficha: FichaCompleta; agir: Agir; abrir: () => void }) {
  const classe = classePorId(f.classe);
  const marcar = (campo: string) => (valor: number) => void agir('marcar', { fichaId: f.id, campo, valor });
  return (
    <Quadro moldura="bilhete">
      <div className={s.pilha}>
        <div>
          <Titulo nivel="h3" className={s.cartaoNome}>
            {f.nome}
          </Titulo>
          <span className={s.apoio}>
            {[classe && classe.nome !== f.nome ? classe.nome : null, `nível ${f.nivel}`].filter(Boolean).join(', ')}
          </span>
        </div>
        <Circulos
          rotulo={`Vida de ${f.nome}`}
          icone="fa-skull"
          marcados={f.vida}
          max={maxVida(f)}
          mudar={marcar('vida')}
          pequenos
        />
        <Circulos
          rotulo={`Dor de ${f.nome}`}
          icone="fa-hand-fist"
          marcados={f.dor}
          max={MAX_DOR}
          mudar={marcar('dor')}
          pequenos
        />
        <div className={s.cartaoDados}>
          <span>Defesa {f.defesa > 0 ? `+${f.defesa}` : f.defesa}</span>
          {f.tipo === 'pj' && (
            <>
              <span>Esperança {f.esperanca}</span>
              <span>Sina {f.sina}</span>
              <span>
                XP {f.xp}/{custoNivel(f.nivel)}
              </span>
            </>
          )}
        </div>
        {f.criacao && (
          <p>
            <span className={s.aviso}>Ainda não distribuiu os pontos</span>
          </p>
        )}
        <button type="button" className={cx(s.botao, s.botaoClaro)} onClick={abrir}>
          Abrir ficha
        </button>
      </div>
    </Quadro>
  );
}

function NovoNpc({ agir }: { agir: Agir }) {
  const criar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = new FormData(form);
    if (await agir('criarNpc', { nome: d.get('nome'), classe: d.get('classe') || null })) form.reset();
  };
  return (
    <Quadro titulo="Novo NPC">
      <form className={s.pilha} onSubmit={criar}>
        <label className={s.campo}>
          <span className={s.rotulo}>Nome</span>
          <input className={s.entrada} name="nome" maxLength={60} required />
        </label>
        <label className={s.campo}>
          <span className={s.rotulo}>Classe</span>
          <select className={s.entrada} name="classe" defaultValue="">
            <option value="">Sem classe</option>
            {CLASSES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </label>
        <button className={s.botao}>Criar NPC</button>
      </form>
    </Quadro>
  );
}

function FichaDoMestre({
  ficha: f,
  outras,
  agir,
  voltar,
}: {
  ficha: FichaCompleta;
  outras: FichaCompleta[];
  agir: Agir;
  voltar: () => void;
}) {
  const [confirmando, setConfirmando] = useState(false);
  const editar = (campo: string, valor: unknown) => agir('editar', { fichaId: f.id, campo, valor });

  return (
    <>
      <div className={cx(s.linha, s.entre)}>
        <button type="button" className={cx(s.botao, s.botaoClaro)} onClick={voltar}>
          <i className="fa-solid fa-arrow-left" aria-hidden /> Voltar às fichas
        </button>
        {f.tipo === 'npc' &&
          (confirmando ? (
            <span className={s.linha}>
              Excluir {f.nome} de vez?
              <button
                type="button"
                className={s.botao}
                onClick={async () => {
                  if (await agir('excluirNpc', { fichaId: f.id })) voltar();
                }}
              >
                Excluir
              </button>
              <button type="button" className={s.ligacao} onClick={() => setConfirmando(false)}>
                Cancelar
              </button>
            </span>
          ) : (
            <button type="button" className={s.ligacao} onClick={() => setConfirmando(true)}>
              Excluir NPC
            </button>
          ))}
      </div>

      <Quadro titulo="Controle do mestre">
        <div className={s.pilha}>
          <div className={s.linha} style={{ gap: '1rem 2rem' }}>
            {(
              [
                ['nivel', 'Nível', 1, 20],
                ['xp', 'XP', 0, 99],
                ['esperanca', 'Esperança', 0, 99],
                ['sina', 'Cartas de Sina', 0, 99],
              ] as const
            ).map(([campo, nome, min, max]) => (
              <span key={campo} className={s.campo}>
                <span className={s.rotulo}>{nome}</span>
                <Passo rotulo={nome} valor={f[campo]} min={min} max={max} mudar={(v) => void editar(campo, v)} />
              </span>
            ))}
          </div>
          <Texto
            rotulo="Segredos (só você vê)"
            mostrarRotulo
            area
            valor={f.segredo ?? ''}
            salvar={(v) => editar('segredo', v)}
            maxLength={8000}
          />
          {f.tipo === 'pj' && (
            <label className={s.chave}>
              <input
                type="checkbox"
                checked={f.criacao}
                onChange={(e) => void editar('criacao', e.target.checked)}
              />
              <span>
                O jogador pode distribuir os pontos iniciais
                <br />
                <span className={s.apoio}>Desliga sozinho quando a ficha é concluída.</span>
              </span>
            </label>
          )}
        </div>
      </Quadro>

      <Ficha
        ficha={f}
        agir={agir}
        pode={() => true}
        mestre
        destinos={outras.filter((x) => x.id !== f.id).map(({ id, nome, tipo }) => ({ id, nome, tipo }))}
      />
      <Dependentes ficha={f} agir={agir} mestre />
    </>
  );
}

function Acessos({
  estado,
  agir,
  senhas,
  ver,
}: {
  estado: EstadoMestre;
  agir: Agir;
  senhas: Record<string, string>;
  ver: (fichaId: string) => void;
}) {
  const [editando, setEditando] = useState<string | null>(null);
  const [nova, setNova] = useState('');
  return (
    <>
      <Quadro titulo="O que os jogadores podem fazer">
        <div className={s.pilha}>
          <p className={s.apoio}>
            Marcado: entra direto na ficha. Desmarcado: o jogador marca do mesmo jeito, mas vira um pedido que
            aparece aqui na sua tela para você liberar ou não.
          </p>
          {PERMISSOES.map((p) => (
            <label key={p.id} className={s.chave}>
              <input
                type="checkbox"
                checked={estado.permissoes[p.id]}
                onChange={(e) => void agir('permissao', { id: p.id, valor: e.target.checked })}
              />
              <span>
                <strong>{p.nome}</strong>
                <br />
                <span className={s.apoio}>{p.dica}</span>
              </span>
            </label>
          ))}
        </div>
      </Quadro>
      <Quadro titulo="Contas dos jogadores">
        <p className={s.apoio}>
          Escolha a senha ou deixe o site sortear. Ela aparece uma vez só, aqui; trocar derruba a anterior e tira da
          mesa quem estava com ela. No primeiro acesso, o jogador é convidado a trocar por uma só dele.
        </p>
        {estado.contas.map((c) => {
          const ficha = estado.fichas.find((f) => f.id === c.fichaId);
          return (
            <div key={c.usuario} className={s.conta}>
              <div>
                <strong>{ficha?.nome}</strong>
                <br />
                <span className={s.apoio}>
                  Usuário: {c.usuario}. {c.temSenha ? 'Com senha.' : 'Sem senha, ainda não entra.'}
                </span>
              </div>
              <div className={s.contaBotoes}>
                <button type="button" className={cx(s.botao, s.botaoClaro)} onClick={() => ver(c.fichaId)}>
                  <i className="fa-solid fa-eye" aria-hidden /> Ver tela do jogador
                </button>
                <button
                  type="button"
                  className={cx(s.botao, c.temSenha && s.botaoClaro)}
                  aria-expanded={editando === c.usuario}
                  onClick={() => {
                    setEditando(editando === c.usuario ? null : c.usuario);
                    setNova('');
                  }}
                >
                  {c.temSenha ? 'Trocar senha' : 'Criar senha'}
                </button>
              </div>
              {editando === c.usuario && (
                <form
                  className={s.contaSenha}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (await agir('gerarSenha', { usuario: c.usuario, senha: nova })) setEditando(null);
                  }}
                >
                  <label className={s.campo}>
                    <span className={s.rotulo}>Senha nova de {c.usuario}</span>
                    <input
                      className={s.entrada}
                      value={nova}
                      onChange={(e) => setNova(e.target.value)}
                      placeholder="Deixe vazio para sortear uma"
                      autoComplete="off"
                      spellCheck={false}
                      maxLength={60}
                      autoFocus
                    />
                  </label>
                  <button className={s.botao}>{nova.trim() ? 'Salvar senha' : 'Sortear senha'}</button>
                </form>
              )}
              {senhas[c.usuario] && (
                <p className={s.senha}>
                  Senha de {c.usuario}: <code>{senhas[c.usuario]}</code>
                </p>
              )}
            </div>
          );
        })}
      </Quadro>
    </>
  );
}

/** Pop-up com o que os jogadores marcaram e espera o mestre. Fica no canto até ser respondido. */
function Pedidos({ pedidos, agir }: { pedidos: Pedido[]; agir: Agir }) {
  const [recolhido, setRecolhido] = useState(false);
  const [respondendo, setRespondendo] = useState<number | null>(null);
  if (!pedidos.length) return null;
  const responder = async (id: number, aprovar: boolean) => {
    setRespondendo(id);
    await agir('responderPedido', { id, aprovar });
    setRespondendo(null);
  };
  if (recolhido)
    return (
      <button type="button" className={cx(s.botao, s.pedidosSelo)} onClick={() => setRecolhido(false)}>
        <i className="fa-solid fa-bell" aria-hidden /> {pedidos.length === 1 ? '1 pedido' : `${pedidos.length} pedidos`}
      </button>
    );
  return (
    <aside className={s.pedidos} role="dialog" aria-label="Pedidos dos jogadores">
      <div className={s.pedidosTopo}>
        <Titulo nivel="h2" className={s.pedidosTitulo}>
          {pedidos.length === 1 ? 'Um pedido' : `${pedidos.length} pedidos`}
        </Titulo>
        <button type="button" className={s.botaoMini} aria-label="Ver depois" onClick={() => setRecolhido(true)}>
          <i className="fa-solid fa-minus" aria-hidden />
        </button>
      </div>
      <ul className={s.pedidosLista}>
        {pedidos.map((p) => (
          <li key={p.id} className={s.pedido}>
            <strong>{p.nome}</strong>
            <span>{p.resumo}</span>
            <div className={s.pedidoBotoes}>
              <button
                type="button"
                className={s.botao}
                disabled={respondendo !== null}
                onClick={() => void responder(p.id, true)}
              >
                <i className="fa-solid fa-check" aria-hidden /> Liberar
              </button>
              <button
                type="button"
                className={cx(s.botao, s.botaoClaro)}
                disabled={respondendo !== null}
                onClick={() => void responder(p.id, false)}
              >
                <i className="fa-solid fa-xmark" aria-hidden /> Recusar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}
