'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { classePorId } from '@/lib/wwe/classes';
import {
  ANTECEDENTES,
  ATRIBUTOS,
  MAX_ANTECEDENTE,
  MAX_ANTECEDENTE_INICIAL,
  bonusDoNivel,
  custoNivel,
  dependentesDa,
  emMontagem,
  descreverBonus,
  pontosRestantes,
  type Distribuicao,
  type EstadoJogador,
  type FichaCompleta,
  type Pedido,
  type PermissaoId,
} from '@/lib/wwe/regras';
import { Dependentes } from './Dependentes';
import { DiarioGrupo } from './DiarioGrupo';
import { Ficha } from './Ficha';
import { Catalogo } from './Catalogo';
import { Acampamento, Manual } from './Manual';
import { Numero, Passo, Quadro, Titulo, Topo, cx, type Agir } from './ui';
import s from './wwe.module.css';

export function TelaJogador({ estado, agir, sair }: { estado: EstadoJogador; agir: Agir; sair?: () => void }) {
  const { ficha, permissoes } = estado;
  // Tudo fica liberado para marcar: o que depende do mestre vira pedido no servidor.
  // A loja é a exceção: só aparece quando o mestre abre.
  // Na montagem da ficha o catálogo fica aberto para gastar os $200; depois, só com a loja aberta.
  const montagem = emMontagem(ficha);
  const pode = (p: PermissaoId) => (p === 'compras' ? permissoes.compras || montagem : true);
  const [senhaAberta, setSenhaAberta] = useState(false);
  const [aba, setAba] = useState<'ficha' | 'dependentes' | 'diario' | 'manual' | 'catalogo' | 'acampamento'>('ficha');
  const dependentes = dependentesDa(ficha);

  return (
    <>
      <Topo
        rotulo="Telas do jogador"
        abas={[
          ['ficha', 'Ficha', 'fa-scroll'],
          ...(dependentes === 'gangue'
            ? ([['dependentes', 'Gangue', 'fa-people-group']] as const)
            : dependentes === 'companheiro'
              ? ([['dependentes', 'Companheiro', 'fa-paw']] as const)
              : []),
          ['diario', 'Diário do grupo', 'fa-book-open'],
          ['catalogo', 'Catálogo', 'fa-store'],
          ['acampamento', 'Acampamento', 'fa-campground'],
          ['manual', 'Manual', 'fa-book'],
        ]}
        atual={aba}
        mudar={(id) => {
          setAba(id as 'ficha' | 'dependentes' | 'diario' | 'manual' | 'catalogo' | 'acampamento');
          window.scrollTo({ top: 0 });
        }}
        sair={sair}
      />
      <div className={cx(s.corpo, ['manual', 'acampamento', 'catalogo'].includes(aba) && s.corpoInteiro)}>
        <div className={s.principal}>
          {aba === 'manual' ? (
            <Manual />
          ) : aba === 'acampamento' ? (
            <Acampamento />
          ) : aba === 'catalogo' ? (
            <Catalogo
              ficha={ficha}
              agir={agir}
              podeComprar={pode('compras')}
              aviso={
                montagem
                  ? 'Ficha em montagem: compre o que quiser com os seus $200. A loja fecha quando você concluir a ficha.'
                  : permissoes.compras
                    ? 'Loja aberta: o mestre liberou as compras.'
                    : 'Loja fechada: dá para olhar, e o mestre libera as compras quando houver onde comprar.'
              }
            />
          ) : aba === 'diario' ? (
            <DiarioGrupo
              diario={estado.diario}
              mapaVersao={estado.mapaVersao}
              agir={agir}
              mestre={false}
              meuId={ficha.id}
              inerte={!sair}
            />
          ) : aba === 'dependentes' && dependentes ? (
            <Dependentes ficha={ficha} agir={agir} />
          ) : (
            <>
              {ficha.criacao && <Criacao ficha={ficha} agir={agir} />}
              <Ficha ficha={ficha} agir={agir} pode={pode} destinos={estado.destinos} />
            </>
          )}
        </div>
        <aside className={s.lateral} hidden={['manual', 'acampamento', 'catalogo'].includes(aba)}>
          <MeusPedidos pedidos={estado.pedidos} />
          <Pontos ficha={ficha} agir={agir} pode />
          <Evolucao ficha={ficha} agir={agir} pode anotarXp />
          {sair && (
            <button type="button" className={s.ligacao} onClick={() => setSenhaAberta(true)}>
              <i className="fa-solid fa-key" aria-hidden /> Trocar minha senha
            </button>
          )}
        </aside>
      </div>
      {sair && (estado.trocarSenha || senhaAberta) && (
        <TrocarSenha primeiro={estado.trocarSenha} agir={agir} fechar={() => setSenhaAberta(false)} />
      )}
    </>
  );
}

