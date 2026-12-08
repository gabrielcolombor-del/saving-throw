'use client';

import { useState } from 'react';
import { classePorId } from '@/lib/wwe/classes';
import {
  ANTECEDENTES,
  ATRIBUTOS,
  MAX_ANTECEDENTE_INICIAL,
  custoNivel,
  movimentosDisponiveis,
  pontosRestantes,
  type Distribuicao,
  type EstadoJogador,
  type FichaCompleta,
  type PermissaoId,
} from '@/lib/wwe/regras';
import { Ficha } from './Ficha';
import { Passo, Quadro, Registros, TextoLivro, Titulo, cx, type Agir } from './ui';
import s from './wwe.module.css';

export function TelaJogador({ estado, agir, sair }: { estado: EstadoJogador; agir: Agir; sair?: () => void }) {
  const { ficha, permissoes, registros } = estado;
  const pode = (p: PermissaoId) => permissoes[p];

  return (
    <>
      <div className={s.topo}>
        <Titulo nivel="p" className={s.marca}>
          WWE
        </Titulo>
        <div className={s.topoFim}>
          {sair && (
            <button type="button" className={cx(s.botao, s.botaoClaro)} onClick={sair}>
              Sair
            </button>
          )}
        </div>
      </div>
      <div className={s.corpo}>
        <div className={s.principal}>
          {ficha.criacao && <Criacao ficha={ficha} agir={agir} />}
          <Ficha ficha={ficha} agir={agir} pode={pode} />
        </div>
        <aside className={s.lateral}>
          <Pontos ficha={ficha} agir={agir} pode={pode('pontos')} />
          <Evolucao ficha={ficha} agir={agir} pode={pode('evoluir')} anotarXp={pode('pontos')} />
          <Registros registros={registros} />
        </aside>
      </div>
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
    <Quadro cheio>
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
                <span className={s.contadorNumero}>{ficha[campo]}</span>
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
  const [escolha, setEscolha] = useState('');
  const custo = custoNivel(ficha.nivel);
  const liberado = pode && !ficha.criacao && ficha.xp >= custo;
  const opcoes = movimentosDisponiveis(ficha);

  return (
    <Quadro titulo={`Nível ${ficha.nivel}`} extra={<span>{`${ficha.xp} de ${custo} XP`}</span>}>
      <div className={s.pilha}>
        {anotarXp && (
          <div className={cx(s.linha, s.entre)}>
            <span className={s.rotulo}>XP</span>
            <Passo rotulo="XP" valor={ficha.xp} mudar={(valor) => void agir('pontos', { campo: 'xp', valor })} />
          </div>
        )}
        {!liberado && (
          <p className={s.apoio}>
            {ficha.xp >= custo
              ? 'XP suficiente. O mestre libera a evolução quando for a hora.'
              : 'Anote 1 XP a cada falha num teste.'}
          </p>
        )}
        {liberado && (
          <>
            <p>Escolha o movimento que você aprende:</p>
            {opcoes.map((m) => (
              <button
                key={m.id}
                type="button"
                className={s.opcao}
                aria-pressed={escolha === m.id}
                onClick={() => setEscolha(m.id)}
              >
                <strong>{m.nome}</strong>
                <span className={s.apoio}>
                  <TextoLivro>{m.texto}</TextoLivro>
                </span>
              </button>
            ))}
            <button
              type="button"
              className={cx(s.botao, s.botaoLargo)}
              disabled={opcoes.length > 0 && !opcoes.some((m) => m.id === escolha)}
              onClick={async () => {
                if (await agir('evoluir', { movimento: escolha })) setEscolha('');
              }}
            >
              Subir para o nível {ficha.nivel + 1}
            </button>
          </>
        )}
      </div>
    </Quadro>
  );
}
