import { unstable_cache } from 'next/cache';
import { pool, ensureProductsTable } from '@/lib/db';
import { thumbUrl } from '@/lib/storage';

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Product = Record<string, any>;

export type ProductListParams = {
  type?: string | null;
  category?: string | null;
  search?: string | null;
  /** Busca só no nome (o painel); por padrão a busca também olha a descrição. */
  searchNameOnly?: boolean;
  page?: number;
  limit?: number;
};

export type ProductList = {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

/** Tag usada para invalidar o cache do catálogo quando o admin altera produtos. */
export const PRODUCTS_TAG = 'products';

export type CatalogEntry = { id: string; name: string; type: string; price: number | null; description: string };

/**
 * Todas as peças vendáveis (banco + produtos fixos), só com o necessário para escolher um item
 * num pedido: é a lista que o registro de vendas aceita como nome de item.
 */
export async function listCatalogEntries(): Promise<CatalogEntry[]> {
  const fixed = Object.values(SPECIAL_PRODUCTS).map((p) => ({
    id: String(p.id),
    name: String(p.name),
    type: String(p.type),
    price: Number(p.price_unpainted ?? p.price) || null,
    description: String(p.description || ''),
  }));
  if (!pool) return fixed;
  const { rows } = await pool.query(
    `SELECT id, name, type, COALESCE(price_unpainted, price) AS price, COALESCE(description, '') AS description
     FROM st_products ORDER BY name`,
  );
  const fromDb = rows.map((r: Product) => ({ ...r, price: r.price == null ? null : Number(r.price) })) as CatalogEntry[];
  const names = new Set(fromDb.map((r) => r.name));
  return [...fromDb, ...fixed.filter((f) => !names.has(f.name))];
}

/** Produtos fixos que não vivem no banco (mesmos do api/products.js legado). */
export const SPECIAL_PRODUCTS: Record<string, Product> = {
  personalizada: {
    id: 'personalizada',
    type: 'miniatura',
    category: 'Serviço Exclusivo',
    name: 'Miniatura Personalizada',
    price: null,
    price_unpainted: 49.9,
    price_painted: 89.9,
    description:
      'Não jogue com modelos genéricos. Envie a referência do seu personagem e nós cuidamos do resto: escolha do modelo ideal, impressão em Resina Premium de altíssima definição e, se quiser, pintura artística profissional. A versão com pintura já vem com uma Caixa de MDF de Luxo personalizada para a sua miniatura, gravada a laser com o nome, classe e símbolos do seu herói.',
    image_url: '/assets/imagens/capapersonagem1.webp',
    images: ['/assets/imagens/capapersonagem1.webp', '/assets/imagens/capapersonagem2.webp'],
  },
  'preco-herdeiro': {
    id: 'preco-herdeiro',
    type: 'oneshot',
    category: 'One Shots & Aventuras',
    name: 'Kit de Aventura: O Preço do Herdeiro',
    price: null,
    price_unpainted: 169.9,
    price_painted: 349.9,
    description:
      'Uma trama sombria de traição e espionagem. Este kit inclui o folheto físico impresso da aventura contendo os mapas e a história completa, além das miniaturas em resina dos monstros/NPCs da campanha e dos heróis para o seu tabuleiro.',
    image_url: '/assets/imagens/preco_herdeiro.webp',
    images: ['/assets/imagens/preco_herdeiro.webp'],
  },
};

/**
 * Corrige caminhos locais gravados pelo admin antigo: "./assets/..." é relativo e quebra dentro de
 * /produto/..., e os PNG/JPG de /assets/imagens chegam a 16 MB — a versão WebP é gerada por
 * scripts/optimize-images.mjs.
 */
function normalizeImageUrl(url: string): string {
  let u = url.replace(/^\.?\/?assets\//, '/assets/');
  if (u.startsWith('/assets/imagens/')) u = u.replace(/\.(png|jpe?g)$/i, '.webp');
  return u;
}

export function parseImageList(imageUrl: unknown): string[] {
  if (!imageUrl || typeof imageUrl !== 'string') return [];
  let list: unknown[] = [imageUrl];
  if (imageUrl.startsWith('[')) {
    try {
      const parsed = JSON.parse(imageUrl);
      list = Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return list.filter((u): u is string => typeof u === 'string' && u.length > 0).map((u) => (u.startsWith('data:') ? u : normalizeImageUrl(u)));
}

/** Lê um produto do banco (ou dos produtos fixos). Imagens base64 viram URLs de /api/product-image. */
export async function getProductByIdUncached(id: string): Promise<Product | null> {
  if (!pool) return SPECIAL_PRODUCTS[id] ?? null;
  await ensureProductsTable();

  const { rows } = await pool.query('SELECT * FROM st_products WHERE id = $1', [id]);
  if (rows.length === 0) return SPECIAL_PRODUCTS[id] ?? null;

  const product: Product = rows[0];

  if (product.type === 'bundle' && product.bundle_items) {
    try {
      const itemIds =
        typeof product.bundle_items === 'string' ? JSON.parse(product.bundle_items) : product.bundle_items;
      if (Array.isArray(itemIds) && itemIds.length > 0) {
        const { rows: bundledItems } = await pool.query(
          'SELECT id, name, price, price_unpainted, price_painted, image_url, category, description FROM st_products WHERE id = ANY($1)',
          [itemIds],
        );
        product.bundled_products = bundledItems;

        // Mescla a primeira imagem de cada item filho na galeria do pacote
        let allImages = parseImageList(product.image_url);
        for (const item of bundledItems) {
          const sub = parseImageList(item.image_url);
          if (sub.length > 0) allImages.push(sub[0]);
        }
        allImages = Array.from(new Set(allImages));
        if (allImages.length > 0) {
          product.image_url = JSON.stringify(allImages);
          product.images = allImages;
        }
      }
    } catch (e) {
      console.error('Error fetching bundle items', e);
    }
  }

  // Kits (pacote): itens com o preço avulso atual de cada miniatura, para a página mostrar a economia.
  if (product.type === 'pacote' && product.bundle_items) {
    try {
      const items = typeof product.bundle_items === 'string' ? JSON.parse(product.bundle_items) : product.bundle_items;
      const ids: string[] = Array.isArray(items)
        ? items.map((i: { id?: string }) => i?.id).filter((id): id is string => typeof id === 'string' && id !== '')
        : [];
      if (ids.length > 0) {
        const { rows: found } = await pool.query(
          `SELECT id, name, COALESCE(price_unpainted, price) AS price, image_url FROM st_products WHERE id = ANY($1)`,
          [ids],
        );
        const byId = new Map(found.map((r: Product) => [r.id, r]));
        product.bundle_details = ids.map((id: string) => {
          const r = byId.get(id);
          const first = r ? parseImageList(r.image_url)[0] : undefined;
          return {
            id,
            name: r?.name ?? items.find((i: { id?: string }) => i?.id === id)?.name ?? id,
            price: r ? Number(r.price) || 0 : null,
            image: first && !first.includes('data:image') ? thumbUrl(first) : null,
          };
        });
      }
    } catch (e) {
      console.error('Error fetching kit items', e);
    }
  }

  if (product.image_url) {
    const images = parseImageList(product.image_url).map((img, i) =>
      img && img.includes('data:image') ? `/api/product-image?id=${encodeURIComponent(product.id)}&index=${i}` : img,
    );
    product.images = images;
    product.image_url = JSON.stringify(images);
  }

  // Remove campos pesados que não precisam ir para o cliente
  if (Array.isArray(product.bundled_products)) {
    product.bundled_products = product.bundled_products.map((b: Product) => ({
      ...b,
      image_url:
        typeof b.image_url === 'string' && b.image_url.includes('data:image')
          ? `/api/product-image?id=${encodeURIComponent(b.id)}&thumb=1`
          : b.image_url,
    }));
  }

  return product;
}

const FOLD_FROM = 'áàâãäåéèêëíìîïóòôõöúùûüçñ-';
const FOLD_TO = 'aaaaaaeeeeiiiiooooouuuucn ';

/** Texto da busca sem acentos, cedilha e hífen, em minúsculas. */
export function foldSearch(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Mesma normalização do foldSearch, do lado do banco (sem depender da extensão unaccent). */
const foldSql = (column: string) => `translate(lower(COALESCE(${column}, '')), '${FOLD_FROM}', '${FOLD_TO}')`;

export async function listProductsUncached(params: ProductListParams): Promise<ProductList> {
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(params.limit) || 8));
  const { type, category, search } = params;

  if (!pool) return { products: [], total: 0, page, limit, totalPages: 0 };
  await ensureProductsTable();

  const whereClauses: string[] = [];
  const values: unknown[] = [];

  if (type && type !== 'all') {
    if (type === 'arsenal') {
      whereClauses.push(
        `(type = 'arsenal' OR type = 'escudo' OR category ILIKE '%escudo%' OR category ILIKE '%arsenal%')`,
      );
    } else if (type === 'miniatura') {
      whereClauses.push(`(type = 'miniatura' OR type = 'mini' OR type = 'pacote' OR category ILIKE '%pacote%')`);
    } else {
      values.push(type);
      whereClauses.push(`type = $${values.length}`);
    }
  }

  if (category) {
    values.push(category);
    whereClauses.push(`category = $${values.length}`);
  }

  if (search) {
    // Busca sem diferenciar acentos, cedilha e hífen: "anao" acha "Anão", "homem rato" acha "Homem-Rato".
    values.push(`%${foldSearch(search)}%`);
    const p = `$${values.length}`;
    whereClauses.push(
      params.searchNameOnly
        ? `${foldSql('name')} LIKE ${p}`
        : `(${foldSql('name')} LIKE ${p} OR ${foldSql('description')} LIKE ${p})`,
    );
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const countRes = await pool.query(`SELECT COUNT(*) FROM st_products ${whereSql}`, values);
  const total = parseInt(countRes.rows[0].count, 10);

  const offset = (page - 1) * limit;
  values.push(limit);
  const limitIdx = values.length;
  values.push(offset);
  const offsetIdx = values.length;

  // Nunca devolve base64 na listagem: troca por URL de miniatura otimizada.
  const { rows } = await pool.query(
    `
      SELECT id, name, type, category, price, price_unpainted, price_painted, price_painted_box,
             price_original, price_marketplace, bundle_items, description,
             CASE
               WHEN image_url LIKE '%data:image%' THEN '/api/product-image?id=' || id || '&thumb=1'
               ELSE COALESCE(image_url, '/assets/imagens/minis.webp')
             END AS image_url,
             created_at
      FROM st_products
      ${whereSql}
      ORDER BY created_at DESC
      LIMIT $${limitIdx} OFFSET $${offsetIdx}
    `,
    values,
  );

  // Cards só precisam da primeira foto, na versão miniatura quando ela está no Storage.
  for (const row of rows) {
    const first = parseImageList(row.image_url)[0];
    if (first) row.image_url = thumbUrl(first);
  }

  return { products: rows, total, page, limit, totalPages: Math.ceil(total / limit) };
}

/**
 * Se um produto fixo (SPECIAL_PRODUCTS) também foi cadastrado no banco com o mesmo nome,
 * devolve o id do banco — é a URL canônica (evita duas páginas iguais no Google).
 */
async function findDuplicateProductIdUncached(id: string, name: string): Promise<string | null> {
  if (!pool || !SPECIAL_PRODUCTS[id]) return null;
  await ensureProductsTable();
  const { rows } = await pool.query('SELECT id FROM st_products WHERE lower(name) = lower($1) AND id <> $2 LIMIT 1', [name, id]);
  return rows[0]?.id ?? null;
}

const findDuplicateCached = unstable_cache(findDuplicateProductIdUncached, ['st-product-duplicate'], {
  revalidate: 300,
  tags: [PRODUCTS_TAG],
});

export async function findDuplicateProductId(product: Product): Promise<string | null> {
  try {
    return await findDuplicateCached(String(product.id), String(product.name || ''));
  } catch {
    return null;
  }
}

/** Todos os produtos do banco com a lista completa de imagens (feed do Google Shopping). */
export async function listAllProductsWithImages(): Promise<Product[]> {
  if (!pool) return [];
  await ensureProductsTable();
  const { rows } = await pool.query(
    `SELECT id, name, type, category, price, price_unpainted, price_painted, description, image_url, created_at
       FROM st_products ORDER BY created_at DESC`,
  );
  return rows.map((r: Product) => ({ ...r, images: parseImageList(r.image_url).filter((u) => !u.startsWith('data:')) }));
}

/** Versões com cache (5 min) para as páginas renderizadas no servidor. */
export const getProductById = unstable_cache(getProductByIdUncached, ['st-product-by-id'], {
  revalidate: 300,
  tags: [PRODUCTS_TAG],
});

export const listProducts = unstable_cache(listProductsUncached, ['st-product-list'], {
  revalidate: 300,
  tags: [PRODUCTS_TAG],
});
