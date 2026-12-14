/*
 * Desenhos de Velho Oeste da mesa, todos em SVG próprio: estrela de xerife, horizonte de
 * mesetas e cactos, bola de feno, tambor de revólver. São enfeite: ficam fora da leitura
 * de tela (aria-hidden) e as animações respeitam "reduzir movimento" no CSS.
 */
import s from './wwe.module.css';

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

/** Estrela de xerife de 6 pontas, com bolinhas nas pontas. */
export function Estrela({ className }: { className?: string }) {
  const pontos: string[] = [];
  const bolas: [number, number][] = [];
  for (let i = 0; i < 12; i++) {
    const ang = (Math.PI / 6) * i - Math.PI / 2;
    const r = i % 2 ? 19 : 44;
    const x = 50 + r * Math.cos(ang);
    const y = 50 + r * Math.sin(ang);
    pontos.push(`${x.toFixed(2)},${y.toFixed(2)}`);
    if (!(i % 2)) bolas.push([50 + 46 * Math.cos(ang), 50 + 46 * Math.sin(ang)]);
  }
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden focusable="false">
      <polygon points={pontos.join(' ')} fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      {bolas.map(([x, y], i) => (
        <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r="6" fill="currentColor" />
      ))}
      <circle cx="50" cy="50" r="15" fill="none" stroke="var(--estrela-miolo, #fdf3df)" strokeWidth="2.5" opacity="0.8" />
      <circle cx="50" cy="50" r="4" fill="var(--estrela-miolo, #fdf3df)" opacity="0.8" />
    </svg>
  );
}

/** Saguaro desenhado com a base em (0,0) e uns 60 de altura. */
function Cacto({ x, y, esc = 1, inverter }: { x: number; y: number; esc?: number; inverter?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${inverter ? -esc : esc} ${esc})`}>
      <rect x="-5.5" y="-62" width="11" height="62" rx="5.5" />
      <rect x="-19" y="-44" width="8" height="22" rx="4" />
      <rect x="-19" y="-29" width="15" height="8" rx="4" />
      <rect x="10" y="-52" width="8" height="24" rx="4" />
      <rect x="4" y="-35" width="14" height="8" rx="4" />
    </g>
  );
}

/** Moinho de vento de fazenda, base em (0,0). */
function Moinho({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-9 0 L-2 -70 L2 -70 L9 0 Z M-6 -22 L6 -22 M-4 -45 L4 -45" stroke="currentColor" strokeWidth="2" />
      <g className={s.moinhoPas} style={{ transformOrigin: '0px -72px' }}>
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x="-1.6" y="-94" width="3.2" height="22" rx="1" transform={`rotate(${i * 45} 0 -72)`} />
        ))}
      </g>
      <path d="M2 -72 L22 -68 L22 -76 Z" />
    </g>
  );
}

/**
 * Horizonte do deserto em três planos (mesetas ao fundo, colinas, chão com cactos).
 * As camadas leem --px/--py do pai para o efeito de profundidade.
 */
export function Horizonte({ className, sol = true, aves = false }: { className?: string; sol?: boolean; aves?: boolean }) {
  return (
    <svg className={cx(s.horizonte, className)} viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" aria-hidden focusable="false">
      {sol && (
        <g className={s.camadaSol}>
          <circle cx="880" cy="165" r="120" className={s.solHalo} />
          <circle cx="880" cy="165" r="74" className={s.sol} />
        </g>
      )}
      {aves && (
        <g className={s.aves} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path className={s.ave} d="M300 90 q8 -8 16 0 q8 -8 16 0" />
          <path className={s.ave} d="M350 70 q6 -6 12 0 q6 -6 12 0" style={{ animationDelay: '-1.4s' }} />
          <path className={s.ave} d="M262 64 q5 -5 10 0 q5 -5 10 0" style={{ animationDelay: '-2.6s' }} />
        </g>
      )}
      <path
        className={s.camadaLonge}
        d="M0 222 L70 222 L88 168 L232 168 L250 222 L410 222 L424 192 L520 192 L536 222 L740 222 L766 140 L858 140 L880 206 L950 206 L968 174 L1084 174 L1102 222 L1200 222 L1200 300 L0 300 Z"
      />
      <path
        className={s.camadaMeio}
        d="M0 250 C120 238 200 246 296 238 L322 204 L384 204 L404 236 C520 228 640 250 756 242 L786 212 L842 212 L862 242 C980 234 1080 250 1200 244 L1200 300 L0 300 Z"
      />
      <g className={s.camadaPerto}>
        <path d="M0 276 C200 260 400 282 600 270 C800 258 1000 282 1200 266 L1200 300 L0 300 Z" />
        <Cacto x={118} y={274} esc={1.05} />
        <Cacto x={176} y={271} esc={0.62} inverter />
        <Cacto x={1040} y={270} esc={1.25} inverter />
        <Cacto x={680} y={268} esc={0.5} />
        <Moinho x={470} y={276} />
      </g>
    </svg>
  );
}

/** Bola de feno que rola pelo chão. */
export function BolaDeFeno({ className }: { className?: string }) {
  return (
    <span className={cx(s.feno, className)} aria-hidden>
      <svg viewBox="0 0 60 60" focusable="false">
        <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <circle cx="30" cy="30" r="25" strokeDasharray="14 6 3 8" />
          <ellipse cx="30" cy="30" rx="25" ry="11" transform="rotate(30 30 30)" strokeDasharray="10 5" />
          <ellipse cx="30" cy="30" rx="25" ry="13" transform="rotate(-40 30 30)" strokeDasharray="6 4 12 4" />
          <ellipse cx="30" cy="30" rx="16" ry="22" transform="rotate(75 30 30)" strokeDasharray="9 5" />
          <path d="M12 22 q10 6 18 -2 q8 -7 18 2 M14 40 q12 -8 22 2 q6 5 12 -3 M22 12 q4 14 -4 26 M38 10 q-6 18 4 34" />
        </g>
      </svg>
    </span>
  );
}

/** Tambor de revólver: gira enquanto algo carrega. */
export function Tambor({ className }: { className?: string }) {
  return (
    <svg className={cx(s.tambor, className)} viewBox="0 0 40 40" aria-hidden focusable="false">
      <circle cx="20" cy="20" r="18" fill="currentColor" opacity="0.25" />
      <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="2.5" />
      {Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 3) * i;
        return <circle key={i} cx={(20 + 10 * Math.cos(a)).toFixed(2)} cy={(20 + 10 * Math.sin(a)).toFixed(2)} r="4" fill="currentColor" />;
      })}
      <circle cx="20" cy="20" r="2.5" fill="currentColor" />
    </svg>
  );
}

/** Poeira levantada: pontinhos que sobem e somem. Posições fixas, iguais no servidor e no navegador. */
export function Poeira({ quantos = 16 }: { quantos?: number }) {
  return (
    <div className={s.poeira} aria-hidden>
      {Array.from({ length: quantos }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 37 + 11) % 100}%`,
            bottom: `${(i * 13) % 22}%`,
            animationDelay: `${-((i * 1.7) % 9).toFixed(1)}s`,
            animationDuration: `${7 + ((i * 3) % 6)}s`,
            scale: `${0.6 + ((i * 7) % 10) / 10}`,
          }}
        />
      ))}
    </div>
  );
}

/** Fim da página: o deserto no horizonte e uma bola de feno que passa de vez em quando. */
export function Rodape() {
  return (
    <div className={s.rodape} aria-hidden>
      <Horizonte sol={false} />
      <BolaDeFeno />
    </div>
  );
}