/** Primeira entrada: distribuir os pontos iniciais da classe. */
function Criacao({ ficha, agir }: { ficha: FichaCompleta; agir: Agir }) {
  const [d, setD] = useState<Distribuicao>({
    atributos: ficha.atributos,
    antecedentes: ficha.antecedentes,
    potencia: ficha.montaria.potencia,
    resistencia: ficha.montaria.resistencia,
  });
  const resta = pontosRestantes(d);
  const pronto = resta.atributos === 0 && resta.antecedentes === 0 && resta.montaria === 0;
  const classe = classePorId(ficha.classe);
  const faltam = (n: number) => (
    <span className={s.apoio}>{n < 0 ? `Tire ${-n}` : n === 0 ? 'Tudo distribuído' : `Faltam ${n}`}</span>
  );

  return (
    <Quadro titulo="Monte seu personagem">
      <div className={s.pilha}>
        <p>
          {classe?.descricao} {classe && `O forte da classe é ${classe.principal}.`}
        </p>
        <div className={s.fichaMetade}>
          <div className={s.pilha}>
            <div className={cx(s.linha, s.entre)}>
              <Titulo nivel="h3" className={s.atributoNome}>
                Atributos
              </Titulo>
              {faltam(resta.atributos)}
            </div>
            {ATRIBUTOS.map((a) => (
              <div key={a.id} className={cx(s.linha, s.entre)}>
                <span>
                  <strong>{a.nome}</strong>
                  <br />
                  <span className={s.apoio}>{a.efeito}</span>
                </span>
                <Passo
                  rotulo={a.nome}
                  valor={d.atributos[a.id]}
                  max={d.atributos[a.id] + Math.max(0, resta.atributos)}
                  mudar={(v) => setD({ ...d, atributos: { ...d.atributos, [a.id]: v } })}
                />
              </div>
            ))}
            <div className={cx(s.linha, s.entre)}>
              <Titulo nivel="h3" className={s.atributoNome}>
                Montaria
              </Titulo>
              {faltam(resta.montaria)}
            </div>
            {(['potencia', 'resistencia'] as const).map((campo) => {
              const nome = campo === 'potencia' ? 'Potência' : 'Resistência';
              return (
                <div key={campo} className={cx(s.linha, s.entre)}>
                  <strong>{nome}</strong>
                  <Passo
                    rotulo={nome}
                    valor={d[campo]}
                    max={d[campo] + Math.max(0, resta.montaria)}
                    mudar={(v) => setD({ ...d, [campo]: v })}
                  />
                </div>
              );
            })}
          </div>
          <div className={s.pilha}>
            <div className={cx(s.linha, s.entre)}>
              <Titulo nivel="h3" className={s.atributoNome}>
                Antecedentes
              </Titulo>
              {faltam(resta.antecedentes)}
            </div>
            {ANTECEDENTES.map((a) => (
              <div key={a.id} className={cx(s.linha, s.entre)} style={{ flexWrap: 'nowrap' }}>
                <span>
                  <strong>{a.nome}</strong>
                  <br />
                  <span className={s.apoio}>{a.dica}</span>
                </span>
                <Passo
                  rotulo={a.nome}
                  valor={d.antecedentes[a.id]}
                  max={Math.min(MAX_ANTECEDENTE_INICIAL, d.antecedentes[a.id] + Math.max(0, resta.antecedentes))}
                  mudar={(v) => setD({ ...d, antecedentes: { ...d.antecedentes, [a.id]: v } })}
                />
              </div>
            ))}
          </div>
        </div>
        <button
          type="button"
          className={cx(s.botao, s.botaoLargo)}
          disabled={!pronto}
          onClick={() => void agir('concluirCriacao', d)}
        >
          {pronto ? 'Concluir ficha' : 'Distribua todos os pontos para concluir'}
        </button>
      </div>
    </Quadro>
  );
}

