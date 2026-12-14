'use client';

import {
  MAX_DOR,
  MAX_LEALDADE,
  MAX_VIDA_EXTRA_CAPANGA,
  NUM_CAPANGAS,
  dependentesDa,
  maxVidaCapanga,
  maxVidaCompanheiro,
  type FichaCompleta,
} from '@/lib/wwe/regras';
import { Circulos, Numero, Passo, Quadro, Texto, Titulo, cx, type Agir, type Moldura } from './ui';
import s from './wwe.module.css';

/**
 * A aba dos dependentes da classe: a Gangue do Chefe (5 capangas) ou o Companheiro Animal do Combatente.
 * O jogador marca tudo sozinho, como a montaria.
 */
export function Dependentes({
  ficha: f,
  agir: agirMesa,
  mestre = false,
}: {
  ficha: FichaCompleta;
  agir: Agir;
  mestre?: boolean;
}) {
  const agir: Agir = (tipo, dados) => agirMesa(tipo, { ...dados, fichaId: f.id });
  const tipo = dependentesDa(f);
  if (tipo === 'gangue') return <Gangue ficha={f} agir={agir} mestre={mestre} />;
  if (tipo === 'companheiro') return <Companheiro ficha={f} agir={agir} />;
  return null;
}

const MOLDURAS_CAPANGA: Moldura[] = ['bilhete', 'ingresso', 'corda', 'placa', 'cantoneira'];

function Gangue({ ficha: f, agir, mestre }: { ficha: FichaCompleta; agir: Agir; mestre: boolean }) {
  const g = f.gangue;
  const max = maxVidaCapanga(f);
  const mudar = (campo: string, valor: unknown) => agir('dependente', { alvo: 'gangue', campo, valor });
  const capanga = (indice: number, campo: string) => (valor: unknown) =>
    agir('dependente', { alvo: 'capanga', indice, campo, valor });
  const capangas = Array.from({ length: NUM_CAPANGAS }, (_, i) => g.capangas[i] ?? { nome: '', dor: 0, vida: 0 });
  const dePe = capangas.filter((k) => k.vida < max).length;

  return (
    <>
      <Quadro titulo="A Gangue" moldura="couro" extra={<span>{`${dePe} de ${NUM_CAPANGAS} de pé`}</span>}>
        <div className={s.pilha}>
          <p className={s.apoio}>
            Age na sua carta de iniciativa, com 2 Ações por turno. Ataca como NPC de NdC 2 (+1) e, atirando em
            grupo no mesmo alvo, causa o dano da arma +1. As rolagens dela não geram Esperança nem Medo.
          </p>
          <div className={s.numeros}>
            <div className={s.numero}>
              <Titulo nivel="h3" className={s.numeroNome}>
                Lealdade
              </Titulo>
              <Passo
                rotulo="Lealdade"
                valor={g.lealdade}
                max={MAX_LEALDADE}
                mudar={(v) => void mudar('lealdade', v)}
              />
            </div>
            <div className={s.numero}>
              <Titulo nivel="h3" className={s.numeroNome}>
                Vida extra
              </Titulo>
              {mestre ? (
                <Passo
                  rotulo="Círculos de Vida extras por capanga"
                  valor={g.vidaExtra}
                  max={MAX_VIDA_EXTRA_CAPANGA}
                  mudar={(v) => void mudar('vidaExtra', v)}
                />
              ) : (
                <Numero className={s.numeroValor} valor={g.vidaExtra} sinal />
              )}
            </div>
          </div>
          <p className={s.apoio}>
            Ordenar a Gangue: role +Lealdade. Gaste 1 Lealdade para eles agirem sem rolar ou levarem um golpe no
            seu lugar. A Vida extra por capanga só sobe com Habilidade (Gangue Veterana +1, Heróis até o Fim +2), e
            quem ajusta é o mestre.
          </p>
        </div>
      </Quadro>

      <div className={s.dependentes}>
        {capangas.map((k, i) => {
          const fora = k.vida >= max;
          return (
            <Quadro key={i} moldura={MOLDURAS_CAPANGA[i % MOLDURAS_CAPANGA.length]} className={cx(fora && s.dependenteFora)}>
              <div className={s.pilha}>
                <div className={cx(s.linha, s.entre)}>
                  <span className={s.rotulo}>Capanga {i + 1}</span>
                  {fora && <span className={s.selo}>Fora de ação</span>}
                </div>
                <Texto
                  rotulo={`Nome do capanga ${i + 1}`}
                  className={s.entradaDependente}
                  valor={k.nome}
                  salvar={capanga(i, 'nome')}
                  placeholder="Dê um nome"
                  maxLength={40}
                />
                <span className={s.rotulo}>Dor</span>
                <Circulos
                  rotulo={`Dor do capanga ${i + 1}`}
                  icone="fa-hand-fist"
                  marcados={k.dor}
                  max={MAX_DOR}
                  mudar={(v) => void capanga(i, 'dor')(v)}
                  pequenos
                />
                <span className={s.rotulo}>Vida</span>
                <Circulos
                  rotulo={`Vida do capanga ${i + 1}`}
                  icone="fa-skull"
                  marcados={Math.min(k.vida, max)}
                  max={max}
                  mudar={(v) => void capanga(i, 'vida')(v)}
                  pequenos
                />
              </div>
            </Quadro>
          );
        })}
      </div>
    </>
  );
}

