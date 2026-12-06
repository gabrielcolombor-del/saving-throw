import Link from 'next/link';
import { EdgeFill } from '@/components/EdgeFill';
import { kitDiscountPct } from '@/lib/kit-discount';
import { AddToCartButton } from '@/components/cart/AddToCartButton';

/* Grade de cards + paginação do catálogo de miniaturas (página geral e páginas de categoria). */

const brl = (v: unknown) => Number(v || 0).toFixed(2).replace('.', ',');

const PAGES_VISIBLE = 6;
const pageBtn = 'w-8 h-8 flex items-center justify-center rounded text-sm font-bold transition-colors';
const pageIdle = 'bg-zinc-200 text-zinc-700 hover:bg-zinc-300';

export function MiniaturasGrid({
  products,
  page,
  totalPages,
  basePath,
  search,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  products: any[];
  page: number;
  totalPages: number;
  basePath: string;
  search?: string;
}) {
  // Janela de 6 páginas que acompanha a atual (na 6, mostra 4–9); as reticências levam à página vizinha fora dela.
  const blockStart = Math.max(1, Math.min(page - 2, totalPages - PAGES_VISIBLE + 1));
  const blockEnd = Math.min(blockStart + PAGES_VISIBLE - 1, totalPages);
  const pageHref = (pageNum: number) => {
    const qs = new URLSearchParams();
    if (pageNum > 1) qs.set('page', String(pageNum));
    if (search) qs.set('search', search);
    return qs.toString() ? `${basePath}?${qs}` : basePath;
  };

  return (
    <>
      {products.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-zinc-500 text-sm">Nenhuma miniatura encontrada.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {products.map((p) => {
            let firstImg = p.image_url || '';
            if (firstImg.startsWith('[')) {
              try {
                firstImg = JSON.parse(firstImg)[0] || '';
              } catch {}
            }
            return (
              <div key={p.id} className="bg-white border border-zinc-200 rounded-lg overflow-hidden shadow-xs hover:shadow-lg transition-all group flex flex-col h-full hover:-translate-y-1">
              <Link href={`/produto/${p.id}`} className="flex flex-col flex-1 cursor-pointer">
                <div className="relative aspect-[4/5] overflow-hidden bg-zinc-100" style={{ aspectRatio: '4/5' }}>
                  {/* Foto inteira (sem cortar a miniatura); as sobras repetem a borda da própria foto. */}
                  <EdgeFill src={firstImg} />
                  <img loading="lazy" decoding="async" src={firstImg} alt={`Miniatura de RPG ${p.name}`} className="relative w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" />
                  <span className="absolute top-2 right-2 bg-black text-[#EBE3CB] text-[10px] font-bold uppercase px-2 py-1 rounded shadow-sm">{p.category}</span>
                  {p.type === 'pacote' && kitDiscountPct(p) > 0 && (
                    <span className="absolute bottom-2 left-2 bg-red-600 text-white text-xs md:text-sm font-black uppercase px-2.5 py-1 rounded shadow-md">
                      {kitDiscountPct(p)}% OFF
                    </span>
                  )}
                </div>
                <div className="p-4 flex flex-col flex-1 justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-zinc-900 mb-1 line-clamp-2 group-hover:text-amber-700 transition-colors" title={p.name}>{p.name}</h3>
                    <p className="text-xs text-zinc-500 line-clamp-2 mb-3" title={p.description}>{p.description}</p>
                  </div>
                  <div className="border-t border-zinc-100 pt-3 mt-auto">
                    {p.type === 'pacote' ? (
                      <>
                        <div className="flex justify-between items-baseline mb-1">
                          <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Valor Original</span>
                          <span className="text-xs font-bold text-zinc-400 line-through">R$ {brl(p.price_original)}</span>
                        </div>
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-[10px] uppercase font-bold text-amber-700 tracking-wider">Preço do Pacote</span>
                          <span className="text-base font-black text-amber-700">R$ {brl(p.price)}</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-between items-baseline mb-3">
                          <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Impressão 3D</span>
                          <span className="text-base font-black text-black">R$ {brl(p.price_unpainted || p.price)}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </Link>
              {/* Botões fora do link: um <button> dentro de <a> é HTML inválido. */}
              <div className="px-4 pb-4 flex flex-col gap-2">
                {p.id !== 'personalizada' && (
                  <AddToCartButton
                    compact
                    id={String(p.id)}
                    name={p.name}
                    option={p.type === 'pacote' ? 'PACOTE ESPECIAL' : 'Impressão 3D em Resina (sem pintura)'}
                    price={Number(p.type === 'pacote' ? p.price : p.price_unpainted || p.price) || 0}
                    image={firstImg}
                    className="w-full text-[10px] py-2.5 rounded-md shadow-xs"
                  />
                )}
                <Link href={`/produto/${p.id}`} className="block w-full text-center bg-black hover:bg-zinc-800 text-[#EBE3CB] text-[10px] font-bold uppercase py-2.5 rounded-md transition-colors shadow-xs">
                  Saiba Mais
                </Link>
              </div>
              </div>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <nav className="flex justify-center gap-2 mt-12" aria-label="Paginação">
          {blockStart > 1 && (
            <Link href={pageHref(blockStart - 1)} scroll={false} aria-label="Páginas anteriores" className={`${pageBtn} ${pageIdle}`}>
              …
            </Link>
          )}
          {Array.from({ length: blockEnd - blockStart + 1 }, (_, i) => blockStart + i).map((pageNum) => (
            <Link
              key={pageNum}
              href={pageHref(pageNum)}
              scroll={false}
              aria-current={pageNum === page ? 'page' : undefined}
              className={`${pageBtn} ${pageNum === page ? 'bg-amber-600 text-white' : pageIdle}`}
            >
              {pageNum}
            </Link>
          ))}
          {blockEnd < totalPages && (
            <Link href={pageHref(blockEnd + 1)} scroll={false} aria-label="Próximas páginas" className={`${pageBtn} ${pageIdle}`}>
              …
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