function Pontos({ ficha, agir, pode }: { ficha: FichaCompleta; agir: Agir; pode: boolean }) {
  return (
    <Quadro cheio className={s.quadroPontos}>
      <div className={s.pilha}>
        {(
          [
            ['esperanca', 'Esperança', 'Anote quando o dado de Esperança vencer; gaste nas habilidades da classe.'],
            ['sina', 'Cartas de Sina', 'Ganhas por ações espetaculares: refazem testes e reanimam aliados.'],
          ] as const
        ).map(([campo, nome, dica]) => (
          <div key={campo}>
            <div className={s.contador}>
              <Titulo className={s.quadroTitulo}>{nome}</Titulo>
              {pode ? (
                <Passo rotulo={nome} valor={ficha[campo]} mudar={(valor) => void agir('pontos', { campo, valor })} />
              ) : (
                <Numero className={s.contadorNumero} valor={ficha[campo]} />
              )}
            </div>
            <p className={s.apoio}>{dica}</p>
          </div>
        ))}
      </div>
    </Quadro>
  );
}

function Evolucao({
  ficha,
  agir,
  pode,
  anotarXp,
}: {
  ficha: FichaCompleta;
  agir: Agir;
  pode: boolean;
  anotarXp: boolean;
}) {
  const [atributo, setAtributo] = useState('');
  const [antecedente, setAntecedente] = useState('');
  const custo = custoNivel(ficha.nivel);
  const liberado = pode && !ficha.criacao && ficha.xp >= custo;
  const bonus = bonusDoNivel(ficha.nivel + 1);
  const completo =
    (!bonus.atributo || !!atributo) &&
    (!bonus.antecedente || !!antecedente);

  return (
    <Quadro titulo={`Nível ${ficha.nivel}`} extra={<span>{`${ficha.xp} de ${custo} XP`}</span>}>
      <div className={s.pilha}>
        {anotarXp && (
          <div className={cx(s.linha, s.entre)}>
            <span className={s.rotulo}>XP</span>
            <Passo rotulo="XP" valor={ficha.xp} mudar={(valor) => void agir('pontos', { campo: 'xp', valor })} />
          </div>
        )}
        <p className={s.apoio}>
          No nível {ficha.nivel + 1}: {descreverBonus(ficha, ficha.nivel + 1)}. Atributo e Habilidade novos só
          entram quando você tem o XP.
        </p>
        {!liberado && (
          <p className={s.apoio}>
            {ficha.xp >= custo
              ? 'XP suficiente. O mestre libera a subida de nível quando for a hora.'
              : `Faltam ${custo - ficha.xp} XP. Anote 1 XP a cada falha num teste e no fim da sessão.`}
          </p>
        )}
        {liberado && (
          <>
            {bonus.atributo > 0 && (
              <label className={s.campo}>
                <span className={s.rotulo}>Atributo que sobe</span>
                <select className={s.entrada} value={atributo} onChange={(e) => setAtributo(e.target.value)}>
                  <option value="">Escolha</option>
                  {ATRIBUTOS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nome} ({ficha.atributos[a.id]} → {ficha.atributos[a.id] + 1})
                    </option>
                  ))}
                </select>
              </label>
            )}
            {bonus.antecedente > 0 && (
              <label className={s.campo}>
                <span className={s.rotulo}>Antecedente que sobe</span>
                <select className={s.entrada} value={antecedente} onChange={(e) => setAntecedente(e.target.value)}>
                  <option value="">Escolha</option>
                  {ANTECEDENTES.filter((a) => ficha.antecedentes[a.id] < MAX_ANTECEDENTE).map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nome} ({ficha.antecedentes[a.id]} → {ficha.antecedentes[a.id] + 1})
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button
              type="button"
              className={cx(s.botao, s.botaoLargo)}
              disabled={!completo}
              onClick={async () => {
                if (await agir('evoluir', { atributo, antecedente })) {
                  setAtributo('');
                  setAntecedente('');
                }
              }}
            >
              Gastar {custo} XP e subir para o nível {ficha.nivel + 1}
            </button>
          </>
        )}
      </div>
    </Quadro>
  );
}

