'use client';

import { ACAMPAMENTO_HTML, INDICE_ACAMPAMENTO, INDICE_MANUAL, MANUAL_HTML, type SecaoManual } from '@/lib/wwe/manual';
import { cx } from './ui';
import s from './wwe.module.css';

/** Um texto do livro (gerado do .md revisado) com índice das seções ao lado. */
function Livro({ html, indice, rotulo }: { html: string; indice: SecaoManual[]; rotulo: string }) {
  const ir = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <div className={s.manual}>
      <nav className={s.manualIndice} aria-label={rotulo}>
        {indice.map((sec) => (
          <button
            key={sec.id}
            type="button"
            className={sec.nivel === 3 ? s.manualIndiceSub : undefined}
            onClick={() => ir(sec.id)}
          >
            {sec.nome}
          </button>
        ))}
      </nav>
      {/* Sem o Quadro animado: ele só aparece quando parte dele entra na tela, e o livro é alto demais. */}
      <section className={cx(s.quadro, s.molduraCantoneira)}>
        <article className={s.manualTexto} dangerouslySetInnerHTML={{ __html: html }} />
      </section>
    </div>
  );
}

/** O livro de regras inteiro, para consultar durante o jogo. */
export const Manual = () => <Livro html={MANUAL_HTML} indice={INDICE_MANUAL} rotulo="Seções do manual" />;

/** A ficha do Acampamento do bando, para todos consultarem. */
export const Acampamento = () => (
  <Livro html={ACAMPAMENTO_HTML} indice={INDICE_ACAMPAMENTO} rotulo="Seções da ficha do Acampamento" />
);
