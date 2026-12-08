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
} from '@/lib/wwe/regras';
import { Ficha } from './Ficha';
import { TelaJogador } from './TelaJogador';
import { Circulos, Passo, Quadro, Registros, Texto, TextoLivro, Titulo, cx, type Agir } from './ui';
import s from './wwe.module.css';

type Aba = 'mesa' | 'acessos';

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

  if (vendo) return <VisaoDoJogador ficha={vendo} estado={estado} voltar={() => ver(null)} />;

  return (
    <>
      <div className={s.topo}>
        <Titulo nivel="p" className={s.marca}>
          WWE
        </Titulo>
        <nav className={s.topoAbas} aria-label="Telas do mestre">
          {(
            [
              ['mesa', 'Fichas'],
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
          {aba === 'acessos' && <Acessos estado={estado} agir={agir} senhas={senhas} ver={ver} />}
          {aba === 'mesa' && aberta && (
            <FichaDoMestre key={aberta.id} ficha={aberta} agir={agir} voltar={() => abrir(null)} />
          )}
          {aba === 'mesa' && !aberta && (
            <>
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
    permissoes: estado.permissoes,
    registros: estado.registros.filter((r) => !r.secreto),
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
    <Quadro>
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

function FichaDoMestre({ ficha: f, agir, voltar }: { ficha: FichaCompleta; agir: Agir; voltar: () => void }) {
  const [confirmando, setConfirmando] = useState(false);
  const editar = (campo: string, valor: unknown) => agir('editar', { fichaId: f.id, campo, valor });
  const classe = classePorId(f.classe);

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
              <div className={s.contaBotoes}>
                <button type="button" className={cx(s.botao, s.botaoClaro)} onClick={() => ver(c.fichaId)}>
                  <i className="fa-solid fa-eye" aria-hidden /> Ver tela do jogador
                </button>
                <button
                  type="button"
                  className={cx(s.botao, c.temSenha && s.botaoClaro)}
                  onClick={() => void agir('gerarSenha', { usuario: c.usuario })}
                >
                  {c.temSenha ? 'Trocar senha' : 'Gerar senha'}
                </button>
              </div>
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
