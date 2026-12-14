'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import type { Estado } from '@/lib/wwe/regras';
import { BolaDeFeno, Estrela, Horizonte, Poeira, Rodape, Tambor } from './Ornamentos';
import { TelaJogador } from './TelaJogador';
import { TelaMestre } from './TelaMestre';
import { Titulo, cx, type Agir } from './ui';
import s from './wwe.module.css';

/** De quanto em quanto tempo a tela busca o que os outros fizeram. */
const INTERVALO_MS = 4000;

export function Mesa({ inicial }: { inicial: Estado | null }) {
  const [estado, setEstado] = useState(inicial);
  const [senhas, setSenhas] = useState<Record<string, string>>({});
  const [erro, setErro] = useState('');
  const versao = useRef(0); // muda a cada ação: descarta atualização que saiu antes dela
  const dentro = estado !== null;

  const sairDaTela = useCallback(() => {
    setEstado(null);
    setSenhas({});
  }, []);

  const atualizar = useCallback(async () => {
    const v = versao.current;
    try {
      const r = await fetch('/api/wwe/estado', { cache: 'no-store' });
      if (r.status === 401) return sairDaTela();
      if (r.ok) {
        const novo: Estado = await r.json();
        if (v === versao.current) setEstado(novo);
      }
    } catch {
      // Sem rede por um instante: a próxima volta tenta de novo.
    }
  }, [sairDaTela]);

  useEffect(() => {
    if (!dentro) return;
    const volta = () => document.visibilityState === 'visible' && void atualizar();
    const t = setInterval(volta, INTERVALO_MS);
    document.addEventListener('visibilitychange', volta);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', volta);
    };
  }, [dentro, atualizar]);

  useEffect(() => {
    if (!erro) return;
    const t = setTimeout(() => setErro(''), 5000);
    return () => clearTimeout(t);
  }, [erro]);

  const agir: Agir = useCallback(
    async (tipo, dados = {}) => {
      const v = ++versao.current;
      try {
        const r = await fetch('/api/wwe/acao', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...dados, tipo }),
        });
        const corpo = await r.json().catch(() => ({}));
        if (r.status === 401) {
          sairDaTela();
          return false;
        }
        if (!r.ok) {
          setErro(corpo.error || 'A mesa não respondeu. Tente de novo.');
          return false;
        }
        if (v === versao.current) setEstado(corpo.estado);
        if (corpo.senha) setSenhas((a) => ({ ...a, [String(dados.usuario)]: corpo.senha }));
        return true;
      } catch {
        setErro('Sem conexão com a mesa. Confira a internet e tente de novo.');
        return false;
      }
    },
    [sairDaTela],
  );

  const sair = async () => {
    await fetch('/api/wwe/logout', { method: 'POST' }).catch(() => {});
    sairDaTela();
  };

  if (!estado) return <Login aoEntrar={atualizar} />;

  return (
    <main className={s.mesa}>
      {estado.papel === 'mestre' ? (
        <TelaMestre estado={estado} agir={agir} sair={sair} senhas={senhas} />
      ) : (
        <TelaJogador estado={estado} agir={agir} sair={sair} />
      )}
      <Rodape />
      {erro && (
        <p className={s.faixaErro} role="alert">
          {erro}
        </p>
      )}
    </main>
  );
}

function Login({ aoEntrar }: { aoEntrar: () => Promise<void> }) {
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const cena = useRef<HTMLElement>(null);

  // Profundidade: o deserto acompanha de leve o mouse (só com mouse e sem "reduzir movimento").
  useEffect(() => {
    const el = cena.current;
    if (!el || !matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let quadro = 0;
    const mover = (e: PointerEvent) => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        el.style.setProperty('--px', (e.clientX / innerWidth - 0.5).toFixed(3));
        el.style.setProperty('--py', (e.clientY / innerHeight - 0.5).toFixed(3));
      });
    };
    addEventListener('pointermove', mover);
    return () => {
      removeEventListener('pointermove', mover);
      cancelAnimationFrame(quadro);
    };
  }, []);

  const entrar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    setEnviando(true);
    setErro('');
    try {
      const r = await fetch('/api/wwe/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario: dados.get('usuario'), senha: dados.get('senha') }),
      });
      if (r.ok) await aoEntrar();
      else setErro((await r.json().catch(() => ({}))).error || 'Não foi possível entrar. Tente de novo.');
    } catch {
      setErro('Sem conexão. Confira a internet e tente de novo.');
    }
    setEnviando(false);
  };

  return (
    <main ref={cena} className={cx(s.mesa, s.login)}>
      <div className={s.ceu} aria-hidden>
        <Horizonte aves />
        <Poeira />
        <BolaDeFeno />
      </div>
      <div className={s.loginCaixa}>
        <div className={s.cartaz}>
          <span className={s.prego} aria-hidden />
          <span className={s.prego} aria-hidden />
          <Estrela className={s.loginEstrela} />
          <Titulo nivel="h1" className={s.loginTitulo}>
            WWE
          </Titulo>
          <p className={s.loginSub}>Mesa do Velho Oeste</p>
          <div className={s.ornato} aria-hidden />
          <form className={s.loginForm} onSubmit={entrar}>
            <label className={s.campo}>
              <span className={s.rotulo}>Usuário</span>
              <input
                className={s.entrada}
                name="usuario"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
              />
            </label>
            <label className={s.campo}>
              <span className={s.rotulo}>Senha</span>
              <input className={s.entrada} name="senha" type="password" autoComplete="current-password" required />
            </label>
            {erro && (
              <p className={s.erro} role="alert">
                {erro}
              </p>
            )}
            <button className={cx(s.botao, s.botaoLargo)} disabled={enviando}>
              {enviando && <Tambor className={s.girando} />}
              {enviando ? 'Entrando...' : 'Entrar na mesa'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
