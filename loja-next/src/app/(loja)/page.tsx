import { preload } from 'react-dom';
import { FaqSection } from '@/components/SeoContent';
import { HOME_FAQ } from '@/lib/seo-content';
import Link from 'next/link';
import { HeroSlides } from '@/components/home/HeroSlides';
import { CustomOrderPicker } from '@/components/home/CustomOrderPicker';
import { KitsSection } from '@/components/home/KitsSection';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, pageMetadata } from '@/lib/site';

export const metadata = {
  ...pageMetadata({ title: SITE_TAGLINE, description: SITE_DESCRIPTION, path: '/' }),
  // Na home o nome da marca vem primeiro (o template do layout colocaria no fim).
  title: { absolute: `${SITE_NAME} | ${SITE_TAGLINE}` },
};

export default function Home() {
  // Fundo do topo é o maior elemento da primeira tela (LCP): baixa antes do CSS pedir.
  preload('/assets/imagens/banner.webp', { as: 'image', fetchPriority: 'high' });
  return (
    <>
      <div className="hidden md:block bg-amber-600 text-black text-xs md:text-sm font-bold text-center py-2 px-4 uppercase tracking-wider">
        🛡️ Produção Artesanal Premium: Peças sob encomenda com envio em até 7 dias úteis.
      </div>
      <section 
        className="relative w-full max-w-[1920px] mx-auto min-h-[680px] py-12 md:py-0 md:h-[850px] bg-cover bg-center overflow-hidden border-b border-zinc-800 flex items-center justify-center" 
        style={{ backgroundImage: "url('/assets/imagens/banner.webp')" }}
      >
        <div className="absolute inset-0 bg-black/50"></div>
        <div className="container mx-auto px-4 relative z-10 flex flex-col items-center text-center max-w-4xl">
          <span className="text-[#EBE3CB] text-xs font-black tracking-widest uppercase mb-6 px-3 py-1 bg-zinc-900 rounded-full border border-zinc-800">
            Boutique Premium de RPG
          </span>
          <img src="/assets/imagens/logo quadrada2.webp" width={783} height={776} alt="Saving Throw — miniaturas e acessórios de RPG" className="w-32 md:w-40 h-auto mb-6 drop-shadow-2xl" />
          <h1 className="text-4xl md:text-6xl uppercase tracking-tight leading-none mb-6 text-white font-title">
            Leve a imersão da sua mesa para o próximo nível
          </h1>
          <p className="text-[#EBE3CB] text-base md:text-lg max-w-2xl mb-10 font-medium drop-shadow-md font-sans">
            Miniaturas impressas em resina 3D de alta definição e artefatos de corte a laser esculpidos em alto relevo. Tudo pronto para ir direto para o seu mapa de combate.
          </p>
          <div className="flex flex-wrap justify-center gap-4 font-sans">
            <a href="#loja" className="bg-[#EBE3CB] text-black font-bold uppercase text-sm tracking-wider px-8 py-4 rounded hover:bg-white transition-all shadow-lg hover:scale-105">
              Explorar Catálogo
            </a>
            <Link href="/sistema" className="bg-zinc-900 text-white border border-zinc-700 font-bold uppercase text-sm tracking-wider px-8 py-4 rounded hover:bg-zinc-800 transition-all hover:scale-105">
              Conheça o Sistema
            </Link>
          </div>
        </div>
      </section>

      <KitsSection />

      <section id="personalizada" className="bg-parchment text-black py-24 border-b border-black/10">
        <div className="container mx-auto px-4 flex flex-col lg:flex-row items-center gap-16 max-w-6xl">
          <div className="w-full lg:w-1/2 flex justify-center">
            <div className="relative group">
              <div className="absolute -inset-2 bg-amber-600 rounded-lg blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
              
              <HeroSlides />
              
              <div className="absolute -bottom-6 -right-6 bg-black text-[#EBE3CB] p-4 rounded shadow-xl border border-zinc-800 rotate-3 transform group-hover:-rotate-3 transition-all duration-500 z-10">
                <span className="block font-title text-xl">Caixa MDF Personalizada</span>
                <span className="text-xs uppercase tracking-widest font-bold font-sans">Escala 50mm</span>
              </div>
            </div>
          </div>
          <div className="w-full lg:w-1/2 text-center lg:text-left font-sans">
            <span className="text-amber-700 text-xs font-black tracking-widest uppercase mb-4 block">Serviço Exclusivo</span>
            <h2 className="text-4xl md:text-5xl font-title uppercase tracking-tight mb-6 text-parchment-dark">Dê vida ao seu personagem</h2>
            <p className="text-zinc-700 text-lg mb-6">
              Você não precisa mais jogar com um modelo genérico. Envie uma imagem de referência do seu personagem e nós cuidamos do resto: buscamos ou adaptamos o modelo ideal, imprimimos em Resina Premium e aplicamos uma pintura artística profissional.
            </p>
            <p className="text-zinc-700 text-lg mb-8">
              A versão com pintura já vem com uma <strong>Caixa de MDF de Luxo</strong> personalizada para a sua miniatura, cortada e gravada a laser com o nome, classe e os símbolos do seu herói. É o baú do tesouro definitivo para guardar o seu avatar.
            </p>

            <CustomOrderPicker />
          </div>
        </div>
      </section>

      <section id="loja" className="bg-white text-black py-20 font-sans">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight font-title">Nossos Artefatos</h2>
            <div className="w-16 h-1 bg-black mx-auto mt-3"></div>
            <p className="text-zinc-600 mt-4 text-sm font-medium">Selecione as opções do seu combo diretamente no card e finalize o fechamento personalizado da encomenda conosco pelo WhatsApp.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-zinc-50 border border-zinc-200 rounded-xl overflow-hidden flex flex-col justify-between p-6 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div>
                <div className="w-full h-56 bg-zinc-300 rounded-lg flex items-center justify-center text-zinc-500 mb-6 font-bold uppercase text-xs tracking-wider border border-zinc-400 overflow-hidden relative group">
                  <img loading="lazy" decoding="async" src="/assets/imagens/one shots.webp" alt="Kit de aventura One Shot com miniaturas de RPG" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                    <span className="text-white text-xs font-bold tracking-widest uppercase border border-white px-3 py-1 rounded">Ver Detalhes</span>
                  </div>
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-600 mb-1 block">One Shots & Campanhas</span>
                <h3 className="text-2xl font-black uppercase tracking-tight mb-2 font-title">Kits de Aventura</h3>
                <p className="text-zinc-600 text-sm mb-6 leading-relaxed">
                  Módulos de campanha prontos para rolar dados. Cada kit inclui a história impressa com mapas e encontros detalhados, além das miniaturas em resina dos monstros, vilões e heróis.
                </p>
              </div>
              <div className="border-t border-zinc-200 pt-4 mt-4">
                <Link href="/oneshots" className="w-full bg-black hover:bg-zinc-800 text-white font-bold uppercase text-sm py-3 px-4 rounded transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg">
                  <i className="fa-solid fa-eye text-base"></i> Ver Detalhes dos Kits
                </Link>
              </div>
            </div>

            <div className="bg-zinc-50 border border-zinc-200 rounded-xl overflow-hidden flex flex-col justify-between p-6 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div>
                <div className="w-full h-56 bg-zinc-300 rounded-lg flex items-center justify-center text-zinc-500 mb-6 font-bold uppercase text-xs tracking-wider border border-zinc-400 overflow-hidden group">
                  <img loading="lazy" decoding="async" src="/assets/imagens/minis.webp" alt="Miniaturas de RPG impressas em resina 3D" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-600 mb-1 block">Bestiário & Heróis Avulsos</span>
                <h3 className="text-2xl font-black uppercase tracking-tight mb-2 font-title">Miniaturas de Resina</h3>
                <p className="text-zinc-600 text-sm mb-6 leading-relaxed">
                  Modelos impressos em resina de altíssima definição. Peças entregues sem suportes, lavadas e totalmente curadas, prontas para você pintar.
                </p>
              </div>
              <div className="border-t border-zinc-200 pt-4 mt-4">
                <Link href="/miniaturas" className="w-full bg-black hover:bg-zinc-800 text-white font-bold uppercase text-sm py-3 px-4 rounded transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg">
                  <i className="fa-solid fa-eye text-base"></i> Ver Detalhes
                </Link>
              </div>
            </div>
            
            <div className="bg-zinc-50 border border-zinc-200 rounded-xl overflow-hidden flex flex-col justify-between p-6 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div>
                <div className="w-full h-56 bg-zinc-300 rounded-lg flex items-center justify-center text-zinc-500 mb-6 font-bold uppercase text-xs tracking-wider border border-zinc-400 overflow-hidden group">
                  <img loading="lazy" decoding="async" src="/assets/imagens/escudo_mestre.webp" alt="Escudo do mestre em MDF com corte a laser" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-600 mb-1 block">Arsenal de RPG</span>
                <h3 className="text-2xl font-black uppercase tracking-tight mb-2 font-title">Artefatos & Suportes</h3>
                <p className="text-zinc-600 text-sm mb-6 leading-relaxed">
                  Escudo do mestre personalizado em MDF com corte a laser de alta precisão para enriquecer suas sessões.
                </p>
              </div>
              <div className="border-t border-zinc-200 pt-4 mt-4">
                <Link href="/arsenal" className="w-full bg-black hover:bg-zinc-800 text-white font-bold uppercase text-sm py-3 px-4 rounded transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg">
                  <i className="fa-solid fa-eye text-base"></i> Ver Catálogo Completo
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>
      <FaqSection items={HOME_FAQ} />
    </>
  );
}
