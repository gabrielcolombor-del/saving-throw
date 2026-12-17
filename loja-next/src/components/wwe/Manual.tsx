'use client';

import { INDICE_MANUAL, MANUAL_HTML } from '@/lib/wwe/manual';
import { cx } from './ui';
import s from './wwe.module.css';

/** O livro de regras inteiro, para consultar durante o jogo. O HTML vem do livro revisado, gerado no build. */
export function Manual() {
  const ir = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <div className={s.manual}>
      <nav className={s.manualIndice} aria-label="Seções do manual">
        {INDICE_MANUAL.map((sec) => (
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
        <article className={s.manualTexto} dangerouslySetInnerHTML={{ __html: MANUAL_HTML }} />
      </section>
    </div>
  );
}