/** O que o jogador marcou e ainda espera o mestre (e as respostas dos últimos minutos). */
function MeusPedidos({ pedidos }: { pedidos: Pedido[] }) {
  if (!pedidos.length) return null;
  const selo = { pendente: 'Esperando', aprovado: 'Liberado', recusado: 'Recusado' } as const;
  return (
    <Quadro titulo="Pedidos ao mestre" moldura="bilhete">
      <ul className={s.meusPedidos}>
        {pedidos.map((p) => (
          <li key={p.id} className={s.meuPedido} data-situacao={p.situacao}>
            <span className={s.meuPedidoSelo}>{selo[p.situacao]}</span>
            <span>{p.resumo}</span>
          </li>
        ))}
      </ul>
    </Quadro>
  );
}

/** Primeiro acesso: convite para trocar a senha que o mestre passou por uma só do jogador. */
function TrocarSenha({ primeiro, agir, fechar }: { primeiro: boolean; agir: Agir; fechar: () => void }) {
  const janela = useRef<HTMLDialogElement>(null);
  const [senha, setSenha] = useState('');
  const [repetida, setRepetida] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    const d = janela.current;
    if (d && !d.open) d.showModal();
  }, []);

  const depois = async () => {
    if (primeiro) await agir('minhaSenha', { pular: true });
    fechar();
  };
  const salvar = async (e: FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    if (await agir('minhaSenha', { senha })) fechar();
    setEnviando(false);
  };
  const curta = senha.length > 0 && senha.length < 6;
  const diferente = repetida.length > 0 && senha !== repetida;

  return (
    <dialog
      ref={janela}
      className={s.loja}
      aria-label="Trocar senha"
      onCancel={(e) => {
        e.preventDefault();
        void depois();
      }}
    >
      <form className={s.lojaCaixa} onSubmit={salvar}>
        <div className={s.lojaTopo}>
          <div className={s.lojaCabeca}>
            <Titulo nivel="h2" className={s.lojaTitulo}>
              {primeiro ? 'Bem-vindo a mesa' : 'Trocar senha'}
            </Titulo>
            <span className={s.apoio}>
              {primeiro
                ? 'Você entrou com a senha do mestre. Escolha uma só sua.'
                : 'A senha nova vale a partir do próximo login.'}
            </span>
          </div>
        </div>
        <div className={cx(s.pilha, s.senhaCorpo)}>
          <label className={s.campo}>
            <span className={s.rotulo}>Senha nova</span>
            <input
              className={s.entrada}
              type="password"
              autoComplete="new-password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              minLength={6}
              maxLength={60}
              required
              autoFocus
            />
            {curta && <span className={s.apoio}>Pelo menos 6 caracteres.</span>}
          </label>
          <label className={s.campo}>
            <span className={s.rotulo}>Repita a senha</span>
            <input
              className={s.entrada}
              type="password"
              autoComplete="new-password"
              value={repetida}
              onChange={(e) => setRepetida(e.target.value)}
              maxLength={60}
              required
            />
            {diferente && <span className={s.apoio}>As duas não batem.</span>}
          </label>
          <div className={cx(s.linha, s.entre)}>
            <button type="button" className={s.ligacao} onClick={() => void depois()}>
              {primeiro ? 'Agora não' : 'Cancelar'}
            </button>
            <button className={s.botao} disabled={enviando || senha.length < 6 || senha !== repetida}>
              Salvar senha
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
