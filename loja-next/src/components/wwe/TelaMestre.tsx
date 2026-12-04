'use client';

import { useState, type FormEvent } from 'react';
import { CLASSES, classePorId } from '@/lib/wwe/classes';
import {
  ANTECEDENTES,
  ATRIBUTOS,
  MAX_DOR,
  PERMISSOES,
  custoNivel,
  maxVida,
  nomeAlvo,
  type AlvoId,
  type EstadoMestre,
  type FichaCompleta,
  type Modo,
} from '@/lib/wwe/regras';
import { Ficha } from './Ficha';
import { Circulos, EscolhaModo, Passo, Quadro, Registros, Texto, TextoLivro, Titulo, cx, type Agir } from './ui';
import s from './wwe.module.css';

const VALOR_CARTA = '2345678910JQKA';
/** Ordem de ação: maior carta primeiro; quem não tem carta vai para o fim. */
const porIniciativa = (a: FichaCompleta, b: FichaCompleta) => {
  const v = (f: FichaCompleta) => (f.iniciativa ? VALOR_CARTA.indexOf(f.iniciativa.slice(0, -1)) : -1);
  return v(b) - v(a);
};

type Aba = 'mesa' | 'acessos';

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
  const aberta = estado.fichas.find((f) => f.id === abertaId) ?? null;
  const pjs = estado.fichas.filter((f) => f.tipo === 'pj');
  const npcs = estado.fichas.filter((f) => f.tipo === 'npc');

  const abrir = (id: string | null) => {
    setAbertaId(id);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <div className={s.topo}>
        <Titulo nivel="p" className={s.marca}>
          WWE
        </Titulo>
        <nav className={s.topoAbas} aria-label="Telas do mestre">
          {(
            [
              ['mesa', 'Mesa'],
              ['acessos', 'Acessos'],
            ] as const
          ).map(([id, nome]) => (
            <button
              key={id}
              type="button"
              className={s.aba}
              aria-current={aba === id ? 'page' : undefined}
              onClick={() => {
                setAba(id);
                abrir(null);
              }}
            >
              {nome}
            </button>
          ))}
        </nav>
        <div className={s.topoFim}>
          <button type="button" className={cx(s.botao, s.botaoClaro)} onClick={sair}>
            Sair
          </button>
        </div>
      </div>

      <div className={s.corpo}>
        <div className={s.principal}>
          {aba === 'acessos' && <Acessos estado={estado} agir={agir} senhas={senhas} />}
          {aba === 'mesa' && aberta && (
            <FichaDoMestre key={aberta.id} ficha={aberta} agir={agir} voltar={() => abrir(null)} />
          )}
          {aba === 'mesa' && !aberta && (
            <>
              <Titulo nivel="h1" className={s.cartaoNome}>
                Jogadores
              </Titulo>
              <div className={s.cartoes}>
                {[...pjs].sort(porIniciativa).map((f) => (
                  <Cartao key={f.id} ficha={f} agir={agir} abrir={() => abrir(f.id)} />
                ))}
              </div>
              <Titulo className={s.cartaoNome}>NPCs</Titulo>
              <div className={s.cartoes}>
                {[...npcs]
                  .sort((a, b) => Number(b.emCena) - Number(a.emCena) || porIniciativa(a, b))
                  .map((f) => (
                    <Cartao key={f.id} ficha={f} agir={agir} abrir={() => abrir(f.id)} />
                  ))}
                <NovoNpc agir={agir} />
              </div>
            </>
          )}
        </div>
        <aside className={s.lateral}>
          <Quadro cheio>
            <div className={s.contador}>
              <div>
                <Titulo className={s.quadroTitulo}>Medo</Titulo>
                <Passo rotulo="medo" valor={estado.medo} mudar={(valor) => void agir('medo', { valor })} />
              </div>
              <i className="fa-solid fa-skull" aria-hidden style={{ fontSize: '3.2rem' }} />
            </div>
          </Quadro>
          <PedirTeste key={aberta?.id ?? 'todos'} pjs={pjs} agir={agir} inicial={aberta?.tipo === 'pj' ? aberta.id : 'todos'} />
          <Quadro titulo="Iniciativa">
            <div className={s.pilha}>
              <p className={s.apoio}>
                Dá uma carta para cada jogador e NPC em cena. Os cartões passam a seguir a ordem, da maior para a menor.
              </p>
              <button type="button" className={cx(s.botao, s.botaoLargo)} onClick={() => void agir('iniciativa')}>
                Dar as cartas
              </button>
              {estado.fichas.some((f) => f.iniciativa) && (
                <button
                  type="button"
                  className={cx(s.botao, s.botaoClaro, s.botaoLargo)}
                  onClick={() => void agir('iniciativa', { limpar: true })}
                >
                  Encerrar combate
                </button>
              )}
            </div>
          </Quadro>
          <Registros registros={estado.registros} />
        </aside>
      </div>
    </>
  );
}