function Companheiro({ ficha: f, agir }: { ficha: FichaCompleta; agir: Agir }) {
  const a = f.companheiro;
  const max = maxVidaCompanheiro(f);
  const lendaria = f.aprendidos.includes('besta-lendaria');
  const mudar = (campo: string) => (valor: unknown) => agir('dependente', { alvo: 'companheiro', campo, valor });
  const caido = a.vida >= max;

  return (
    <div className={s.fichaMetade}>
      <Quadro titulo="Companheiro animal" moldura="couro" className={cx(caido && s.dependenteFora)}>
        <div className={s.pilha}>
          {caido && <span className={s.selo}>Caído</span>}
          <Texto
            rotulo="Nome do companheiro"
            mostrarRotulo
            valor={a.nome}
            salvar={mudar('nome')}
            placeholder="Como ele se chama?"
            maxLength={40}
          />
          <Texto
            rotulo="Espécie"
            mostrarRotulo
            valor={a.especie}
            salvar={mudar('especie')}
            placeholder="Lobo, gavião, cão de caça, coiote..."
            maxLength={40}
          />
          <span className={s.rotulo}>Dor</span>
          <Circulos
            rotulo="Dor do companheiro"
            icone="fa-hand-fist"
            marcados={a.dor}
            max={MAX_DOR}
            mudar={(v) => void mudar('dor')(v)}
          />
          <span className={s.rotulo}>Vida</span>
          <Circulos
            rotulo="Vida do companheiro"
            icone="fa-skull"
            marcados={Math.min(a.vida, max)}
            max={max}
            mudar={(v) => void mudar('vida')(v)}
          />
        </div>
      </Quadro>
      <Quadro titulo="Como ele luta" moldura="placa" cheio>
        <ul className={s.listaRegras}>
          {lendaria ? (
            <>
              <li>Ataca como NdC 4 (+2), com 2 Ações por turno.</li>
              <li>Causa 2 de dano em Vida e nunca foge.</li>
              <li>Acertando um NPC comum com 10+, o NPC sai do combate.</li>
            </>
          ) : (
            <>
              <li>Ataca como NdC 2 (+1), com 1 Ação por turno.</li>
              <li>Mordida ou garras: 2 de Dor (gavião: 1 de Dor, mas pode cegar).</li>
            </>
          )}
          <li>Age na sua carta de iniciativa. Você rola, sem gerar Esperança nem Medo.</li>
          <li>Ordem que ele conhece (Truque): cumpre sem rolar. Algo arriscado: role +Tradição.</li>
          <li>Vida: 6, +2 com Laços com o Companheiro, +2 com Besta Lendária.</li>
        </ul>
      </Quadro>
    </div>
  );
}
