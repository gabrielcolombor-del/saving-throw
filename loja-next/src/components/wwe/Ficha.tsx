'use client';

import { useState } from 'react';
import { classePorId } from '@/lib/wwe/classes';
import {
  ANTECEDENTES,
  ATRIBUTOS,
  EFEITOS_DOR,
  FIDELIDADE,
  MAX_ANTECEDENTE,
  MAX_DOR,
  maxAcoes,
  maxMovimentos,
  maxVida,
  maxVidaMontaria,
  movimentosDaFicha,
  semAcento,
  type AlvoId,
  type Arma,
  type FichaCompleta,
  type Item,
  type Modo,
  type PermissaoId,
} from '@/lib/wwe/regras';
import { Circulos, EscolhaModo, Passo, Quadro, Texto, TextoLivro, Titulo, cx, type Agir } from './ui';
import s from './wwe.module.css';

/**
 * A ficha, igual para jogador e mestre. O jogador mexe no que o mestre liberou (`pode`);
 * o mestre também altera os números.
 */
export function Ficha({
  ficha: f,
  agir: agirMesa,
  pode,
  mestre = false,
}: {
  ficha: FichaCompleta;
  agir: Agir;
  pode: (p: PermissaoId) => boolean;
  mestre?: boolean;
}) {
  const [modo, setModo] = useState<Modo>('normal');
  const [ajuste, setAjuste] = useState(0);

  const agir: Agir = (tipo, dados) => agirMesa(tipo, { ...dados, fichaId: f.id });
  const editar = (campo: string, valor: unknown) => agir('editar', { campo, valor });
  const escrever = (campo: string) => (valor: string) => agir('escrever', { campo, valor });
  const marcar = (campo: string) =>
    pode('condicoes') ? (valor: number) => void agir('marcar', { campo, valor }) : undefined;

  const podeRolar = pode('rolar') && (mestre || !f.criacao);
  const podeEscrever = pode('inventario');
  const rolar = async (alvo: AlvoId) => {
    if (await agir('rolar', { alvo, modo, ajuste })) {
      setModo('normal');
      setAjuste(0);
    }
  };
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
      </header>

      {podeRolar && (
        <Quadro titulo="Rolar dados" extra={<span className={s.apoio}>Toque num atributo ou antecedente</span>}>
          <div className={cx(s.linha, s.entre)}>
            <EscolhaModo modo={modo} mudar={setModo} />
            <span className={s.linha}>
              <span className={s.rotulo}>Ajuste</span>
              <Passo rotulo="ajuste" valor={ajuste} mudar={setAjuste} min={-5} max={5} sinal />
            </span>
          </div>
        </Quadro>
      )}

      <div className={s.fichaMetade}>
        <Quadro cheio titulo="Atributos">
          <div className={s.pilha}>
            {ATRIBUTOS.map((a) => (
              <div key={a.id} className={s.atributo}>
                <button
                  type="button"
                  className={s.atributoCaixa}
                  disabled={!podeRolar}
                  aria-label={`${a.nome} ${f.atributos[a.id]}${podeRolar ? ', rolar teste' : ''}`}
                  onClick={() => rolar(a.id)}
                >
                  {f.atributos[a.id]}
                </button>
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
                <button
                  type="button"
                  className={s.antecedenteNome}
                  title={a.dica}
                  disabled={!podeRolar}
                  aria-label={`${a.nome} ${f.antecedentes[a.id]}${podeRolar ? ', rolar teste' : ''}`}
                  onClick={() => rolar(a.id)}
                >
                  <i className={`fa-solid ${a.icone}`} aria-hidden />
                  {semAcento(a.nome)}
                </button>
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

      <div className={s.fichaMetade}>
        <Quadro
          titulo="Combate"
          extra={
            pode('condicoes') && (
              <button type="button" className={s.ligacao} onClick={() => void agir('novoTurno')}>
                Novo turno
              </button>
            )
          }
        >
          <div className={s.numeros}>
            <div className={s.numero}>
              <Titulo nivel="h3" className={s.numeroNome}>
                Movimentos
              </Titulo>
              <Circulos
                rotulo="Movimentos usados"
                icone="fa-person-running"
                marcados={f.movimentosUsados}
                max={maxMovimentos(f)}
                mudar={marcar('movimentosUsados')}
              />
            </div>
            <div className={s.numero}>
              <Titulo nivel="h3" className={s.numeroNome}>
                Ações de combate
              </Titulo>
              <Circulos
                rotulo="Ações usadas"
                icone="fa-gun"
                marcados={f.acoesUsadas}
                max={maxAcoes(f)}
                mudar={marcar('acoesUsadas')}
              />
            </div>
            <div className={s.numero}>
              <Titulo nivel="h3" className={s.numeroNome}>
                Iniciativa
              </Titulo>
              <span className={cx(s.numeroValor, /[♥♦]/.test(f.iniciativa) && s.naipeVermelho)}>
                {f.iniciativa || '-'}
              </span>
            </div>
            <div className={s.numero}>
              <Titulo nivel="h3" className={s.numeroNome}>
                Defesa
              </Titulo>
              {mestre ? (
                <Passo rotulo="defesa" valor={f.defesa} max={20} mudar={(v) => void editar('defesa', v)} />
              ) : (
                <span className={s.numeroValor}>{f.defesa}</span>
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
      </div>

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
                mudar={pode('condicoes') ? (valor) => void agir('recurso', { id: r.id, valor }) : undefined}
                pequenos
              />
            </div>
          ))}
          <div className={s.movimentos}>
            {movimentosDaFicha(f).map((m) => (
              <div key={m.id}>
                <Titulo nivel="h3" className={s.movimentoNome}>
                  {m.nome}
                </Titulo>
                <p>
                  <TextoLivro>{m.texto}</TextoLivro>
                </p>
              </div>
            ))}
          </div>
          {(podeEscrever || f.habilidades) && (
            <Texto
              rotulo="Outras habilidades"
              mostrarRotulo
              area
              valor={f.habilidades}
              salvar={escrever('habilidades')}
              disabled={!podeEscrever}
              maxLength={4000}
            />
          )}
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
          salvar={podeEscrever ? (valor) => agir('itens', { valor }) : undefined}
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
          salvar={podeEscrever ? (valor) => agir('armas', { valor }) : undefined}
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
                    {mestre ? (
                      <Passo
                        rotulo={nome}
                        valor={f.montaria[campo]}
                        max={9}
                        mudar={(v) => void editar(campo, v)}
                      />
                    ) : (
                      <span className={s.numeroValor}>{f.montaria[campo]}</span>
                    )}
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
                disabled={!mestre}
                onClick={() => void editar('fidelidade', i)}
              >
                <span className={s.fidelidadeNum}>{i}</span>
                {texto}
              </button>
            ))}
          </div>
        </Quadro>
      </div>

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