/** Resumo de uma ficha, com o que muda toda hora à mão. */
function Cartao({ ficha: f, agir, abrir }: { ficha: FichaCompleta; agir: Agir; abrir: () => void }) {
  const classe = classePorId(f.classe);
  const marcar = (campo: string) => (valor: number) => void agir('marcar', { fichaId: f.id, campo, valor });
  return (
    <Quadro>
      <div className={s.pilha}>
        <div className={cx(s.linha, s.entre)} style={{ flexWrap: 'nowrap', alignItems: 'start' }}>
          <div>
            <Titulo nivel="h3" className={s.cartaoNome}>
              {f.nome}
            </Titulo>
            <span className={s.apoio}>
              {[classe && classe.nome !== f.nome ? classe.nome : null, `nível ${f.nivel}`].filter(Boolean).join(', ')}
            </span>
          </div>
          {f.iniciativa && (
            <span className={cx(s.numeroValor, /[♥♦]/.test(f.iniciativa) && s.naipeVermelho)}>{f.iniciativa}</span>
          )}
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
          <span>Defesa {f.defesa}</span>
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
        {f.pedido && (
          <p className={s.linha}>
            <span className={s.aviso}>Aguardando teste de {nomeAlvo(f.pedido.alvo)}</span>
            <button
              type="button"
              className={s.ligacao}
              onClick={() => void agir('cancelarPedido', { fichaId: f.id })}
            >
              Cancelar
            </button>
          </p>
        )}
        {f.tipo === 'npc' && (
          <label className={s.chave}>
            <input
              type="checkbox"
              checked={f.emCena}
              onChange={(e) => void agir('editar', { fichaId: f.id, campo: 'emCena', valor: e.target.checked })}
            />
            <span>Em cena</span>
          </label>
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

function PedirTeste({ pjs, agir, inicial }: { pjs: FichaCompleta[]; agir: Agir; inicial: string }) {
  const [para, setPara] = useState(inicial);
  const [alvo, setAlvo] = useState<AlvoId>('atencao');
  const [modo, setModo] = useState<Modo>('normal');
  const [ajuste, setAjuste] = useState(0);
  const [motivo, setMotivo] = useState('');

  const pedir = async (e: FormEvent) => {
    e.preventDefault();
    if (await agir('pedirTeste', { para, alvo, modo, ajuste, motivo })) {
      setModo('normal');
      setAjuste(0);
      setMotivo('');
    }
  };

  return (
    <Quadro titulo="Pedir teste">
      <form className={s.pilha} onSubmit={pedir}>
        <label className={s.campo}>
          <span className={s.rotulo}>Para</span>
          <select className={s.entrada} value={para} onChange={(e) => setPara(e.target.value)}>
            <option value="todos">Todos os jogadores</option>
            {pjs.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nome}
              </option>
            ))}
          </select>
        </label>
        <label className={s.campo}>
          <span className={s.rotulo}>Teste</span>
          <select className={s.entrada} value={alvo} onChange={(e) => setAlvo(e.target.value as AlvoId)}>
            <optgroup label="Antecedentes">
              {ANTECEDENTES.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nome}
                </option>
              ))}
            </optgroup>
            <optgroup label="Resistência (atributos)">
              {ATRIBUTOS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nome}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        <EscolhaModo modo={modo} mudar={setModo} />
        <div className={cx(s.linha, s.entre)}>
          <span className={s.rotulo}>Ajuste</span>
          <Passo rotulo="ajuste" valor={ajuste} mudar={setAjuste} min={-5} max={5} sinal />
        </div>
        <label className={s.campo}>
          <span className={s.rotulo}>Motivo (opcional)</span>
          <input
            className={s.entrada}
            value={motivo}
            maxLength={200}
            placeholder="Ouvir passos no telhado do saloon"
            onChange={(e) => setMotivo(e.target.value)}
          />
        </label>
        <button className={cx(s.botao, s.botaoLargo)}>Pedir teste</button>
      </form>
    </Quadro>
  );
}

function FichaDoMestre({ ficha: f, agir, voltar }: { ficha: FichaCompleta; agir: Agir; voltar: () => void }) {
  const [confirmando, setConfirmando] = useState(false);
  const editar = (campo: string, valor: unknown) => agir('editar', { fichaId: f.id, campo, valor });
  const classe = classePorId(f.classe);

  return (
    <>
      <div className={cx(s.linha, s.entre)}>
        <button type="button" className={cx(s.botao, s.botaoClaro)} onClick={voltar}>
          <i className="fa-solid fa-arrow-left" aria-hidden /> Voltar para a mesa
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
          {classe && (
            <details>
              <summary className={s.ligacao}>Dar ou tirar movimentos de {classe.nome}</summary>
              <div className={s.pilha} style={{ marginTop: '0.75rem' }}>
                {[...classe.evolucao, ...classe.avancados].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={s.opcao}
                    aria-pressed={f.aprendidos.includes(m.id)}
                    onClick={() => void editar('movimento', m.id)}
                  >
                    <strong>
                      {m.nome}
                      {classe.avancados.includes(m) && ' (avançado)'}
                    </strong>
                    <span className={s.apoio}>
                      <TextoLivro>{m.texto}</TextoLivro>
                    </span>
                  </button>
                ))}
              </div>
            </details>
          )}
        </div>
      </Quadro>

      <Ficha ficha={f} agir={agir} pode={() => true} mestre />
    </>
  );
}

function Acessos({ estado, agir, senhas }: { estado: EstadoMestre; agir: Agir; senhas: Record<string, string> }) {
  return (
    <>
      <Quadro titulo="O que os jogadores podem fazer">
        <div className={s.pilha}>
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
          A senha aparece uma vez só, aqui. Gerar outra derruba a anterior e tira da mesa quem estava com ela.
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
              <button
                type="button"
                className={cx(s.botao, c.temSenha && s.botaoClaro)}
                onClick={() => void agir('gerarSenha', { usuario: c.usuario })}
              >
                {c.temSenha ? 'Trocar senha' : 'Gerar senha'}
              </button>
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
