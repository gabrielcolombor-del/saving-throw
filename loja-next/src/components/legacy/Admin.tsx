// @ts-nocheck
"use client";

import React, { useEffect } from 'react';
import { computeOrder, sanitizeOrder, estimateResinG, porteFromAltura, PORTES, DEFAULT_COSTS } from '@/lib/order-profit';

export function Admin() {
  useEffect(() => {
    try {
      
        var token = localStorage.getItem('adminToken');
        var currentTab = 'miniatura';
        var costChartInstance = null;
        var cachedFinanceData = [];
        var currentEditImages = [];
        var cachedProductsList = [];
        var productsPage = 1;
        var productsPerPage = 12;
        var productsSearchTimer = null;
        var financeCurrentPage = 1;
        var financeItemsPerPage = 15;

        if (token) {
            showDashboard();
            loadDashboardData();
        }

        // Login
        document.getElementById('login-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            var u = document.getElementById('username').value;
            var p = document.getElementById('password').value;
            try {
                var res = await fetch('/api/admin/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: u, password: p })
                });
                if (res.ok) {
                    var data = await res.json();
                    token = data.token;
                    localStorage.setItem('adminToken', token);
                    document.getElementById('login-error').classList.add('hidden');
                    showDashboard();
                    loadDashboardData();
                } else {
                    document.getElementById('login-error').classList.remove('hidden');
                }
            } catch (err) {
                document.getElementById('login-error').classList.remove('hidden');
            }
        });

        function logout() {
            token = null;
            localStorage.removeItem('adminToken');
            fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
            document.getElementById('dashboard-screen').classList.add('hidden');
            document.getElementById('login-screen').classList.remove('hidden');
            document.getElementById('login-screen').classList.add('flex');
        }

        function showDashboard() {
            document.getElementById('login-screen').classList.add('hidden');
            document.getElementById('login-screen').classList.remove('flex');
            document.getElementById('dashboard-screen').classList.remove('hidden');
        }

        function switchMainTab(tab) {
            ['dash', 'prods', 'fin', 'cli', 'ped', 'mkt'].forEach(t => {
                var sec = document.getElementById(`sec-${t}`);
                if (sec) sec.classList.add('hidden');
                var btn = document.getElementById(`mtab-${t}`);
                if (btn) {
                    btn.className = "flex-1 md:flex-none px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 text-zinc-700 hover:bg-white/60 cursor-pointer";
                    var iconBox = btn.querySelector('div');
                    if (iconBox) iconBox.className = "w-6 h-6 rounded-md bg-black/5 flex items-center justify-center";
                }
            });

            document.getElementById(`sec-${tab}`).classList.remove('hidden');
            var activeBtn = document.getElementById(`mtab-${tab}`);
            activeBtn.className = "flex-1 md:flex-none px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 bg-black text-[#EBE3CB] shadow-md cursor-pointer";
            var activeIconBox = activeBtn.querySelector('div');
            if (activeIconBox) activeIconBox.className = "w-6 h-6 rounded-md bg-white/10 flex items-center justify-center";

            if (tab === 'dash') loadDashboardData();
            if (tab === 'prods') loadProducts();
            if (tab === 'fin') loadFinance();
            if (tab === 'cli') loadCustomers();
            if (tab === 'mkt') loadMarketplaceData();
            if (tab === 'ped') loadOrders();
        }

        async function loadMarketplaceData(page = 1) {
            var pagerProds = document.getElementById('mkt-products-pager');
            var tbodyProds = document.getElementById('tbody-mkt-products');
            var tbodySales = document.getElementById('tbody-mkt-sales');
            
            if (tbodyProds) tbodyProds.innerHTML = '<tr><td colspan="3" class="p-6 text-center text-zinc-400"><i class="fa-solid fa-spinner fa-spin mr-2"></i>Carregando dados...</td></tr>';
            if (tbodySales) tbodySales.innerHTML = '<tr><td colspan="4" class="p-6 text-center text-zinc-400"><i class="fa-solid fa-spinner fa-spin mr-2"></i>Carregando dados...</td></tr>';

            try {
                var res = await fetch(`/api/admin/marketplace?page=${page}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.status === 401) { logout(); return; }
                var data = await res.json();
                
                if (data.products && data.products.length > 0) {
                    tbodyProds.innerHTML = data.products.map(p => `
                        <tr class="hover:bg-zinc-50 border-b border-zinc-100 last:border-0">
                            <td class="p-3 font-semibold text-zinc-900 flex items-center gap-2">
                                <span class="px-2 py-0.5 rounded-full text-[9px] uppercase font-bold ${p.platform === 'shopee' ? 'bg-orange-100 text-orange-600' : 'bg-yellow-100 text-yellow-800'}">
                                    ${p.platform === 'shopee' ? '<i class="fa-solid fa-bag-shopping"></i> SHOPEE' : '<i class="fa-solid fa-handshake"></i> ML'}
                                </span>
                                ${p.name}
                            </td>
                            <td class="p-3"><span class="px-2 py-1 bg-blue-100 text-blue-800 text-[10px] uppercase font-bold rounded-md">${p.status}</span></td>
                            <td class="p-3 text-zinc-500 font-mono text-[11px]">
                                <a href="${p.platform === 'shopee' ? '#' : `https://produto.mercadolivre.com.br/${p.external_id}`}" target="_blank" class="hover:text-amber-600 hover:underline">
                                    ${p.external_id} <i class="fa-solid fa-external-link-alt ml-1"></i>
                                </a>
                            </td>
                        </tr>
                    `).join('');
                } else {
                    tbodyProds.innerHTML = '<tr><td colspan="3" class="p-6 text-center text-zinc-400">Nenhum produto sincronizado.</td></tr>';
                }

                if (pagerProds) {
                    pagerProds.innerHTML = data.totalPages > 1
                        ? `<span class="text-[11px] text-zinc-500">${data.totalProducts} anúncios</span>
                           <div class="flex flex-wrap gap-1">${Array.from({ length: data.totalPages }, (_, i) => i + 1).map(n => `
                               <button onclick="loadMarketplaceData(${n})" ${n === data.page ? 'aria-current="page"' : ''} class="w-7 h-7 rounded text-[11px] font-bold transition-colors cursor-pointer ${n === data.page ? 'bg-amber-600 text-white' : 'bg-zinc-200 text-zinc-700 hover:bg-zinc-300'}">${n}</button>
                           `).join('')}</div>`
                        : '';
                }

                if (data.sales && data.sales.length > 0) {
                    tbodySales.innerHTML = data.sales.map(s => `
                        <tr class="hover:bg-zinc-50 border-b border-zinc-100 last:border-0">
                            <td class="p-3 text-zinc-500 text-[11px]">${new Date(s.created_at).toLocaleDateString('pt-BR')}</td>
                            <td class="p-3 font-semibold text-zinc-900 flex items-center gap-2">
                                <span class="px-2 py-0.5 rounded-full text-[9px] uppercase font-bold ${s.platform === 'shopee' ? 'bg-orange-100 text-orange-600' : 'bg-yellow-100 text-yellow-800'}">
                                    ${s.platform === 'shopee' ? '<i class="fa-solid fa-bag-shopping"></i> SHOPEE' : '<i class="fa-solid fa-handshake"></i> ML'}
                                </span>
                                ${s.external_order_id}
                            </td>
                            <td class="p-3 font-bold text-amber-700">R$ ${Number(s.total_price).toFixed(2).replace('.', ',')}</td>
                            <td class="p-3"><span class="px-2 py-1 bg-emerald-100 text-emerald-800 text-[10px] uppercase font-bold rounded-md">${s.status}</span></td>
                        </tr>
                    `).join('');
                } else {
                    tbodySales.innerHTML = '<tr><td colspan="4" class="p-6 text-center text-zinc-400">Nenhuma venda registrada nos marketplaces.</td></tr>';
                }
            } catch(e) {
                console.error(e);
                if (tbodyProds) tbodyProds.innerHTML = '<tr><td colspan="3" class="p-6 text-center text-red-500">Erro ao carregar dados</td></tr>';
                if (tbodySales) tbodySales.innerHTML = '<tr><td colspan="4" class="p-6 text-center text-red-500">Erro ao carregar dados</td></tr>';
            }
        }

        // CARREGAR PAINEL GERAL (KPIs + Gráficos)
        async function loadDashboardData() {
            try {
                var res = await fetch('/api/admin/finance', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.status === 401) { logout(); return; }
                var data = await res.json();

                if (data.kpis) {
                    document.getElementById('kpi-revenue').innerText = `R$ ${data.kpis.revenueTotal.toFixed(2).replace('.', ',')}`;
                    document.getElementById('kpi-expenses').innerText = `R$ ${data.kpis.expensesTotal.toFixed(2).replace('.', ',')}`;
                    document.getElementById('kpi-profit').innerText = `R$ ${data.kpis.netProfit.toFixed(2).replace('.', ',')}`;
                    var ordersProfitEl = document.getElementById('kpi-orders-profit');
                    if (ordersProfitEl) ordersProfitEl.innerText = `R$ ${(data.kpis.ordersProfit || 0).toFixed(2).replace('.', ',')}`;
                    var ordersCountEl = document.getElementById('kpi-orders-count');
                    if (ordersCountEl) ordersCountEl.innerText = `${data.kpis.ordersWithProfit || 0} ${data.kpis.ordersWithProfit === 1 ? 'pedido' : 'pedidos'} com custos`;

                    var margin = data.kpis.revenueTotal > 0 ? ((data.kpis.netProfit / data.kpis.revenueTotal) * 100).toFixed(1) : 0;
                    document.getElementById('summary-margin').innerText = `${margin}%`;
                }

                if (data.charts && data.charts.costCategories) {
                    renderChart(data.charts.costCategories);
                }
            } catch (e) {
                console.error(e);
            }
        }

        function renderChart(costs, attempt = 0) {
            // Chart.js é carregado pela página (next/script); no site antigo ele nunca era carregado.
            if (typeof window.Chart === 'undefined') {
                if (attempt < 20) setTimeout(() => renderChart(costs, attempt + 1), 250);
                return;
            }
            var canvas = document.getElementById('chart-costs');
            if (!canvas) return;
            var ctx = canvas.getContext('2d');
            if (costChartInstance) costChartInstance.destroy();

            var labels = Object.keys(costs);
            var values = Object.values(costs);

            costChartInstance = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        data: values,
                        backgroundColor: ['#000000', '#d97706', '#71717a', '#b45309', '#4a4435']
                    }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
        }

        // REGISTRAR CUSTO NA ABA LIVRO DE CONTABILIDADE
        document.getElementById('form-gasto-tab').addEventListener('submit', async (e) => {
            e.preventDefault();
            var descricao = document.getElementById('gasto-desc-tab').value;
            var valor = document.getElementById('gasto-valor-tab').value;
            var categoria = document.getElementById('gasto-cat-tab').value;

            try {
                var res = await fetch('/api/admin/finance', {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}` 
                    },
                    body: JSON.stringify({ action: 'gasto', descricao, valor, categoria })
                });
                if (res.ok) {
                    alert('Custo lançado com sucesso no Livro de Contabilidade!');
                    document.getElementById('form-gasto-tab').reset();
                    loadFinance();
                    loadDashboardData();
                }
            } catch (err) { alert('Erro ao registrar gasto'); }
        });

        // PEDIDO / VENDA COM CÁLCULO DE LUCRO
        // Fluxo em 3 passos: cliente, itens (resina, filamento ou outro) e frete/custos.
        // O rodapé do modal mostra o lucro o tempo todo e tem o botão de salvar.
        var saleItems = [];
        var saleEditing = -1; // item aberto para edição (-1: nenhum)
        var salePicking = false; // mostrando os 3 botões de tipo para um item novo
        var salePecasEdited = false;
        var saleCatalog = [];
        var SALE_COSTS_KEY = 'st-sale-costs';
        var SALE_SAVED_COSTS = ['resinaKg', 'filamentoKg', 'embalagem', 'energiaPorImpressao', 'trabalhoPorPeca'];
        var SALE_ALL_COSTS = SALE_SAVED_COSTS.concat(['frete', 'impressoes', 'pecasNasImpressoes']);
        var SALE_TIPOS = {
            resina: { label: 'Resina', icon: 'fa-droplet', chip: 'bg-violet-100 text-violet-800', stripe: 'border-l-violet-500', hint: 'Miniaturas na Photon' },
            filamento: { label: 'Filamento', icon: 'fa-circle-nodes', chip: 'bg-sky-100 text-sky-800', stripe: 'border-l-sky-500', hint: 'Peças na Bambu / K1' },
            outro: { label: 'Outro', icon: 'fa-box-open', chip: 'bg-zinc-200 text-zinc-700', stripe: 'border-l-zinc-400', hint: 'Escudo, MDF, encomenda' },
        };

        var brlFmt = (v) => `R$ ${Number(v || 0).toFixed(2).replace('.', ',')}`;
        var escAttr = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
        var numFmt = (v) => String(Math.round(Number(v || 0) * 100) / 100).replace('.', ',');

        // Produtos do site sugeridos no nome do item (o item pode ter qualquer nome).
        async function loadSaleCatalog() {
            try {
                var res = await fetch('/api/admin/products?catalog=1', { headers: { 'Authorization': `Bearer ${token}` }, cache: 'no-store' });
                if (res.status === 401) { logout(); return; }
                var data = await res.json();
                saleCatalog = data.catalog || [];
            } catch (e) { console.error('Catálogo para vendas:', e); }
            var list = document.getElementById('sale-catalog');
            if (list) list.innerHTML = saleCatalog.map(c => `<option value="${escAttr(c.name)}"></option>`).join('');
            if (saleEditing >= 0) checkSaleItemName(saleEditing);
        }

        function findCatalogEntry(name) {
            var n = String(name || '').trim();
            return saleCatalog.find(c => c.name === n) || null;
        }

        // Etiqueta "do site" / "por fora" ao lado do nome. Só informa, não bloqueia.
        function checkSaleItemName(i) {
            var el = document.getElementById('sale-item-nome-' + i);
            var tag = document.getElementById('sale-item-tag-' + i);
            if (!el || !tag) return;
            var nome = el.value.trim();
            var site = !!findCatalogEntry(nome);
            tag.textContent = !nome ? '' : site ? 'do site' : 'por fora';
            tag.className = !nome ? '' : 'ml-1 px-1.5 py-px rounded text-[9px] font-bold normal-case ' + (site ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800');
        }

        function loadSaleCostDefaults() {
            try {
                // Junta o que ficou salvo nas versões antigas com o atual.
                var get = (k) => JSON.parse(localStorage.getItem(k) || '{}');
                var resina = { ...get(SALE_COSTS_KEY), ...get(SALE_COSTS_KEY + '-resina') };
                var fil = get(SALE_COSTS_KEY + '-filamento');
                return { ...DEFAULT_COSTS, ...resina, ...(fil.filamentoKg ? { filamentoKg: fil.filamentoKg } : {}), ...get(SALE_COSTS_KEY + '-v3') };
            }
            catch (e) { return { ...DEFAULT_COSTS }; }
        }

        function newSaleItem(tipo, nome, preco, altura) {
            var h = Number(altura) || PORTES.medio.altura;
            var t = SALE_TIPOS[tipo] ? tipo : 'resina';
            return { material: t, nome: nome || '', personalizado: false, produtoNome: nome || '', porte: porteFromAltura(h), alturaMm: h,
                resinaG: t === 'resina' ? estimateResinG(h) : 0, resinaManual: t !== 'resina', quantidade: 1, precoUnit: Number(preco) || 0, extra: 0, custoUnit: 0 };
        }

        function setSaleCost(k, v) { var el = document.getElementById('sale-cost-' + k); if (el) el.value = v; }
        function readSaleCosts() {
            var o = {};
            SALE_ALL_COSTS.forEach(k => { o[k] = parseFloat(String(document.getElementById('sale-cost-' + k)?.value || '').replace(',', '.')) || 0; });
            return o;
        }

        // tipo: tipo do produto de onde a venda foi aberta (arsenal vira item "outro").
        function openSaleModal(productName, price, altura, tipo) {
            var itemTipo = tipo === 'arsenal' || tipo === 'escudo' ? 'outro' : tipo === 'filamento' ? 'filamento' : 'resina';
            saleItems = productName ? [newSaleItem(itemTipo, productName, price, altura)] : [];
            saleEditing = productName ? 0 : -1;
            salePicking = !productName;
            salePecasEdited = false;
            document.getElementById('modal-sale-client').value = '';
            document.getElementById('modal-sale-phone').value = '';
            setSaleCanal('Site');
            var c = loadSaleCostDefaults();
            SALE_SAVED_COSTS.forEach(k => setSaleCost(k, c[k]));
            setSaleCost('frete', 0); setSaleCost('impressoes', 1);
            toggleSaleCosts(false);
            toggleSaleDetails(false);
            setSaleError('client', ''); setSaleError('items', '');
            renderSaleItems();
            updateSaleSummary();
            document.getElementById('modal-sale').classList.remove('hidden');
            document.getElementById('sale-scroll').scrollTop = 0;
            loadSaleCatalog();
            setTimeout(() => document.getElementById('modal-sale-client')?.focus(), 50);
        }

        function closeSaleModal() {
            document.getElementById('modal-sale').classList.add('hidden');
        }

        // Canal em botões: o valor fica no input escondido modal-sale-canal.
        function setSaleCanal(canal) {
            document.getElementById('modal-sale-canal').value = canal;
            document.querySelectorAll('[data-sale-canal]').forEach(b => {
                var on = b.getAttribute('data-sale-canal') === canal;
                b.setAttribute('aria-pressed', String(on));
                b.className = 'px-3 py-2 rounded-full text-xs font-bold border cursor-pointer transition-colors ' +
                    (on ? 'bg-black text-[#EBE3CB] border-black' : 'bg-white text-zinc-600 border-zinc-300 hover:border-black');
            });
        }

        function setSaleError(k, msg) {
            var el = document.getElementById('sale-error-' + k);
            if (!el) return;
            el.textContent = msg;
            el.classList.toggle('hidden', !msg);
        }

        function toggleSaleCosts(open) {
            var panel = document.getElementById('sale-costs-panel');
            var show = typeof open === 'boolean' ? open : panel.classList.contains('hidden');
            panel.classList.toggle('hidden', !show);
            var btn = document.getElementById('sale-costs-toggle');
            if (btn) btn.innerHTML = show ? '<i class="fa-solid fa-chevron-up"></i> Fechar' : '<i class="fa-solid fa-pen"></i> Editar';
        }

        function toggleSaleDetails(open) {
            var box = document.getElementById('sale-details');
            var show = typeof open === 'boolean' ? open : box.classList.contains('max-lg:hidden');
            box.classList.toggle('max-lg:hidden', !show);
            var ic = document.getElementById('sale-details-icon');
            if (ic) ic.className = 'fa-solid ' + (show ? 'fa-chevron-down' : 'fa-chevron-up') + ' text-[10px] text-zinc-400 mt-1 lg:hidden';
        }

        // Fecha o item aberto num cartão. Devolve false (e marca o campo) se faltar o nome.
        function saveSaleItem() {
            if (saleEditing < 0) return true;
            var it = saleItems[saleEditing];
            if (!it) { saleEditing = -1; return true; }
            if (!String(it.nome || '').trim()) {
                var el = document.getElementById('sale-item-nome-' + saleEditing);
                el?.classList.add('border-red-500');
                document.getElementById('sale-item-err-' + saleEditing)?.classList.remove('hidden');
                el?.focus();
                return false;
            }
            saleEditing = -1;
            renderSaleItems();
            updateSaleSummary();
            return true;
        }

        function editSaleItem(i) {
            if (i === saleEditing || !saveSaleItem()) return;
            salePicking = false;
            saleEditing = i;
            renderSaleItems();
            document.getElementById('sale-item-nome-' + i)?.focus();
        }

        // "+ Adicionar item": fecha o item aberto e mostra os 3 tipos.
        function startAddSaleItem() {
            if (!saveSaleItem()) return;
            salePicking = true;
            renderSaleItems();
            document.getElementById('sale-picker')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }

        function pickSaleItemTipo(tipo) {
            saleItems.push(newSaleItem(tipo));
            saleEditing = saleItems.length - 1;
            salePicking = false;
            setSaleError('items', '');
            renderSaleItems();
            updateSaleSummary();
            var el = document.getElementById('sale-item-nome-' + saleEditing);
            el?.focus();
            el?.closest('[data-sale-item]')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }

        function cancelSalePick() { salePicking = false; renderSaleItems(); }

        function removeSaleItem(i) {
            saleItems.splice(i, 1);
            if (saleEditing === i) saleEditing = -1;
            else if (saleEditing > i) saleEditing--;
            if (!saleItems.length) salePicking = true;
            renderSaleItems(); updateSaleSummary();
        }

        // Troca o tipo do item aberto. Pesos de resina e filamento não se comparam: zera ou volta à estimativa.
        function setSaleItemTipo(i, tipo) {
            var it = saleItems[i];
            if (!it || it.material === tipo || !SALE_TIPOS[tipo]) return;
            it.material = tipo;
            it.resinaManual = tipo !== 'resina';
            it.resinaG = tipo === 'resina' ? estimateResinG(it.alturaMm) : 0;
            renderSaleItems();
            updateSaleSummary();
            document.getElementById('sale-item-nome-' + i)?.focus();
        }

        function renderSaleItems() {
            var box = document.getElementById('sale-items');
            var lbl = 'block text-[11px] font-bold text-zinc-600 mb-1';
            var inp = 'w-full h-11 px-3 bg-white text-zinc-900 border border-zinc-300 rounded-lg text-base sm:text-sm font-semibold focus:border-black focus:ring-2 focus:ring-black/10 focus:outline-none';
            // Campo com "R$" na frente ou "g"/"mm" no fim, dentro da caixa.
            var field = (i, f, label, value, opts) => {
                var o = opts || {};
                var pre = o.pre ? `<span class="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400 pointer-events-none">${o.pre}</span>` : '';
                var suf = o.suf ? `<span class="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400 pointer-events-none">${o.suf}</span>` : '';
                return `<div class="${o.cls || ''}"><label for="sale-item-${f}-${i}" class="${lbl}"${o.title ? ` title="${escAttr(o.title)}"` : ''}>${label}</label>
                    <div class="relative">${pre}<input type="text" inputmode="${o.int ? 'numeric' : 'decimal'}" id="sale-item-${f}-${i}" value="${numFmt(value)}"
                        oninput="updateSaleItem(${i}, '${f === 'peso' ? 'resinaG' : f}', this.value)" onfocus="this.select()" class="${inp} ${o.pre ? 'pl-9' : ''} ${o.suf ? 'pr-9' : ''}"></div>
                    ${o.help ? `<p class="text-[10px] text-zinc-500 mt-1">${o.help}</p>` : ''}</div>`;
            };

            var html = saleItems.map((it, i) => {
                var t = SALE_TIPOS[it.material] || SALE_TIPOS.resina;
                if (i !== saleEditing) {
                    var det = it.material === 'outro'
                        ? `custo ${brlFmt(it.custoUnit)}/un.`
                        : (it.resinaG ? `${numFmt(it.resinaG)} g` : 'sem peso');
                    return `
                <button type="button" data-sale-item onclick="editSaleItem(${i})" class="w-full flex items-center gap-3 bg-white border border-zinc-200 border-l-4 ${t.stripe} rounded-xl px-3 py-3 text-left cursor-pointer hover:shadow-sm transition-shadow">
                    <span class="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center ${t.chip}"><i class="fa-solid ${t.icon}"></i></span>
                    <span class="flex-1 min-w-0">
                        <span class="block text-sm font-bold text-zinc-900 truncate">${escAttr(it.nome)}</span>
                        <span class="block text-[11px] text-zinc-500">${it.quantidade} × ${brlFmt(it.precoUnit)} · ${det}</span>
                    </span>
                    <span class="text-sm font-black text-zinc-900 shrink-0">${brlFmt(it.quantidade * it.precoUnit)}</span>
                    <i class="fa-solid fa-chevron-right text-xs text-zinc-300"></i>
                </button>`;
                }
                var tabs = Object.entries(SALE_TIPOS).map(([k, v]) => `
                        <button type="button" onclick="setSaleItemTipo(${i}, '${k}')" aria-pressed="${k === it.material}" class="flex-1 h-9 rounded-md text-xs font-bold cursor-pointer transition-colors ${k === it.material ? 'bg-white text-black shadow-sm' : 'text-zinc-500 hover:text-black'}"><i class="fa-solid ${v.icon}"></i> ${v.label}</button>`).join('');
                var campos;
                if (it.material === 'resina') {
                    campos = `
                    <div class="col-span-7"><label for="sale-item-porte-${i}" class="${lbl}">Porte</label>
                        <select id="sale-item-porte-${i}" onchange="updateSaleItem(${i}, 'porte', this.value)" class="${inp}">
                            ${Object.entries(PORTES).map(([k, p]) => `<option value="${k}" ${k === it.porte ? 'selected' : ''}>${p.label}</option>`).join('')}
                        </select></div>
                    ${field(i, 'alturaMm', 'Altura', it.alturaMm, { cls: 'col-span-5', suf: 'mm', int: true })}
                    ${field(i, 'peso', 'Peso da mini', it.resinaG, { cls: 'col-span-7', suf: 'g', help: 'Sem suportes. O cálculo conta 170%.', title: 'Peso da miniatura sem suportes, do fatiador. Sem o peso, ele é estimado pela altura.' })}
                    ${field(i, 'quantidade', 'Qtd', it.quantidade, { cls: 'col-span-5', int: true })}
                    ${field(i, 'precoUnit', 'Preço un.', it.precoUnit, { cls: 'col-span-7', pre: 'R$', help: 'Valor final, já com desconto.' })}
                    ${field(i, 'extra', 'Extra/peça', it.extra, { cls: 'col-span-5', pre: 'R$', title: 'Pintura, caixa especial ou outro custo por peça' })}`;
                } else if (it.material === 'filamento') {
                    campos = `
                    ${field(i, 'peso', 'Filamento', it.resinaG, { cls: 'col-span-7', suf: 'g', help: 'Peso que o fatiador mostra (já com suportes).' })}
                    ${field(i, 'quantidade', 'Qtd', it.quantidade, { cls: 'col-span-5', int: true })}
                    ${field(i, 'precoUnit', 'Preço un.', it.precoUnit, { cls: 'col-span-7', pre: 'R$', help: 'Valor final, já com desconto.' })}
                    ${field(i, 'extra', 'Extra/peça', it.extra, { cls: 'col-span-5', pre: 'R$', title: 'Pintura, ímã, parafuso ou outro custo por peça' })}`;
                } else {
                    campos = `
                    ${field(i, 'quantidade', 'Qtd', it.quantidade, { cls: 'col-span-4', int: true })}
                    ${field(i, 'precoUnit', 'Preço un.', it.precoUnit, { cls: 'col-span-8', pre: 'R$', help: 'Valor final, já com desconto.' })}
                    ${field(i, 'custoUnit', 'Custo de fabricação (por unidade)', it.custoUnit, { cls: 'col-span-12', pre: 'R$', help: 'MDF, tinta, corte, peças compradas: o que você gastou para fazer uma unidade.' })}`;
                }
                return `
                <div data-sale-item class="bg-white border-2 border-black rounded-xl p-3 sm:p-4 space-y-3 shadow-sm">
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-xs font-black uppercase tracking-wider text-zinc-800">Item ${i + 1}</span>
                        <button type="button" onclick="removeSaleItem(${i})" class="text-xs font-bold text-zinc-400 hover:text-red-600 cursor-pointer"><i class="fa-solid fa-trash"></i> Remover</button>
                    </div>
                    <div class="flex gap-1 p-1 bg-zinc-100 rounded-lg" role="group" aria-label="Tipo do item">${tabs}</div>
                    <div><label for="sale-item-nome-${i}" class="${lbl}">Nome do item <span id="sale-item-tag-${i}"></span></label>
                        <input type="text" list="sale-catalog" id="sale-item-nome-${i}" value="${escAttr(it.nome)}" oninput="updateSaleItem(${i}, 'nome', this.value)" placeholder="${it.material === 'outro' ? 'Ex.: Escudo do mestre personalizado' : 'Digite ou escolha um produto do site'}" maxlength="120" autocomplete="off" class="${inp}">
                        <p id="sale-item-err-${i}" class="hidden text-[11px] font-bold text-red-600 mt-1">Dê um nome ao item.</p></div>
                    <div class="grid grid-cols-12 gap-3">${campos}</div>
                    <button type="button" onclick="saveSaleItem()" class="w-full h-11 rounded-lg bg-black text-[#EBE3CB] text-sm font-bold cursor-pointer hover:bg-zinc-800"><i class="fa-solid fa-check text-amber-500"></i> Concluir item</button>
                </div>`;
            }).join('');

            if (salePicking) {
                html += `
                <div id="sale-picker" class="bg-white border border-zinc-200 rounded-xl p-3 sm:p-4">
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-xs font-bold text-zinc-700">Que tipo de item?</span>
                        ${saleItems.length ? '<button type="button" onclick="cancelSalePick()" class="text-xs font-bold text-zinc-400 hover:text-black cursor-pointer">Cancelar</button>' : ''}
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        ${Object.entries(SALE_TIPOS).map(([k, v]) => `
                        <button type="button" onclick="pickSaleItemTipo('${k}')" class="flex flex-col items-center gap-1.5 py-3 px-1 rounded-xl border border-zinc-200 hover:border-black hover:shadow-sm cursor-pointer transition-all">
                            <span class="w-10 h-10 rounded-full flex items-center justify-center text-base ${v.chip}"><i class="fa-solid ${v.icon}"></i></span>
                            <span class="text-sm font-black text-zinc-900">${v.label}</span>
                            <span class="text-[10px] leading-tight text-zinc-500 text-center">${v.hint}</span>
                        </button>`).join('')}
                    </div>
                </div>`;
            } else {
                html += `
                <button type="button" onclick="startAddSaleItem()" class="w-full h-12 rounded-xl border-2 border-dashed border-zinc-300 text-sm font-bold text-zinc-600 hover:border-black hover:text-black cursor-pointer transition-colors"><i class="fa-solid fa-plus"></i> Adicionar item</button>`;
            }
            box.innerHTML = html;
            if (saleEditing >= 0) checkSaleItemName(saleEditing);

            // Campos de custo só dos materiais que estão no pedido.
            var tem = (m) => saleItems.some(it => it.material === m);
            var impressao = tem('resina') || tem('filamento');
            document.getElementById('sale-cost-wrap-resinaKg')?.classList.toggle('hidden', !tem('resina'));
            document.getElementById('sale-cost-wrap-filamentoKg')?.classList.toggle('hidden', !tem('filamento'));
            document.querySelectorAll('[data-sale-print]').forEach(el => el.classList.toggle('hidden', !impressao));
            var count = document.getElementById('sale-items-count');
            if (count) count.textContent = saleItems.length ? `${saleItems.length} ${saleItems.length === 1 ? 'item' : 'itens'}` : '';
        }

        function updateSaleItem(i, field, value) {
            var it = saleItems[i];
            if (!it) return;
            if (field === 'nome' || field === 'porte') it[field] = value;
            else it[field] = parseFloat(String(value).replace(',', '.')) || 0;

            if (field === 'nome') {
                document.getElementById('sale-item-nome-' + i)?.classList.remove('border-red-500');
                document.getElementById('sale-item-err-' + i)?.classList.add('hidden');
                checkSaleItemName(i);
                // Produto do site escolhido: preenche o preço e, na resina, altura, porte e peso estimado.
                var entry = findCatalogEntry(value);
                if (entry && entry.name !== it.produtoNome) {
                    it.produtoNome = entry.name;
                    if (entry.price) it.precoUnit = Number(entry.price);
                    if (it.material === 'resina') {
                        var h = Number((String(entry.description).match(/Altura aproximada:\s*(\d+)/) || [])[1]) || it.alturaMm;
                        it.alturaMm = h;
                        it.porte = porteFromAltura(h);
                        if (!it.resinaManual) it.resinaG = estimateResinG(h);
                    }
                    var set = (id, v) => { var el = document.getElementById(id); if (el) el.value = v; };
                    set('sale-item-alturaMm-' + i, numFmt(it.alturaMm));
                    set('sale-item-porte-' + i, it.porte);
                    set('sale-item-precoUnit-' + i, numFmt(it.precoUnit));
                    set('sale-item-peso-' + i, numFmt(it.resinaG));
                }
            }
            if (field === 'porte') {
                // Porte novo: altura padrão do porte e, se o peso não foi digitado, nova estimativa.
                it.alturaMm = PORTES[value].altura;
                var altEl = document.getElementById('sale-item-alturaMm-' + i);
                if (altEl) altEl.value = it.alturaMm;
            }
            if (field === 'resinaG') it.resinaManual = true;
            if (it.material === 'resina' && (field === 'porte' || field === 'alturaMm') && !it.resinaManual) {
                it.resinaG = estimateResinG(it.alturaMm);
                var resEl = document.getElementById('sale-item-peso-' + i);
                if (resEl) resEl.value = numFmt(it.resinaG);
            }
            updateSaleSummary();
        }

        function onSalePecasInput() { salePecasEdited = true; updateSaleSummary(); }

        function updateSaleSummary() {
            var pecasImp = saleItems.filter(it => it.material !== 'outro').reduce((s, it) => s + Math.max(1, Math.round(it.quantidade || 1)), 0);
            var pecasEl = document.getElementById('sale-cost-pecasNasImpressoes');
            // Sem edição manual, a mesa tem só as peças deste pedido; nunca menos que elas.
            if (pecasEl && (!salePecasEdited || (parseFloat(pecasEl.value) || 0) < pecasImp)) pecasEl.value = pecasImp;

            var costs0 = readSaleCosts();
            var { items, costs } = sanitizeOrder(saleItems, costs0);
            var r = computeOrder(items, costs);
            var row = (label, v, cls) => `<div class="flex justify-between gap-3 ${cls || ''}"><span>${label}</span><span class="tabular-nums">${brlFmt(v)}</span></div>`;
            var tem = (m) => saleItems.some(it => it.material === m);
            document.getElementById('sale-summary').innerHTML = `
                ${row(`Receita (${r.pecas} ${r.pecas === 1 ? 'peça' : 'peças'})`, r.receita, 'font-bold text-black')}
                <div class="border-t border-zinc-200 my-1.5"></div>
                ${tem('resina') ? row('Resina (com suportes)', r.custos.resina) : ''}
                ${tem('filamento') ? row('Filamento', r.custos.filamento) : ''}
                ${r.pecasImpressas ? row('Energia', r.custos.impressao) : ''}
                ${r.pecasImpressas ? row('Trabalho', r.custos.trabalhoPecas) : ''}
                ${r.custos.extras ? row('Extras (pintura etc.)', r.custos.extras) : ''}
                ${tem('outro') ? row('Fabricação (outros itens)', r.custos.outros) : ''}
                ${r.pecas ? row('Embalagem', r.custos.embalagem) : ''}
                ${r.custos.frete ? row('Frete pago por você', r.custos.frete) : ''}
                ${row('Custo total', r.custoTotal, 'font-bold text-zinc-800 border-t border-zinc-200 pt-1.5 mt-1.5')}`;
            var lucroCls = r.lucro >= 0 ? 'text-emerald-700' : 'text-red-600';
            var pct = r.receita > 0 ? ` <span class="text-xs font-bold">(${Math.round(r.margem * 100)}%)</span>` : '';
            document.getElementById('sale-totals').innerHTML = `
                <span class="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">Lucro</span>
                <span class="block text-xl font-black leading-tight ${lucroCls}">${brlFmt(r.lucro)}${pct}</span>
                <span class="block text-[11px] text-zinc-500 tabular-nums">Receita ${brlFmt(r.receita)} · Custo ${brlFmt(r.custoTotal)}</span>`;

            // Linha recolhida dos custos de produção.
            var partes = [];
            if (tem('resina')) partes.push(`resina ${brlFmt(costs0.resinaKg)}/kg`);
            if (tem('filamento')) partes.push(`filamento ${brlFmt(costs0.filamentoKg)}/kg`);
            if (r.pecasImpressas) partes.push(`trabalho ${brlFmt(costs0.trabalhoPorPeca)}/peça`, `energia ${brlFmt(costs0.energiaPorImpressao)}/impressão`);
            partes.push(`embalagem ${brlFmt(costs0.embalagem)}`);
            var resumo = document.getElementById('sale-costs-summary');
            if (resumo) resumo.textContent = partes.join(' · ');
            var hint = document.getElementById('sale-frete-hint');
            if (hint) hint.classList.toggle('hidden', !r.freteGratis);
        }

        document.getElementById('form-sale-modal').addEventListener('submit', async (e) => {
            e.preventDefault();
            var cliente = document.getElementById('modal-sale-client').value.trim();
            var telefone = document.getElementById('modal-sale-phone').value.trim();
            var canal = document.getElementById('modal-sale-canal').value;
            setSaleError('client', ''); setSaleError('items', '');
            if (!cliente) {
                setSaleError('client', 'Informe o nome do cliente.');
                var c = document.getElementById('modal-sale-client');
                c.focus(); c.scrollIntoView({ block: 'center', behavior: 'smooth' });
                return;
            }
            // Item ainda aberto entra junto, desde que tenha nome.
            if (!saveSaleItem()) return;
            if (!saleItems.length) {
                setSaleError('items', 'Adicione pelo menos um item.');
                document.getElementById('sale-items').scrollIntoView({ block: 'center', behavior: 'smooth' });
                return;
            }
            var custos = readSaleCosts();
            var btn = document.getElementById('sale-submit');
            try {
                // Guarda os custos que costumam se repetir para a próxima venda.
                var keep = {}; SALE_SAVED_COSTS.forEach(k => { keep[k] = custos[k]; });
                try { localStorage.setItem(SALE_COSTS_KEY + '-v3', JSON.stringify(keep)); } catch (err) {}

                if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Salvando...'; }
                var res = await fetch('/api/admin/finance', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify({ action: 'venda', cliente, telefone, pedido: { canal, itens: saleItems, custos } })
                });
                if (res.status === 401) { logout(); return; }
                var data = await res.json().catch(() => ({}));
                if (!res.ok) { alert(`Erro ao registrar venda: ${data.error || 'erro ' + res.status}`); return; }
                alert(`Venda para "${cliente}" registrada.\n\nReceita: ${brlFmt(data.valor)}\nCusto: ${brlFmt(data.custo_total)}\nLucro: ${brlFmt(data.lucro)}${data.clienteNovo ? '\n\nCliente cadastrado em Clientes (complete o endereço por lá).' : ''}`);
                closeSaleModal();
                loadDashboardData();
                if (!document.getElementById('sec-fin')?.classList.contains('hidden')) loadFinance();
            } catch (err) { alert('Erro de conexão ao registrar venda'); }
            finally { if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-check text-amber-500"></i> Salvar venda'; } }
        });

        // TAB PRODUTOS (Miniaturas / Arsenal)
        function switchTab(tab) {
            currentTab = tab === 'miniaturas' ? 'miniatura' : tab;
            var tabMin = document.getElementById('tab-miniaturas');
            var tabArs = document.getElementById('tab-arsenal');
            var tabPac = document.getElementById('tab-pacotes');
            var typeInput = document.getElementById('prod-type');
            
            var baseTabClass = 'px-5 py-2 text-xs font-bold uppercase rounded-lg transition-all flex items-center gap-2 cursor-pointer';
            var activeClass = baseTabClass + ' bg-black text-[#EBE3CB] shadow-sm';
            var inactiveClass = baseTabClass + ' text-zinc-700 hover:bg-white/60';

            if(tabMin) tabMin.className = inactiveClass;
            if(tabArs) tabArs.className = inactiveClass;
            if(tabPac) tabPac.className = inactiveClass;
            
            var fieldCat = document.getElementById('field-category');
            var fieldCatArs = document.getElementById('field-category-arsenal');
            var fieldPriceMini = document.getElementById('fields-prices-mini');
            var fieldPriceArs = document.getElementById('field-price-arsenal');
            var fieldPacotes = document.getElementById('field-pacotes-config');

            if (fieldCat) fieldCat.classList.add('hidden');
            if (fieldCatArs) fieldCatArs.classList.add('hidden');
            if (fieldPriceMini) fieldPriceMini.classList.add('hidden');
            if (fieldPriceArs) fieldPriceArs.classList.add('hidden');
            if (fieldPacotes) fieldPacotes.classList.add('hidden');

            if (currentTab === 'miniatura') {
                if(tabMin) tabMin.className = activeClass;
                document.getElementById('form-title').innerText = 'Adicionar Miniatura';
                document.getElementById('list-title').innerText = 'Miniaturas Cadastradas';
                typeInput.value = 'miniatura';
                if(fieldCat) fieldCat.classList.remove('hidden');
                if(fieldPriceMini) fieldPriceMini.classList.remove('hidden');
            } else if (currentTab === 'pacotes') {
                if(tabPac) tabPac.className = activeClass;
                document.getElementById('form-title').innerText = 'Criar Pacote Especial';
                document.getElementById('list-title').innerText = 'Pacotes Cadastrados';
                typeInput.value = 'pacote';
                if(fieldPacotes) fieldPacotes.classList.remove('hidden');
                loadMiniaturesForBundle();
            } else {
                if(tabArs) tabArs.className = activeClass;
                document.getElementById('form-title').innerText = 'Adicionar ao Arsenal / Escudo';
                document.getElementById('list-title').innerText = 'Itens de Arsenal & Escudos Cadastrados';
                typeInput.value = 'arsenal';
                if(fieldCatArs) fieldCatArs.classList.remove('hidden');
                if(fieldPriceArs) fieldPriceArs.classList.remove('hidden');
            }
            // Filtros da lista: categorias da aba atual (as mesmas do formulário), busca limpa, página 1.
            var filterCat = document.getElementById('prod-filter-category');
            var sourceCat = document.getElementById(currentTab === 'arsenal' ? 'prod-category-arsenal' : 'prod-category');
            if (filterCat) {
                filterCat.innerHTML = '<option value="">Todas as categorias</option>' +
                    (currentTab === 'pacotes' || !sourceCat ? '' : [...sourceCat.options].map(o => `<option value="${o.value}">${o.text}</option>`).join(''));
                filterCat.classList.toggle('hidden', currentTab === 'pacotes');
            }
            var filterSearch = document.getElementById('prod-filter-search');
            if (filterSearch) filterSearch.value = '';
            productsPage = 1;
            loadProducts();
        }

        function onProductsFilterChange(immediate) {
            clearTimeout(productsSearchTimer);
            productsSearchTimer = setTimeout(() => { productsPage = 1; loadProducts(); }, immediate ? 0 : 300);
        }

        function goToProductsPage(n) {
            productsPage = n;
            loadProducts();
        }

        window.calculateBundleOriginalPrice = function() {
            var checkboxes = document.querySelectorAll('.bundle-item-checkbox:checked');
            var total = 0;
            var items = [];
            checkboxes.forEach(cb => {
                total += parseFloat(cb.dataset.price || 0);
                items.push({ id: cb.value, name: cb.dataset.name });
            });
            var origField = document.getElementById('prod-price-original');
            if (origField) origField.value = total.toFixed(2);
            window.currentBundleItems = JSON.stringify(items);
        };

        
        var allMiniaturesForBundle = [];
        // Busca sem acentos/hífen: "anao" acha "Anão".
        var foldText = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
        window.filterBundleMiniatures = function(val) {
            var items = document.querySelectorAll('#bundle-miniatures-list label');
            items.forEach(el => {
                if(foldText(el.textContent).includes(foldText(val))) {
                    el.style.display = 'flex';
                } else {
                    el.style.display = 'none';
                }
            });
        };
        async function loadMiniaturesForBundle() {
            var list = document.getElementById('bundle-miniatures-list');
            try {
                var res = await fetch('/api/products?type=miniatura&limit=100');
                var data = await res.json();
                allMiniaturesForBundle = data.products || [];
                list.innerHTML = allMiniaturesForBundle.map(m => `
                    <label class="flex items-center gap-2 p-2 hover:bg-white rounded cursor-pointer border-b border-black/5">
                        <input type="checkbox" value="${m.id}" data-name="${m.name}" data-price="${m.price_unpainted || m.price || 0}" class="bundle-item-checkbox accent-amber-600 w-4 h-4" onclick="event.stopPropagation(); window.calculateBundleOriginalPrice()">
                        <img src="${(function(){
                            var firstImg = m.image_url || '';
                            if(firstImg.startsWith('[')) { try { firstImg = JSON.parse(firstImg)[0] || ''; } catch(e){} }
                            return firstImg;
                        })()}" class="w-8 h-8 object-cover rounded bg-zinc-200">
                        <span class="text-xs font-semibold text-zinc-900">${m.name}</span>
                    </label>
                `).join('');
            } catch(e) {
                list.innerHTML = '<p class="text-red-500 text-xs">Erro ao carregar miniaturas</p>';
            }
        }

        window.calculateEditBundleOriginalPrice = function() {
            var checkboxes = document.querySelectorAll('.edit-bundle-item-checkbox:checked');
            var total = 0;
            var items = [];
            checkboxes.forEach(cb => {
                total += parseFloat(cb.dataset.price || 0);
                items.push({ id: cb.value, name: cb.dataset.name });
            });
            var origField = document.getElementById('edit-prod-price-original');
            if (origField) origField.value = total.toFixed(2);
            window.currentEditBundleItems = JSON.stringify(items);
        };

        window.filterEditBundleMiniatures = function(val) {
            var items = document.querySelectorAll('#edit-bundle-miniatures-list label');
            items.forEach(el => {
                if(foldText(el.textContent).includes(foldText(val))) {
                    el.style.display = 'flex';
                } else {
                    el.style.display = 'none';
                }
            });
        };
        window.loadMiniaturesForEditBundle = async function(existingItemsJson) {
            var list = document.getElementById('edit-bundle-miniatures-list');
            var existingItems = [];
            try { existingItems = JSON.parse(existingItemsJson || '[]'); } catch(e) {}
            var existingIds = existingItems.map(i => i.id);

            try {
                if (allMiniaturesForBundle.length === 0) {
                    var res = await fetch('/api/products?type=miniatura&limit=100');
                    var data = await res.json();
                    allMiniaturesForBundle = data.products || [];
                }
                list.innerHTML = allMiniaturesForBundle.map(m => {
                    var isChecked = existingIds.includes(m.id) ? 'checked' : '';
                    return `
                    <label class="flex items-center gap-2 p-2 hover:bg-white rounded cursor-pointer border-b border-black/5">
                        <input type="checkbox" value="${m.id}" data-name="${m.name}" data-price="${m.price_unpainted || m.price || 0}" class="edit-bundle-item-checkbox accent-amber-600 w-4 h-4" onclick="event.stopPropagation(); window.calculateEditBundleOriginalPrice()" ${isChecked}>
                        <img src="${(function(){
                            var firstImg = m.image_url || '';
                            if(firstImg.startsWith('[')) { try { firstImg = JSON.parse(firstImg)[0] || ''; } catch(e){} }
                            return firstImg;
                        })()}" class="w-8 h-8 object-cover rounded bg-zinc-200">
                        <span class="text-xs font-semibold text-zinc-900">${m.name}</span>
                    </label>
                    `;
                }).join('');
            } catch(e) {
                list.innerHTML = '<p class="text-red-500 text-xs">Erro ao carregar miniaturas</p>';
            }
        }
    
        async function loadProducts() {
            var grid = document.getElementById('products-grid');
            var loader = document.getElementById('loading-products');
            var pager = document.getElementById('products-pager');
            grid.classList.add('hidden'); loader.classList.remove('hidden');

            try {
                var qs = new URLSearchParams({ type: currentTab, page: String(productsPage), limit: String(productsPerPage) });
                var search = (document.getElementById('prod-filter-search')?.value || '').trim();
                var category = document.getElementById('prod-filter-category')?.value || '';
                if (search) qs.set('search', search);
                if (category) qs.set('category', category);
                var res = await fetch(`/api/admin/products?${qs}`, {
                    headers: { 'Authorization': `Bearer ${token}` },
                    cache: 'no-store'
                });
                if (res.status === 401) { logout(); return; }
                var data = await res.json();
                if (!res.ok) throw new Error(data.error || `Erro ${res.status}`);
                // Página além do fim (ex.: depois de excluir): volta para a última que existe.
                if (data.totalPages > 0 && productsPage > data.totalPages) { productsPage = data.totalPages; return loadProducts(); }
                grid.innerHTML = '';
                cachedProductsList = data.products || [];
                if (pager) {
                    pager.innerHTML = data.totalPages > 1
                        ? `<span class="text-[11px] text-zinc-500">${data.total} itens</span>
                           <div class="flex flex-wrap gap-1">${Array.from({ length: data.totalPages }, (_, i) => i + 1).map(n => `
                               <button onclick="goToProductsPage(${n})" ${n === data.page ? 'aria-current="page"' : ''} class="w-7 h-7 rounded text-[11px] font-bold transition-colors cursor-pointer ${n === data.page ? 'bg-amber-600 text-white' : 'bg-zinc-200 text-zinc-700 hover:bg-zinc-300'}">${n}</button>
                           `).join('')}</div>`
                        : (data.total > 0 ? `<span class="text-[11px] text-zinc-500">${data.total} ${data.total === 1 ? 'item' : 'itens'}</span>` : '');
                }
                if(cachedProductsList.length > 0) {
                    cachedProductsList.forEach(p => {
                        var isMini = p.type === 'miniatura' || p.price_unpainted != null;
                        var mainPrice = isMini ? (p.price_unpainted || p.price || 0) : (p.price || 0);
                        
                        var priceHtml = '';
                        if (isMini) {
                            priceHtml = `
                                <div>
                                    <div class="flex items-baseline gap-1">
                                        <span class="text-xs font-black text-black">R$ ${Number(mainPrice).toFixed(2).replace('.', ',')}</span>
                                        <span class="text-[9px] uppercase font-bold text-zinc-500">(Sem Pintura)</span>
                                    </div>
                                    ${p.price_painted ? `<div class="text-[10px] text-amber-700 font-bold">C/ Pintura: R$ ${Number(p.price_painted).toFixed(2).replace('.', ',')}</div>` : ''}
                                </div>
                            `;
                        } else {
                            priceHtml = `
                                <div>
                                    <span class="text-xs font-black text-black">R$ ${Number(mainPrice).toFixed(2).replace('.', ',')}</span>
                                </div>
                            `;
                        }

                        grid.innerHTML += `
                            <div class="border border-black/10 rounded-xl p-3.5 flex flex-col justify-between relative bg-white shadow-xs hover:shadow-md transition-shadow">
                                <div class="flex gap-3">
                                    <img src="${(function(){
            var firstImg = p.image_url || '';
            if(firstImg.startsWith('[')) { try { firstImg = JSON.parse(firstImg)[0] || ''; } catch(e){} }
            return firstImg;
        })()}" class="w-16 h-16 object-cover rounded-lg bg-zinc-100 border border-zinc-200 shrink-0">
                                    <div class="flex-1 min-w-0">
                                        <h4 class="font-bold text-xs line-clamp-1 text-zinc-900" title="${p.name}">${p.name}</h4>
                                        <span class="text-[9px] uppercase font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">${p.category || p.type}</span>
                                        <div class="mt-1 text-[11px] text-zinc-500 line-clamp-2">${p.description}</div>
                                    </div>
                                    <div class="flex items-center gap-1 self-start shrink-0">
                                        <button onclick="openEditProductModal('${p.id}')" class="text-zinc-500 hover:text-black text-xs p-1.5 cursor-pointer rounded hover:bg-zinc-100" title="Editar este produto">
                                            <i class="fa-solid fa-pen-to-square"></i>
                                        </button>
                                        <button onclick="deleteProduct('${p.id}')" class="text-zinc-400 hover:text-red-600 text-xs p-1.5 cursor-pointer rounded hover:bg-zinc-100" title="Excluir produto">
                                            <i class="fa-solid fa-trash"></i>
                                        </button>
                                    </div>
                                </div>
                                <div class="mt-3 pt-2.5 border-t border-zinc-100 flex justify-between items-center">
                                    ${priceHtml}
                                    <button onclick="openSaleModal('${p.name.replace(/'/g, "\\'")}', '${mainPrice}', '${((p.description || '').match(/Altura aproximada:\s*(\d+)/) || [])[1] || ''}', '${p.type || ''}')" class="bg-black hover:bg-zinc-800 text-[#EBE3CB] text-[10px] font-bold uppercase px-3 py-1.5 rounded-md flex items-center gap-1 cursor-pointer shadow-xs">
                                        <i class="fa-solid fa-cart-shopping text-amber-500"></i> Registrar Venda
                                    </button>
                                </div>
                            </div>
                        `;
                    });
                } else {
                    grid.innerHTML = (search || category)
                        ? '<div class="col-span-full text-center text-xs text-zinc-400 py-8">Nenhum produto encontrado com esses filtros.</div>'
                        : '<div class="col-span-full text-center text-xs text-zinc-400 py-8">Nenhum produto cadastrado nesta categoria.</div>';
                }
                loader.classList.add('hidden'); grid.classList.remove('hidden');
            } catch(e) {
                console.error(e);
                grid.innerHTML = `<div class="col-span-full text-center text-xs text-red-500 py-8">Erro ao carregar produtos: ${e.message}</div>`;
                loader.classList.add('hidden'); grid.classList.remove('hidden');
            }
        }

        function openEditProductModal(id) {
            var p = cachedProductsList.find(item => item.id === id);
            if (!p) return;

            document.getElementById('edit-prod-id').value = p.id;
            document.getElementById('edit-prod-type').value = p.type || 'miniatura';
            document.getElementById('edit-prod-name').value = p.name || '';
            document.getElementById('edit-prod-desc').value = p.description || '';
            currentEditImages = [];
            if (p.image_url) {
                if (p.image_url.startsWith('[')) {
                    try { currentEditImages = JSON.parse(p.image_url); } catch(e) {}
                } else {
                    currentEditImages = [p.image_url];
                }
            }
            renderEditImagesPreview();
            document.getElementById('edit-prod-image').value = '';

            // A listagem só traz a miniatura da primeira imagem; busca o produto completo
            // para não perder as demais imagens ao salvar.
            fetch(`/api/products?id=${encodeURIComponent(p.id)}`)
                .then(r => r.ok ? r.json() : null)
                .then(data => {
                    if (data && data.product && Array.isArray(data.product.images) && document.getElementById('edit-prod-id').value === p.id) {
                        currentEditImages = data.product.images.slice();
                        renderEditImagesPreview();
                    }
                })
                .catch(() => {});

            var isMini = (p.type === 'miniatura' || p.price_unpainted != null);
            var isPacote = (p.type === 'pacote' || p.type === 'bundle');
            
            var fieldCatMini = document.getElementById('edit-field-category-mini');
            var fieldCatArs = document.getElementById('edit-field-category-arsenal');
            var fieldPriceMini = document.getElementById('edit-fields-prices-mini');
            var fieldPriceArs = document.getElementById('edit-field-price-arsenal');
            var fieldPacotes = document.getElementById('edit-field-pacotes-config');

            if(fieldCatMini) fieldCatMini.classList.add('hidden');
            if(fieldCatArs) fieldCatArs.classList.add('hidden');
            if(fieldPriceMini) fieldPriceMini.classList.add('hidden');
            if(fieldPriceArs) fieldPriceArs.classList.add('hidden');
            if(fieldPacotes) fieldPacotes.classList.add('hidden');

            if (isPacote) {
                if(fieldPacotes) fieldPacotes.classList.remove('hidden');
                document.getElementById('edit-prod-price-pacote').value = p.price || '';
                document.getElementById('edit-prod-price-original').value = p.price_original || '';
                document.getElementById('edit-prod-price-marketplace').value = p.price_marketplace || '';
                window.currentEditBundleItems = typeof p.bundle_items === 'string' ? p.bundle_items : JSON.stringify(p.bundle_items || []);
                if(window.loadMiniaturesForEditBundle) window.loadMiniaturesForEditBundle(window.currentEditBundleItems);
                document.getElementById('edit-prod-modal-title').innerText = 'Editar Pacote';
            } else if (isMini) {
                if(fieldCatMini) fieldCatMini.classList.remove('hidden');
                if(fieldPriceMini) fieldPriceMini.classList.remove('hidden');
                document.getElementById('edit-prod-category-mini').value = p.category || 'npcs';
                document.getElementById('edit-prod-price-unpainted').value = p.price_unpainted || '';
                document.getElementById('edit-prod-price-painted').value = p.price_painted || '';
                document.getElementById('edit-prod-modal-title').innerText = 'Editar Miniatura';
            } else {
                if(fieldCatArs) fieldCatArs.classList.remove('hidden');
                if(fieldPriceArs) fieldPriceArs.classList.remove('hidden');
                document.getElementById('edit-prod-category-arsenal').value = p.category || 'escudo';
                document.getElementById('edit-prod-price').value = p.price || '';
                document.getElementById('edit-prod-modal-title').innerText = 'Editar Item de Arsenal';
            }

            document.getElementById('modal-edit-prod').classList.remove('hidden');
        }

        function renderEditImagesPreview() {
            var container = document.getElementById('edit-prod-preview-container');
            if (!container) return;
            container.innerHTML = currentEditImages.map((img, i) => `
                <div class="relative group">
                    <img src="${img}" class="w-16 h-16 object-cover rounded-lg border border-zinc-300 bg-white">
                    <button type="button" onclick="removeEditImage(${i})" class="absolute -top-2 -right-2 bg-red-500 text-white w-5 h-5 flex items-center justify-center rounded-full text-[10px] cursor-pointer hover:bg-red-600 shadow-md transform scale-0 group-hover:scale-100 transition-transform">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            `).join('');
        }

        function removeEditImage(index) {
            currentEditImages.splice(index, 1);
            renderEditImagesPreview();
        }

        function closeEditProductModal() {
            document.getElementById('modal-edit-prod').classList.add('hidden');
        }

        document.getElementById('form-edit-prod-modal').addEventListener('submit', async (e) => {
            e.preventDefault();
            var btn = document.getElementById('btn-save-edit-prod');
            btn.disabled = true;

            var id = document.getElementById('edit-prod-id').value;
            var type = document.getElementById('edit-prod-type').value;
            var isMini = (type === 'miniatura');
            var isPacote = (type === 'pacote' || type === 'bundle');

            var formData = new FormData();
            formData.append('id', id);
            formData.append('type', type);
            formData.append('name', document.getElementById('edit-prod-name').value);
            formData.append('description', document.getElementById('edit-prod-desc').value);

            if (isPacote) {
                formData.append('category', 'pacotes');
                formData.append('price', document.getElementById('edit-prod-price-pacote').value);
                formData.append('price_original', document.getElementById('edit-prod-price-original').value);
                formData.append('price_marketplace', document.getElementById('edit-prod-price-marketplace').value);
                formData.append('bundle_items', window.currentEditBundleItems || '[]');
            } else if (isMini) {
                formData.append('category', document.getElementById('edit-prod-category-mini').value);
                formData.append('price_unpainted', document.getElementById('edit-prod-price-unpainted').value);
                formData.append('price_painted', document.getElementById('edit-prod-price-painted').value);
            } else {
                formData.append('category', document.getElementById('edit-prod-category-arsenal').value);
                formData.append('price', document.getElementById('edit-prod-price').value);
            }

            formData.append('keptImages', JSON.stringify(currentEditImages));

            var imageFileInput = document.getElementById('edit-prod-image');
            if (imageFileInput.files.length > 0) {
                for (var i = 0; i < imageFileInput.files.length; i++) {
                    formData.append('image', imageFileInput.files[i]);
                }
            }

            try {
                var res = await fetch('/api/admin/products', {
                    method: 'PUT',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData
                });
                if (res.status === 401) {
                    alert('Sua sessão expirou. Faça login novamente.');
                    logout();
                    return;
                }
                if (res.ok) {
                    alert('Produto atualizado com sucesso no site!');
                    closeEditProductModal();
                    loadProducts();
                } else {
                    var errData = await res.json().catch(() => ({}));
                    alert('Erro ao atualizar produto: ' + (errData.error || `Status ${res.status}`));
                }
            } catch (err) {
                console.error(err);
                alert('Erro de conexão ao salvar alterações do produto.');
            } finally {
                btn.disabled = false;
            }
        });

        document.getElementById('product-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            var btn = document.getElementById('btn-submit');
            btn.disabled = true;

            var formData = new FormData();
            formData.append('type', document.getElementById('prod-type').value);
            formData.append('name', document.getElementById('prod-name').value);
            formData.append('description', document.getElementById('prod-desc').value);
            formData.append('image', document.getElementById('prod-image').files[0]);

            if (currentTab === 'miniatura') {
                formData.append('category', document.getElementById('prod-category').value);
                formData.append('price_unpainted', document.getElementById('prod-price-unpainted').value);
                formData.append('price_painted', document.getElementById('prod-price-painted').value);
                
                var boxElem = document.getElementById('prod-price-painted-box');
                if (boxElem) formData.append('price_painted_box', boxElem.value);
            } else if (currentTab === 'pacotes') {
                formData.append('category', 'pacotes');
                formData.append('price', document.getElementById('prod-price-pacote').value);
                formData.append('price_original', document.getElementById('prod-price-original').value);
                formData.append('price_marketplace', document.getElementById('prod-price-marketplace').value);
                formData.append('bundle_items', window.currentBundleItems || '[]');
            } else {
                formData.append('category', document.getElementById('prod-category-arsenal').value);
                formData.append('price', document.getElementById('prod-price').value);
            }

            try {
                var res = await fetch('/api/admin/products', {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` },
                    body: formData
                });
                if (res.status === 401) {
                    alert('Sua sessão expirou ou não é válida. Por favor, faça login novamente no painel.');
                    logout();
                    return;
                }
                if (res.ok) {
                    alert('Produto publicado no site com sucesso!');
                    document.getElementById('product-form').reset();
                    loadProducts();
                } else {
                    var errData = await res.json().catch(() => ({}));
                    alert('Erro ao salvar: ' + (errData.error || `Status ${res.status}`));
                }
            } catch(err) { 
                console.error(err);
                alert('Erro na comunicação com o servidor.'); 
            }
            finally { btn.disabled = false; }
        });

        async function deleteProduct(id) {
            if(!confirm('Excluir este produto do site?')) return;
            try {
                var res = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.status === 401) { logout(); return; }
                var data = await res.json().catch(() => ({}));
                if (!res.ok) { alert(`Não foi possível excluir: ${data.error || 'erro ' + res.status}`); return; }
                if (data.mlListingUrl && data.mlPaused) {
                    alert('Produto excluído do site. O anúncio no Mercado Livre foi pausado.');
                } else if (data.mlListingUrl) {
                    alert(`Produto excluído do site.\n\nNão foi possível pausar o anúncio no Mercado Livre. Pause por lá ou clique em "Sincronizar Catálogo ML":\n${data.mlListingUrl}`);
                }
            } catch (e) {
                alert('Erro de conexão ao excluir o produto.');
                return;
            }
            // Se a página ficou vazia, volta uma.
            if (cachedProductsList.length === 1 && productsPage > 1) productsPage--;
            loadProducts();
        }

        // LIVRO FINANCEIRO (COM EDIÇÃO DE TODOS OS REGISTROS NO SUPABASE)
        async function loadFinance() {
            var tbody = document.getElementById('tbody-finance');
            var type = document.getElementById('fin-filter-type').value;
            tbody.innerHTML = '<tr><td colspan="7" class="p-8 text-center text-zinc-400">Carregando livro financeiro...</td></tr>';
            try {
                var res = await fetch(`/api/admin/finance?type=${type}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.status === 401) { logout(); return; }
                var data = await res.json();
                cachedFinanceData = data.financeiro || [];

                if (cachedFinanceData.length > 0) {
                    tbody.innerHTML = cachedFinanceData.map(r => `
                        <tr class="hover:bg-amber-50/40 transition-colors">
                            <td class="p-3.5 text-zinc-500 font-mono text-[11px]">${r.data}</td>
                            <td class="p-3.5 font-bold text-black">
                                <span class="inline-flex items-center gap-1 bg-black text-[#EBE3CB] px-2 py-0.5 rounded text-[10px] uppercase font-bold">
                                    <i class="fa-solid ${r.tipo === 'Venda' ? 'fa-arrow-up' : 'fa-arrow-down'} text-amber-500 text-[9px]"></i> ${r.tipo}
                                </span>
                            </td>
                            <td class="p-3.5 font-medium text-zinc-900">${r.descricao}</td>
                            <td class="p-3.5"><span class="bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded text-[10px] uppercase font-bold text-zinc-600">${r.categoria}</span></td>
                            <td class="p-3.5 font-bold text-black">R$ ${Number(r.valor).toFixed(2).replace('.', ',')}</td>
                            <td class="p-3.5 font-bold ${r.lucro == null ? 'text-zinc-300' : Number(r.lucro) >= 0 ? 'text-emerald-700' : 'text-red-600'}" title="${r.detalhes?.resultado || r.detalhes?.modo === 'simples' ? `Custo total: R$ ${Number(r.custo_total).toFixed(2).replace('.', ',')} · Canal: ${escAttr(r.detalhes.canal || '')}` : ''}">
                                ${r.lucro == null ? '—' : `R$ ${Number(r.lucro).toFixed(2).replace('.', ',')}${Number(r.valor) > 0 ? ` <span class="text-[10px] font-semibold text-zinc-500">(${Math.round(Number(r.lucro) / Number(r.valor) * 100)}%)</span>` : ''}`}
                            </td>
                            <td class="p-3.5 text-center flex items-center justify-center gap-2">
                                <button onclick="openEditFinModal('${r.id}')" class="text-zinc-600 hover:text-black p-1 cursor-pointer" title="Editar este registro"><i class="fa-solid fa-pen-to-square"></i></button>
                                <button onclick="deleteFinance('${r.id}')" class="text-zinc-400 hover:text-black p-1 cursor-pointer" title="Excluir lançamento"><i class="fa-solid fa-trash"></i></button>
                            </td>
                        </tr>
                    `).join('');
                } else {
                    tbody.innerHTML = '<tr><td colspan="7" class="p-8 text-center text-zinc-400">Nenhum lançamento no livro.</td></tr>';
                }
            } catch(e) { console.error(e); }
        }

        function openEditFinModal(id) {
            var item = cachedFinanceData.find(f => f.id === id);
            if (!item) return;

            document.getElementById('edit-fin-id').value = item.id;
            document.getElementById('edit-fin-data').value = item.data;
            document.getElementById('edit-fin-tipo').value = item.tipo;
            document.getElementById('edit-fin-desc').value = item.descricao;
            document.getElementById('edit-fin-cat').value = item.categoria;
            document.getElementById('edit-fin-valor').value = item.valor;
            document.getElementById('edit-fin-cliente').value = item.cliente || '';
            document.getElementById('edit-fin-produto').value = item.produto || '';

            document.getElementById('modal-edit-fin').classList.remove('hidden');
        }

        function closeEditFinModal() {
            document.getElementById('modal-edit-fin').classList.add('hidden');
        }

        document.getElementById('form-edit-fin-modal').addEventListener('submit', async (e) => {
            e.preventDefault();
            var id = document.getElementById('edit-fin-id').value;
            var data = document.getElementById('edit-fin-data').value;
            var tipo = document.getElementById('edit-fin-tipo').value;
            var descricao = document.getElementById('edit-fin-desc').value;
            var categoria = document.getElementById('edit-fin-cat').value;
            var valor = document.getElementById('edit-fin-valor').value;
            var cliente = document.getElementById('edit-fin-cliente').value;
            var produto = document.getElementById('edit-fin-produto').value;

            try {
                var res = await fetch('/api/admin/finance', {
                    method: 'PUT',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}` 
                    },
                    body: JSON.stringify({ id, data, tipo, descricao, categoria, valor, cliente, produto })
                });

                if (res.ok) {
                    alert('Lançamento atualizado no Supabase com sucesso!');
                    closeEditFinModal();
                    loadFinance();
                    loadDashboardData();
                } else {
                    alert('Erro ao atualizar o registro no banco de dados.');
                }
            } catch (err) { alert('Erro de conexão ao salvar alterações.'); }
        });

        async function deleteFinance(id) {
            if(!confirm('Excluir este lançamento do banco Supabase?')) return;
            await fetch(`/api/admin/finance?id=${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            loadFinance();
            loadDashboardData();
        }

        // CLIENTES
        // Pedidos pagos pelo site (Mercado Pago). Os dados vêm de clientes: tudo passa por escapeHtml.
        var ordersPage = 1;
        function escapeHtml(v) {
            return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
                return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
            });
        }
        var ORDER_STATUS = {
            pending: ['Aguardando pagamento', 'bg-zinc-100 text-zinc-700'],
            in_process: ['Em análise', 'bg-amber-100 text-amber-800'],
            authorized: ['Autorizado', 'bg-amber-100 text-amber-800'],
            approved: ['Pago', 'bg-emerald-100 text-emerald-800'],
            review: ['Pago — valor divergente', 'bg-red-100 text-red-800'],
            rejected: ['Recusado', 'bg-red-50 text-red-700'],
            cancelled: ['Cancelado', 'bg-zinc-100 text-zinc-500'],
            refunded: ['Reembolsado', 'bg-zinc-100 text-zinc-500'],
            charged_back: ['Chargeback', 'bg-red-100 text-red-800']
        };
        async function loadOrders(page) {
            if (page) ordersPage = page;
            var tbody = document.getElementById('tbody-orders');
            var pager = document.getElementById('orders-pager');
            tbody.innerHTML = '<tr><td colspan="5" class="p-8 text-center text-zinc-400"><i class="fa-solid fa-spinner fa-spin mr-2"></i>Carregando pedidos...</td></tr>';
            try {
                var res = await fetch('/api/admin/orders?page=' + ordersPage, { headers: { 'Authorization': 'Bearer ' + token } });
                if (res.status === 401) { logout(); return; }
                var data = await res.json();
                if (!data.orders || data.orders.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="5" class="p-8 text-center text-zinc-400">Nenhum pedido pelo site ainda.</td></tr>';
                    pager.innerHTML = '';
                    return;
                }
                tbody.innerHTML = data.orders.map(function (o) {
                    var c = o.customer || {};
                    var st = ORDER_STATUS[o.status] || [o.status, 'bg-zinc-100 text-zinc-700'];
                    var when = new Date(o.created_at).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' });
                    var items = (o.items || []).map(function (i) {
                        return '<div>' + escapeHtml(i.quantity) + 'x ' + escapeHtml(i.name) + (i.optionTitle ? ' <span class="text-zinc-400">(' + escapeHtml(i.optionTitle) + ')</span>' : '') + '</div>';
                    }).join('');
                    var addr = escapeHtml(c.street) + ', ' + escapeHtml(c.number) + (c.complement ? ' — ' + escapeHtml(c.complement) : '') +
                        '<br>' + escapeHtml(c.district) + ', ' + escapeHtml(c.city) + '/' + escapeHtml(c.state) + ' — CEP ' + escapeHtml(c.cep);
                    var phone = String(c.phone || '').replace(/\D/g, '');
                    return '<tr class="hover:bg-amber-50/40 transition-colors align-top">' +
                        '<td class="p-3.5"><div class="font-mono font-bold text-zinc-900">#' + escapeHtml(String(o.id).slice(0, 8).toUpperCase()) + '</div><div class="text-[11px] text-zinc-500">' + escapeHtml(when) + '</div>' +
                            '<span class="inline-block mt-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded ' + st[1] + '">' + escapeHtml(st[0]) + '</span>' +
                            (o.mp_payment_id ? '<div class="text-[10px] text-zinc-400 mt-1">MP ' + escapeHtml(o.mp_payment_id) + (o.mp_payment_method ? ' · ' + escapeHtml(o.mp_payment_method) : '') + '</div>' : '') + '</td>' +
                        '<td class="p-3.5"><div class="font-bold text-zinc-900">' + escapeHtml(c.name) + '</div><div class="text-[11px] text-zinc-500">' + escapeHtml(c.email) + '</div>' +
                            (phone ? '<a class="text-[11px] text-emerald-700 hover:underline" target="_blank" rel="noreferrer" href="https://wa.me/55' + escapeHtml(phone.replace(/^55(?=\d{10,11}$)/, '')) + '"><i class="fa-brands fa-whatsapp"></i> ' + escapeHtml(c.phone) + '</a>' : '') + '</td>' +
                        '<td class="p-3.5 text-xs text-zinc-700">' + items + (c.notes ? '<div class="mt-1 text-[11px] text-amber-800">Obs.: ' + escapeHtml(c.notes) + '</div>' : '') + '</td>' +
                        '<td class="p-3.5 text-xs text-zinc-600">' + addr + '</td>' +
                        '<td class="p-3.5 text-right whitespace-nowrap"><div class="font-black text-zinc-900">R$ ' + Number(o.total).toFixed(2).replace('.', ',') + '</div>' +
                            '<div class="text-[11px] text-zinc-500">frete ' + (Number(o.shipping) === 0 ? 'grátis' : 'R$ ' + Number(o.shipping).toFixed(2).replace('.', ',')) + '</div></td>' +
                    '</tr>';
                }).join('');
                var pages = Math.max(1, Math.ceil(data.total / data.limit));
                pager.innerHTML = pages <= 1 ? '' :
                    '<button ' + (ordersPage <= 1 ? 'disabled' : '') + ' onclick="loadOrders(' + (ordersPage - 1) + ')" class="px-3 py-1.5 border rounded-lg disabled:opacity-40 cursor-pointer">Anterior</button>' +
                    '<span class="text-zinc-500">Página ' + ordersPage + ' de ' + pages + '</span>' +
                    '<button ' + (ordersPage >= pages ? 'disabled' : '') + ' onclick="loadOrders(' + (ordersPage + 1) + ')" class="px-3 py-1.5 border rounded-lg disabled:opacity-40 cursor-pointer">Próxima</button>';
            } catch (e) {
                console.error(e);
                tbody.innerHTML = '<tr><td colspan="5" class="p-8 text-center text-red-600">Erro ao carregar pedidos.</td></tr>';
            }
        }

        async function loadCustomers() {
            var tbody = document.getElementById('tbody-customers');
            tbody.innerHTML = '<tr><td colspan="4" class="p-8 text-center text-zinc-400">Carregando clientes...</td></tr>';
            try {
                var res = await fetch('/api/admin/customers', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.status === 401) { logout(); return; }
                var data = await res.json();
                if (data.clientes && data.clientes.length > 0) {
                    tbody.innerHTML = data.clientes.map(c => `
                        <tr class="hover:bg-amber-50/40 transition-colors">
                            <td class="p-3.5 font-bold text-zinc-900">${c.nome}</td>
                            <td class="p-3.5 text-zinc-700 font-semibold">${c.telefone}</td>
                            <td class="p-3.5 text-zinc-500">${c.endereco}</td>
                            <td class="p-3.5 text-center">
                                <button onclick="deleteCustomer('${c.id}')" class="text-zinc-400 hover:text-black p-1 cursor-pointer" title="Excluir cliente"><i class="fa-solid fa-trash"></i></button>
                            </td>
                        </tr>
                    `).join('');
                } else {
                    tbody.innerHTML = '<tr><td colspan="4" class="p-8 text-center text-zinc-400">Nenhum cliente cadastrado.</td></tr>';
                }
            } catch(e) { console.error(e); }
        }

        document.getElementById('form-cliente').addEventListener('submit', async (e) => {
            e.preventDefault();
            var nome = document.getElementById('cli-nome').value;
            var telefone = document.getElementById('cli-tel').value;
            var endereco = document.getElementById('cli-end').value;
            var email = document.getElementById('cli-email').value;

            try {
                var res = await fetch('/api/admin/customers', {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}` 
                    },
                    body: JSON.stringify({ nome, telefone, endereco, email })
                });
                if (res.ok) {
                    alert('Cliente cadastrado com sucesso!');
                    document.getElementById('form-cliente').reset();
                    loadCustomers();
                }
            } catch (err) { alert('Erro ao cadastrar cliente'); }
        });

        async function deleteCustomer(id) {
            if(!confirm('Excluir este cliente?')) return;
            await fetch(`/api/admin/customers?id=${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            loadCustomers();
        }
    

(window as any).logout = logout;
        async function syncMLCatalog() {
            // O servidor trabalha em etapas de até 60s; repete até a lista inteira ter sido conferida.
            const MAX_ROUNDS = 30;
            let published = 0, paused = 0, activated = 0, pricesChecked = 0, pricesChanged = 0, titlesChanged = 0, faqAdded = 0, priceOffset = 0, finished = false, fatal = '';
            const skipIds: string[] = [];
            const errors: string[] = [];
            const priceErrors: string[] = [];
            try {
                const btn = document.getElementById('btn-sync-ml');
                const token = localStorage.getItem('adminToken');
                for (let round = 1; round <= MAX_ROUNDS && !finished; round++) {
                    if (btn) btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Sincronizando (${paused} pausados, ${published} novos, ${pricesChecked} preços)...`;
                    const res = await fetch('/api/admin/sync-ml', {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                        body: JSON.stringify({ skipIds, priceOffset })
                    });
                    const data = await res.json();
                    if (!res.ok) { fatal = data.error || `Erro ${res.status}`; break; }
                    published += data.published;
                    paused += data.paused || 0;
                    activated += data.activated || 0;
                    pricesChecked += data.pricesChecked;
                    pricesChanged += data.pricesChanged;
                    titlesChanged += data.titlesChanged || 0;
                    faqAdded += data.faqAdded || 0;
                    priceOffset = data.priceOffset;
                    skipIds.push(...data.failedIds);
                    errors.push(...data.errors);
                    priceErrors.push(...data.priceErrors);
                    finished = data.done;
                }
            } catch (e) {
                fatal = 'A conexão caiu no meio da sincronização.';
            } finally {
                let summary = `Novos anúncios: ${published}. Pausados (abaixo de R$ 49,90): ${paused}.${activated ? ` Reativados: ${activated}.` : ''} Falhas: ${skipIds.length}. Preços verificados: ${pricesChecked} (${pricesChanged} alterados).${titlesChanged ? ` Títulos sem "D&D": ${titlesChanged}.` : ''}${faqAdded ? ` Imagem de FAQ adicionada: ${faqAdded}.` : ''}`;
                if (errors.length) summary += `\n\nFalhas ao publicar:\n${errors.join('\n')}`;
                if (priceErrors.length) summary += `\n\nFalhas de preço:\n${priceErrors.join('\n')}`;
                if (fatal) summary = `Sincronização interrompida: ${fatal}\nClique de novo para continuar.\n\n${summary}`;
                else if (!finished) summary = `A sincronização não terminou. Clique de novo para continuar.\n\n${summary}`;
                else summary = `Sincronização concluída.\n\n${summary}`;
                alert(summary);
                const btn = document.getElementById('btn-sync-ml');
                if (btn) btn.innerHTML = '<i class="fa-solid fa-handshake"></i> Sincronizar Catálogo ML';
                loadMarketplaceData();
            }
        }
        (window as any).syncMLCatalog = syncMLCatalog;

(window as any).showDashboard = showDashboard;
(window as any).switchMainTab = switchMainTab;
(window as any).loadMarketplaceData = loadMarketplaceData;
(window as any).loadDashboardData = loadDashboardData;
(window as any).renderChart = renderChart;
(window as any).openSaleModal = openSaleModal;
(window as any).closeSaleModal = closeSaleModal;
(window as any).setSaleCanal = setSaleCanal;
(window as any).setSaleError = setSaleError;
(window as any).toggleSaleCosts = toggleSaleCosts;
(window as any).toggleSaleDetails = toggleSaleDetails;
(window as any).saveSaleItem = saveSaleItem;
(window as any).editSaleItem = editSaleItem;
(window as any).startAddSaleItem = startAddSaleItem;
(window as any).pickSaleItemTipo = pickSaleItemTipo;
(window as any).cancelSalePick = cancelSalePick;
(window as any).removeSaleItem = removeSaleItem;
(window as any).setSaleItemTipo = setSaleItemTipo;
(window as any).updateSaleItem = updateSaleItem;
(window as any).updateSaleSummary = updateSaleSummary;
(window as any).onSalePecasInput = onSalePecasInput;
(window as any).switchTab = switchTab;
(window as any).loadProducts = loadProducts;
(window as any).openEditProductModal = openEditProductModal;
(window as any).removeEditImage = removeEditImage;
(window as any).closeEditProductModal = closeEditProductModal;
(window as any).deleteProduct = deleteProduct;
(window as any).onProductsFilterChange = onProductsFilterChange;
(window as any).goToProductsPage = goToProductsPage;
(window as any).loadFinance = loadFinance;
(window as any).openEditFinModal = openEditFinModal;
(window as any).closeEditFinModal = closeEditFinModal;
(window as any).deleteFinance = deleteFinance;
(window as any).loadCustomers = loadCustomers;
(window as any).deleteCustomer = deleteCustomer;
(window as any).loadOrders = loadOrders;

    } catch(e) {
      console.error("Error in legacy script for Admin:", e);
    }
  }, []);return (
    <div className="font-sans" dangerouslySetInnerHTML={{ __html: `

    <!-- LOGIN SCREEN -->
    <div id="login-screen" class="flex-1 flex items-center justify-center p-4">
        <div class="bg-white/95 backdrop-blur-md p-8 rounded-2xl shadow-2xl max-w-md w-full border border-black/10 text-center">
            <h1 class="text-4xl font-title text-black tracking-wide mb-1">Saving Throw</h1>
            <p class="text-xs uppercase font-bold tracking-widest text-zinc-500 mb-6">Acesso Restrito ao Painel ERP</p>
            
            <form id="login-form" class="space-y-4 text-left">
                <div>
                    <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Usuário</label>
                    <div class="relative">
                        <input type="text" id="username" class="w-full pl-10 pr-4 py-3 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg focus:border-amber-600 focus:bg-white focus:outline-none text-sm transition-colors font-semibold" placeholder="Digite seu usuário..." required>
                        <i class="fa-solid fa-user-shield absolute left-3.5 top-3.5 text-amber-500"></i>
                    </div>
                </div>
                <div>
                    <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Senha</label>
                    <div class="relative">
                        <input type="password" id="password" class="w-full pl-10 pr-4 py-3 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg focus:border-amber-600 focus:bg-white focus:outline-none text-sm transition-colors font-semibold" placeholder="••••••••" required>
                        <i class="fa-solid fa-key absolute left-3.5 top-3.5 text-amber-500"></i>
                    </div>
                </div>
                <div id="login-error" class="text-amber-700 text-xs hidden font-bold bg-amber-50 p-2.5 rounded-lg border border-amber-200 text-center">
                    <i class="fa-solid fa-triangle-exclamation mr-1 text-amber-500"></i> Credenciais inválidas. Verifique usuário e senha.
                </div>
                <button type="submit" class="w-full bg-black hover:bg-zinc-800 text-[#EBE3CB] font-bold uppercase py-3.5 rounded-lg transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-sm tracking-wider cursor-pointer">
                    <i class="fa-solid fa-dungeon text-amber-500"></i> Entrar no ERP
                </button>
            </form>
        </div>
    </div>

    <!-- DASHBOARD SCREEN -->
    <div id="dashboard-screen" class="hidden flex-1 flex flex-col">
        <!-- HEADER -->
        

        <div class="flex-1 container mx-auto px-4 py-6 max-w-6xl">
            <!-- MAIN NAVIGATION TABS -->
            <div class="flex flex-wrap gap-2 mb-6 bg-white/40 p-1.5 rounded-xl border border-black/10 shadow-xs items-center justify-between">
                <div class="flex flex-wrap gap-2 flex-1">
                    <button onclick="switchMainTab('dash')" id="mtab-dash" class="flex-1 md:flex-none px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 bg-black text-[#EBE3CB] shadow-md cursor-pointer">
                        <div class="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center"><i class="fa-solid fa-chart-pie text-amber-500"></i></div>
                        Painel Geral
                    </button>
                    <button onclick="switchMainTab('prods')" id="mtab-prods" class="flex-1 md:flex-none px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 text-zinc-700 hover:bg-white/60 cursor-pointer">
                        <div class="w-6 h-6 rounded-md bg-black/5 flex items-center justify-center"><i class="fa-solid fa-shield-halved text-zinc-600"></i></div>
                        Produtos do Site
                    </button>
                    <button onclick="switchMainTab('fin')" id="mtab-fin" class="flex-1 md:flex-none px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 text-zinc-700 hover:bg-white/60 cursor-pointer">
                        <div class="w-6 h-6 rounded-md bg-black/5 flex items-center justify-center"><i class="fa-solid fa-book text-zinc-600"></i></div>
                        Livro de Contabilidade
                    </button>
                    <button onclick="switchMainTab('cli')" id="mtab-cli" class="flex-1 md:flex-none px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 text-zinc-700 hover:bg-white/60 cursor-pointer">
                        <div class="w-6 h-6 rounded-md bg-black/5 flex items-center justify-center"><i class="fa-solid fa-users text-zinc-600"></i></div>
                        Clientes (CRM)
                    </button>
                    <button onclick="switchMainTab('ped')" id="mtab-ped" class="flex-1 md:flex-none px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 text-zinc-700 hover:bg-white/60 cursor-pointer">
                        <div class="w-6 h-6 rounded-md bg-black/5 flex items-center justify-center"><i class="fa-solid fa-bag-shopping text-zinc-600"></i></div>
                        Pedidos do Site
                    </button>
                    <button onclick="switchMainTab('mkt')" id="mtab-mkt" class="flex-1 md:flex-none px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 text-zinc-700 hover:bg-white/60 cursor-pointer">
                        <div class="w-6 h-6 rounded-md bg-black/5 flex items-center justify-center"><i class="fa-solid fa-shop text-zinc-600"></i></div>
                        Marketplaces
                    </button>
                </div>
                <button onclick="logout()" class="px-4 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors flex items-center gap-2 cursor-pointer border border-red-200/60 bg-white/80 shadow-xs shrink-0">
                    <i class="fa-solid fa-right-from-bracket"></i> Sair
                </button>
            </div>

            <!-- TAB 1: PAINEL GERAL / DASHBOARD (SOMENTE GRÁFICOS E INFORMAÇÕES GERAIS) -->
            <div id="sec-dash" class="space-y-6">
                <!-- KPIs CARDS -->
                <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    <!-- Receita -->
                    <div class="bg-white/90 backdrop-blur-sm border border-black/10 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-4">
                        <div class="w-12 h-12 rounded-xl bg-black text-amber-500 flex items-center justify-center text-xl shadow-md flex-shrink-0">
                            <i class="fa-solid fa-coins text-amber-500"></i>
                        </div>
                        <div>
                            <span class="text-[11px] uppercase font-bold tracking-wider text-zinc-500 block">Receita Total</span>
                            <span id="kpi-revenue" class="text-2xl font-black text-black">R\$ 0,00</span>
                        </div>
                    </div>
                    <!-- Despesas -->
                    <div class="bg-white/90 backdrop-blur-sm border border-black/10 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-4">
                        <div class="w-12 h-12 rounded-xl bg-black text-amber-500 flex items-center justify-center text-xl shadow-md flex-shrink-0">
                            <i class="fa-solid fa-receipt text-amber-500"></i>
                        </div>
                        <div>
                            <span class="text-[11px] uppercase font-bold tracking-wider text-zinc-500 block">Despesas Totais</span>
                            <span id="kpi-expenses" class="text-2xl font-black text-black">R\$ 0,00</span>
                        </div>
                    </div>
                    <!-- Lucro -->
                    <div class="bg-white/90 backdrop-blur-sm border border-black/10 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-4">
                        <div class="w-12 h-12 rounded-xl bg-black text-amber-500 flex items-center justify-center text-xl shadow-md flex-shrink-0">
                            <i class="fa-solid fa-scale-balanced text-amber-500"></i>
                        </div>
                        <div>
                            <span class="text-[11px] uppercase font-bold tracking-wider text-zinc-500 block">Lucro Líquido</span>
                            <span id="kpi-profit" class="text-2xl font-black text-amber-700">R\$ 0,00</span>
                        </div>
                    </div>
                    <!-- Lucro calculado por pedido -->
                    <div class="bg-white/90 backdrop-blur-sm border border-black/10 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center gap-4" title="Soma do lucro calculado em cada venda: receita menos resina, impressão, trabalho, embalagem, frete e taxa">
                        <div class="w-12 h-12 rounded-xl bg-black text-amber-500 flex items-center justify-center text-xl shadow-md flex-shrink-0">
                            <i class="fa-solid fa-sack-dollar text-amber-500"></i>
                        </div>
                        <div>
                            <span class="text-[11px] uppercase font-bold tracking-wider text-zinc-500 block">Lucro dos Pedidos</span>
                            <span id="kpi-orders-profit" class="text-2xl font-black text-emerald-700">R\$ 0,00</span>
                            <span id="kpi-orders-count" class="text-[10px] font-bold text-zinc-500 block">0 pedidos com custos</span>
                        </div>
                    </div>
                </div>

                <!-- ANALYTICS CHARTS SECTION -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div class="bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-black/10 shadow-sm">
                        <div class="flex items-center gap-3 mb-6">
                            <div class="w-9 h-9 rounded-lg bg-black text-amber-500 flex items-center justify-center text-sm shadow-xs">
                                <i class="fa-solid fa-chart-pie text-amber-500"></i>
                            </div>
                            <div>
                                <h3 class="font-title text-xl text-parchment-dark">Despesas por Categoria</h3>
                                <p class="text-xs text-zinc-500">Distribuição dos custos operacionais no Supabase</p>
                            </div>
                        </div>
                        <div class="h-64 relative flex items-center justify-center">
                            <canvas id="chart-costs"></canvas>
                        </div>
                    </div>

                    <div class="bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-black/10 shadow-sm flex flex-col justify-between">
                        <div class="flex items-center gap-3 mb-4">
                            <div class="w-9 h-9 rounded-lg bg-black text-amber-500 flex items-center justify-center text-sm shadow-xs">
                                <i class="fa-solid fa-chart-bar text-amber-500"></i>
                            </div>
                            <div>
                                <h3 class="font-title text-xl text-parchment-dark">Resumo Financeiro Geral</h3>
                                <p class="text-xs text-zinc-500">Indicadores consolidados da loja</p>
                            </div>
                        </div>
                        <div class="space-y-4 my-auto py-2">
                            <div class="flex justify-between items-center p-3 bg-zinc-50 rounded-xl border border-zinc-200">
                                <span class="text-xs font-bold uppercase text-zinc-600">Margem Operacional</span>
                                <span id="summary-margin" class="text-sm font-black text-amber-700">0%</span>
                            </div>
                            <div class="flex justify-between items-center p-3 bg-zinc-50 rounded-xl border border-zinc-200">
                                <span class="text-xs font-bold uppercase text-zinc-600">Status Geral do Banco</span>
                                <span class="text-xs font-bold uppercase text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-200">100% Sincronizado</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- TAB 2: PRODUTOS DO SITE (MINIATURAS E ARSENAL/ESCUDO DO MESTRE) -->
            <div id="sec-prods" class="hidden flex flex-col lg:flex-row gap-8">
                <div class="w-full">
                    <!-- SUBTABS -->
                    <div class="flex gap-2 mb-6 border-b border-black/10 pb-2">
                        <button onclick="switchTab('miniaturas')" id="tab-miniaturas" class="px-5 py-2 text-xs font-bold uppercase rounded-lg transition-all bg-black text-[#EBE3CB] shadow-sm flex items-center gap-2 cursor-pointer">
                            <i class="fa-solid fa-dragon text-amber-500"></i> Miniaturas
                        </button>
                        <button onclick="switchTab('arsenal')" id="tab-arsenal" class="px-5 py-2 text-xs font-bold uppercase rounded-lg transition-all text-zinc-700 hover:bg-white/60 flex items-center gap-2 cursor-pointer">
                            <i class="fa-solid fa-shield-halved text-zinc-500"></i> Arsenal & Escudos
                        </button>
                        <button onclick="switchTab('pacotes')" id="tab-pacotes" class="px-5 py-2 text-xs font-bold uppercase rounded-lg transition-all text-zinc-700 hover:bg-white/60 flex items-center gap-2 cursor-pointer">
                            <i class="fa-solid fa-boxes-stacked text-amber-500"></i> Pacotes
                        </button>
                    </div>

                    <div class="flex flex-col lg:flex-row gap-6">
                        <!-- FORM CADASTRO DE PRODUTO -->
                        <div class="w-full lg:w-1/3 bg-white/95 backdrop-blur-sm p-6 rounded-2xl shadow-md border border-black/10 self-start">
                            <div class="flex items-center gap-3 mb-4">
                                <div class="w-9 h-9 rounded-lg bg-black text-amber-500 flex items-center justify-center text-sm shadow-xs">
                                    <i class="fa-solid fa-plus-circle text-amber-500"></i>
                                </div>
                                <div>
                                    <h2 class="font-title text-xl text-parchment-dark" id="form-title">Adicionar Miniatura</h2>
                                    <p class="text-[10px] uppercase font-bold text-zinc-400">Exibido no Catálogo do Site</p>
                                </div>
                            </div>

                            <form id="product-form" class="space-y-4">
                                <input type="hidden" id="prod-type" value="miniatura">
                                
                                <div>
                                    <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Nome da Peça / Item</label>
                                    <input type="text" id="prod-name" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:bg-white focus:outline-none" required placeholder="Ex: Orc Guerreiro ou Escudo do Mestre">
                                </div>

                                <div id="field-category">
                                    <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Categoria (Miniaturas)</label>
                                    <select id="prod-category" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:bg-white focus:outline-none">
                                        <option value="npcs">NPCs</option>
                                        <option value="monstros">Monstros</option>
                                        <option value="cenario">Cenário</option>
                                    </select>
                                </div>

                                <div id="field-category-arsenal" class="hidden">
                                    <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Categoria (Arsenal)</label>
                                    <select id="prod-category-arsenal" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none">
                                        <option value="escudo">Escudo do Mestre</option>
                                        <option value="acessorios">Acessórios & Dados</option>
                                        <option value="terreno">Terreno & Cenários</option>
                                        <option value="geral">Outros Equipamentos</option>
                                    </select>
                                </div>

                                <div id="fields-prices-mini" class="space-y-3">
                                    <div>
                                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Valor Sem Pintura (R\$)</label>
                                        <input type="number" step="0.01" id="prod-price-unpainted" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:bg-white focus:outline-none" placeholder="89.90">
                                    </div>
                                    <div>
                                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Valor Com Pintura (R\$)</label>
                                        <input type="number" step="0.01" id="prod-price-painted" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:bg-white focus:outline-none" placeholder="139.90">
                                    </div>
                                </div>

                                <div id="field-price-arsenal" class="hidden">
                                    <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Valor do Produto (R\$)</label>
                                    <input type="number" step="0.01" id="prod-price" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" placeholder="299.90">
                                </div>
                                
                                <div id="field-pacotes-config" class="hidden space-y-4 pt-2">
                                    <div class="border border-zinc-200 rounded-lg p-3 bg-zinc-50">
                                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-2">Selecione as Miniaturas do Pacote</label>
                                        <input type="text" onkeyup="window.filterBundleMiniatures(this.value)" placeholder="Pesquisar por nome..." class="w-full p-2 mb-2 bg-white text-zinc-900 border border-zinc-300 rounded text-xs font-semibold focus:border-black focus:outline-none">
                                        <div id="bundle-miniatures-list" class="max-h-48 overflow-y-auto space-y-1 bg-white border border-zinc-200 rounded p-2">
                                            Carregando...
                                        </div>
                                    </div>
                                    <div>
                                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Valor Original (Soma Automática) (R\$)</label>
                                        <input type="number" step="0.01" id="prod-price-original" class="w-full p-2.5 bg-zinc-100 text-zinc-500 border border-zinc-200 rounded-lg text-xs font-semibold cursor-not-allowed" readonly>
                                    </div>
                                    <div>
                                        <label class="block text-xs font-bold uppercase text-amber-700 mb-1">Valor com Desconto do Pacote (R\$)</label>
                                        <input type="number" step="0.01" id="prod-price-pacote" class="w-full p-2.5 bg-white text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-amber-600 focus:outline-none" placeholder="Ex: 199.90">
                                    </div>
                                    <div>
                                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-1" title="Vazio = usa o Valor Original (preço cheio)">Preço no Marketplace (R\$)</label>
                                        <input type="number" step="0.01" id="prod-price-marketplace" class="w-full p-2.5 bg-white text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-amber-600 focus:outline-none" placeholder="Vazio = Valor Original">
                                        <p class="text-[10px] text-zinc-500 mt-1">O desconto vale só no site. No Mercado Livre o kit vai pelo preço cheio, a não ser que você preencha outro valor aqui.</p>
                                    </div>
                                </div>

                                <div>
                                    <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Descrição do Produto</label>
                                    <textarea id="prod-desc" rows="3" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:bg-white focus:outline-none" placeholder="Detalhes do modelo..." required></textarea>
                                </div>

                                <div>
                                    <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Foto do Seu Computador</label>
                                    <input type="file" id="prod-image" accept="image/*" multiple class="w-full p-2 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-bold file:bg-black file:text-[#EBE3CB] hover:file:bg-zinc-800 cursor-pointer" required>
                                </div>

                                <!-- BOTÃO PUBLICAR NO SITE (SEMPRE VISÍVEL) -->
                                <div class="pt-2">
                                    <button type="submit" id="btn-submit" class="w-full bg-black hover:bg-zinc-800 text-[#EBE3CB] font-bold uppercase py-3.5 rounded-lg text-xs transition-all shadow-md hover:shadow-lg flex justify-center items-center gap-2 cursor-pointer border border-black/20">
                                        <i class="fa-solid fa-cloud-arrow-up text-amber-500"></i> Publicar no Site
                                    </button>
                                </div>
                            </form>
                        </div>

                        <!-- LISTA DE PRODUTOS CADASTRADOS -->
                        <div class="w-full lg:w-2/3 bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-sm border border-black/10">
                            <div class="flex items-center gap-3 mb-4">
                                <div class="w-9 h-9 rounded-lg bg-black text-amber-500 flex items-center justify-center text-sm shadow-xs">
                                    <i class="fa-solid fa-list-check text-amber-500"></i>
                                </div>
                                <div>
                                    <h2 class="font-title text-xl text-parchment-dark" id="list-title">Miniaturas Cadastradas</h2>
                                    <p class="text-[10px] uppercase font-bold text-zinc-400">Gerenciamento do Catálogo Ativo</p>
                                </div>
                            </div>
                            <div class="flex flex-col sm:flex-row gap-2 mb-4">
                                <div class="relative flex-1">
                                    <i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-xs"></i>
                                    <input id="prod-filter-search" type="search" oninput="onProductsFilterChange(false)" placeholder="Buscar pelo nome..." aria-label="Buscar produto pelo nome" class="w-full pl-8 pr-3 py-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:bg-white focus:outline-none">
                                </div>
                                <select id="prod-filter-category" onchange="onProductsFilterChange(true)" aria-label="Filtrar por categoria" class="sm:w-48 p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:bg-white focus:outline-none">
                                    <option value="">Todas as categorias</option>
                                    <option value="npcs">NPCs</option>
                                    <option value="monstros">Monstros</option>
                                    <option value="cenario">Cenário</option>
                                </select>
                            </div>
                            <div id="loading-products" class="text-center py-12 text-zinc-500">
                                <i class="fa-solid fa-spinner fa-spin text-3xl mb-3 text-amber-500"></i>
                                <p class="text-xs font-bold uppercase tracking-wider">Buscando itens no Supabase...</p>
                            </div>
                            <div id="products-grid" class="grid grid-cols-1 md:grid-cols-2 gap-4 hidden"></div>
                            <div id="products-pager" class="flex flex-wrap items-center justify-between gap-2 mt-4"></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- TAB 3: LIVRO DE CONTABILIDADE (COM REGISTRO DE CUSTO E EDIÇÃO COMPLETA) -->
            <div id="sec-fin" class="hidden space-y-6">
                <!-- FORM DE REGISTRO DE CUSTO -->
                <div class="bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-black/10 shadow-sm">
                    <div class="flex items-center gap-3 mb-4">
                        <div class="w-9 h-9 rounded-lg bg-black text-amber-500 flex items-center justify-center text-sm shadow-xs">
                            <i class="fa-solid fa-minus-circle text-amber-500"></i>
                        </div>
                        <div>
                            <h2 class="font-title text-xl text-parchment-dark">Registrar Novo Custo</h2>
                            <p class="text-[10px] uppercase font-bold text-zinc-400">Lançamento de Despesa no Livro</p>
                        </div>
                    </div>
                    <form id="form-gasto-tab" class="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                        <div class="md:col-span-2">
                            <label class="block text-[10px] font-bold uppercase text-zinc-600 mb-1">Descrição do Gasto</label>
                            <input type="text" id="gasto-desc-tab" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" placeholder="Ex: Garrafa de Resina 1L" required>
                        </div>
                        <div>
                            <label class="block text-[10px] font-bold uppercase text-zinc-600 mb-1">Valor (R\$)</label>
                            <input type="number" step="0.01" id="gasto-valor-tab" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" placeholder="Ex: 150.00" required>
                        </div>
                        <div>
                            <label class="block text-[10px] font-bold uppercase text-zinc-600 mb-1">Categoria</label>
                            <select id="gasto-cat-tab" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none">
                                <option value="Insumo">Insumo</option>
                                <option value="Equipamento">Equipamento</option>
                                <option value="Fixo">Fixo</option>
                                <option value="Marketing">Marketing</option>
                                <option value="Outros">Outros</option>
                            </select>
                        </div>
                        <div class="md:col-span-4 mt-2">
                            <button type="submit" class="w-full md:w-auto px-6 bg-black hover:bg-zinc-800 text-[#EBE3CB] font-bold uppercase py-2.5 rounded-lg text-xs transition-all shadow-sm hover:shadow flex items-center justify-center gap-2 cursor-pointer">
                                <i class="fa-solid fa-plus text-amber-500"></i> Lançar Custo no Livro
                            </button>
                        </div>
                    </form>
                </div>

                <!-- TABELA DO LIVRO DE CONTABILIDADE -->
                <div class="bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-black/10 shadow-sm space-y-4">
                    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
                        <div class="flex items-center gap-3">
                            <div class="w-9 h-9 rounded-lg bg-black text-amber-500 flex items-center justify-center text-sm shadow-xs">
                                <i class="fa-solid fa-book-bookmark text-amber-500"></i>
                            </div>
                            <div>
                                <h2 class="font-title text-2xl text-parchment-dark">Livro de Contabilidade</h2>
                                <p class="text-xs text-zinc-500">Histórico editável de entradas e saídas no Supabase</p>
                            </div>
                        </div>
                        <div class="flex flex-wrap gap-2">
                        <button type="button" onclick="openSaleModal()" class="bg-black hover:bg-zinc-800 text-[#EBE3CB] text-xs font-bold uppercase px-4 py-2.5 rounded-lg flex items-center gap-2 cursor-pointer shadow-xs">
                            <i class="fa-solid fa-cart-plus text-amber-500"></i> Registrar Venda
                        </button>
                        <select id="fin-filter-type" onchange="loadFinance()" class="p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-bold focus:outline-none focus:border-black cursor-pointer">
                            <option value="all">Ver Todos os Lançamentos</option>
                            <option value="Venda">Apenas Entradas (Vendas)</option>
                            <option value="Custo">Apenas Saídas (Custos)</option>
                        </select>
                        </div>
                    </div>
                    <div class="overflow-x-auto rounded-xl border border-black/10">
                        <table class="w-full text-left text-xs">
                            <thead class="bg-black text-[#EBE3CB] font-title uppercase tracking-wider">
                                <tr>
                                    <th class="p-3.5">Data / Hora</th>
                                    <th class="p-3.5">Tipo</th>
                                    <th class="p-3.5">Descrição</th>
                                    <th class="p-3.5">Categoria</th>
                                    <th class="p-3.5">Valor Total</th>
                                    <th class="p-3.5">Lucro</th>
                                    <th class="p-3.5 text-center">Ações</th>
                                </tr>
                            </thead>
                            <tbody id="tbody-finance" class="divide-y divide-zinc-200 bg-white">
                                <tr><td colspan="7" class="p-8 text-center text-zinc-400">Carregando livro financeiro...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- TAB 4: CLIENTES (CRM) -->
            <div id="sec-cli" class="hidden flex flex-col lg:flex-row gap-6">
                <!-- FORM CLIENTE -->
                <div class="w-full lg:w-1/3 bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-black/10 shadow-sm self-start">
                    <div class="flex items-center gap-3 mb-4">
                        <div class="w-9 h-9 rounded-lg bg-black text-amber-500 flex items-center justify-center text-sm shadow-xs">
                            <i class="fa-solid fa-user-plus text-amber-500"></i>
                        </div>
                        <div>
                            <h2 class="font-title text-xl text-parchment-dark">Novo Cliente</h2>
                            <p class="text-[10px] uppercase font-bold text-zinc-400">Cadastro da Guilda</p>
                        </div>
                    </div>
                    <form id="form-cliente" class="space-y-3">
                        <div>
                            <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Nome Completo *</label>
                            <input type="text" id="cli-nome" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" required placeholder="Ex: Carlos Silva">
                        </div>
                        <div>
                            <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Telefone / WhatsApp *</label>
                            <input type="text" id="cli-tel" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" required placeholder="(27) 99999-9999">
                        </div>
                        <div>
                            <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Endereço Completo *</label>
                            <input type="text" id="cli-end" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" required placeholder="Rua, número, bairro">
                        </div>
                        <div>
                            <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">E-mail</label>
                            <input type="email" id="cli-email" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" placeholder="cliente@email.com">
                        </div>
                        <button type="submit" class="w-full bg-black text-[#EBE3CB] font-bold uppercase py-3 rounded-lg text-xs hover:bg-zinc-800 transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer">
                            <i class="fa-solid fa-address-book text-amber-500"></i> Cadastrar Cliente
                        </button>
                    </form>
                </div>

                <!-- LISTA CLIENTES -->
                <div class="w-full lg:w-2/3 bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-black/10 shadow-sm">
                    <div class="flex items-center gap-3 mb-4">
                        <div class="w-9 h-9 rounded-lg bg-black text-amber-500 flex items-center justify-center text-sm shadow-xs">
                            <i class="fa-solid fa-users text-amber-500"></i>
                        </div>
                        <div>
                            <h2 class="font-title text-xl text-parchment-dark">Clientes Registrados</h2>
                            <p class="text-[10px] uppercase font-bold text-zinc-400">Base de Dados de Membros</p>
                        </div>
                    </div>
                    <div class="overflow-x-auto rounded-xl border border-black/10">
                        <table class="w-full text-left text-xs">
                            <thead class="bg-black text-[#EBE3CB] font-title uppercase tracking-wider">
                                <tr>
                                    <th class="p-3.5">Nome</th>
                                    <th class="p-3.5">Telefone</th>
                                    <th class="p-3.5">Endereço</th>
                                    <th class="p-3.5 text-center">Ações</th>
                                </tr>
                            </thead>
                            <tbody id="tbody-customers" class="divide-y divide-zinc-200 bg-white">
                                <tr><td colspan="4" class="p-8 text-center text-zinc-400">Carregando clientes...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- TAB 5: MARKETPLACES -->
            <!-- PEDIDOS DO SITE (MERCADO PAGO) -->
            <div id="sec-ped" class="hidden space-y-4">
                <div class="bg-white/90 backdrop-blur-sm border border-black/10 rounded-2xl shadow-sm overflow-hidden">
                    <div class="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
                        <h3 class="font-bold uppercase tracking-wider text-sm"><i class="fa-solid fa-bag-shopping text-amber-600 mr-2"></i>Pedidos pagos pelo site</h3>
                        <button onclick="loadOrders()" class="text-xs font-bold uppercase text-zinc-600 hover:text-black cursor-pointer"><i class="fa-solid fa-rotate mr-1"></i>Atualizar</button>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-sm">
                            <thead class="bg-zinc-50 text-[10px] uppercase tracking-wider text-zinc-500">
                                <tr><th class="p-3.5 text-left">Pedido</th><th class="p-3.5 text-left">Cliente</th><th class="p-3.5 text-left">Itens</th><th class="p-3.5 text-left">Entrega</th><th class="p-3.5 text-right">Total</th></tr>
                            </thead>
                            <tbody id="tbody-orders" class="divide-y divide-zinc-100"></tbody>
                        </table>
                    </div>
                    <div id="orders-pager" class="flex items-center justify-center gap-3 p-4 text-xs"></div>
                </div>
            </div>

            <div id="sec-mkt" class="hidden space-y-6">
                <!-- CABEÇALHO MARKETPLACE -->
                <div class="bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-black/10 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-lg bg-black text-amber-500 flex items-center justify-center text-sm shadow-xs">
                            <i class="fa-solid fa-store text-amber-500"></i>
                        </div>
                        <div>
                            <h2 class="font-title text-xl text-parchment-dark">Gestão de Marketplaces</h2>
                            <p class="text-xs text-zinc-500">Sincronização com Mercado Livre e Shopee</p>
                        </div>
                    </div>
                    <div class="flex gap-2">
                        <a href="/api/integrations/mercadolivre/auth" class="bg-white hover:bg-zinc-100 border border-zinc-300 text-black font-bold uppercase px-4 py-2 rounded-lg text-[10px] flex items-center gap-2 shadow-xs transition-colors cursor-pointer"><i class="fa-solid fa-plug"></i> Conectar conta ML</a>
                        <button id="btn-sync-ml" onclick="syncMLCatalog()" class="bg-yellow-400 hover:bg-yellow-500 text-black font-bold uppercase px-4 py-2 rounded-lg text-[10px] flex items-center gap-2 shadow-xs transition-colors cursor-pointer">
                            <i class="fa-solid fa-handshake"></i> Sincronizar Catálogo ML
                        </button>
                        <button disabled class="bg-orange-500 opacity-50 cursor-not-allowed text-white font-bold uppercase px-4 py-2 rounded-lg text-[10px] flex items-center gap-2 shadow-xs">
                            <i class="fa-solid fa-bag-shopping"></i> Shopee (Aguardando)
                        </button>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <!-- LISTA DE PRODUTOS SINCRONIZADOS -->
                    <div class="bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-black/10 shadow-sm">
                        <h3 class="font-title text-lg mb-4 text-black">Anúncios Ativos</h3>
                        <div class="overflow-x-auto rounded-xl border border-black/10">
                            <table class="w-full text-left text-xs">
                                <thead class="bg-black text-[#EBE3CB] font-title uppercase tracking-wider">
                                    <tr>
                                        <th class="p-3">Item Interno</th>
                                        <th class="p-3">Status ML</th>
                                        <th class="p-3">ID Anúncio</th>
                                    </tr>
                                </thead>
                                <tbody id="tbody-mkt-products" class="divide-y divide-zinc-200 bg-white">
                                    <tr><td colspan="3" class="p-6 text-center text-zinc-400">Sincronização automática em desenvolvimento.</td></tr>
                                </tbody>
                            </table>
                        </div>
                        <div id="mkt-products-pager" class="flex flex-wrap items-center justify-between gap-2 mt-4"></div>
                    </div>

                    <!-- ULTIMAS VENDAS MARKETPLACE -->
                    <div class="bg-white/90 backdrop-blur-sm p-6 rounded-2xl border border-black/10 shadow-sm">
                        <h3 class="font-title text-lg mb-4 text-black">Vendas Recentes</h3>
                        <div class="overflow-x-auto rounded-xl border border-black/10">
                            <table class="w-full text-left text-xs">
                                <thead class="bg-black text-[#EBE3CB] font-title uppercase tracking-wider">
                                    <tr>
                                        <th class="p-3">Data</th>
                                        <th class="p-3">Produto</th>
                                        <th class="p-3">Valor</th>
                                        <th class="p-3">Comprador</th>
                                    </tr>
                                </thead>
                                <tbody id="tbody-mkt-sales" class="divide-y divide-zinc-200 bg-white">
                                    <tr><td colspan="4" class="p-6 text-center text-zinc-400">Nenhuma venda de marketplace registrada.</td></tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- MODAL 1: REGISTRAR VENDA (3 passos; rodapé fixo com lucro e Salvar venda) -->
    <div id="modal-sale" class="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4 z-50 hidden">
        <div class="bg-[#F6F3EA] w-full sm:max-w-4xl h-[100dvh] sm:h-auto sm:max-h-[92vh] sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div class="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-white border-b border-zinc-200 shrink-0">
                <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-lg bg-black flex items-center justify-center"><i class="fa-solid fa-cart-shopping text-amber-500"></i></div>
                    <h3 class="font-title text-xl text-black">Registrar venda</h3>
                </div>
                <button type="button" onclick="closeSaleModal()" class="w-10 h-10 rounded-full text-zinc-500 hover:text-black hover:bg-zinc-100 text-xl cursor-pointer" aria-label="Fechar">&times;</button>
            </div>
            <form id="form-sale-modal" class="flex-1 min-h-0 flex flex-col lg:flex-row text-left" novalidate>
                <datalist id="sale-catalog"></datalist>
                <input type="hidden" id="modal-sale-canal" value="Site">
                <div id="sale-scroll" class="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">

                    <!-- PASSO 1: CLIENTE -->
                    <section class="bg-white rounded-2xl border border-zinc-200 p-4 space-y-3">
                        <h4 class="flex items-center gap-2 text-sm font-black text-zinc-900"><span class="w-6 h-6 rounded-full bg-black text-amber-500 text-xs flex items-center justify-center">1</span> Cliente</h4>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label for="modal-sale-client" class="block text-[11px] font-bold text-zinc-600 mb-1">Nome *</label>
                                <input type="text" id="modal-sale-client" oninput="setSaleError('client', '')" autocomplete="off" class="w-full h-11 px-3 bg-white text-zinc-900 border border-zinc-300 rounded-lg text-base sm:text-sm font-semibold focus:border-black focus:ring-2 focus:ring-black/10 focus:outline-none" placeholder="Ex.: Carlos Santos">
                                <p id="sale-error-client" class="hidden text-[11px] font-bold text-red-600 mt-1"></p>
                            </div>
                            <div>
                                <label for="modal-sale-phone" class="block text-[11px] font-bold text-zinc-600 mb-1">Telefone <span class="font-normal text-zinc-400">(opcional)</span></label>
                                <input type="tel" id="modal-sale-phone" class="w-full h-11 px-3 bg-white text-zinc-900 border border-zinc-300 rounded-lg text-base sm:text-sm font-semibold focus:border-black focus:ring-2 focus:ring-black/10 focus:outline-none" placeholder="(27) 99999-9999">
                            </div>
                        </div>
                        <div>
                            <span class="block text-[11px] font-bold text-zinc-600 mb-1.5">Onde vendeu</span>
                            <div class="flex flex-wrap gap-2" role="group" aria-label="Canal da venda">
                                <button type="button" data-sale-canal="Site" onclick="setSaleCanal('Site')"><i class="fa-brands fa-whatsapp"></i> Site / WhatsApp</button>
                                <button type="button" data-sale-canal="Mercado Livre" onclick="setSaleCanal('Mercado Livre')"><i class="fa-solid fa-handshake"></i> Mercado Livre</button>
                                <button type="button" data-sale-canal="Presencial" onclick="setSaleCanal('Presencial')"><i class="fa-solid fa-store"></i> Presencial</button>
                                <button type="button" data-sale-canal="Outro" onclick="setSaleCanal('Outro')">Outro</button>
                            </div>
                        </div>
                    </section>

                    <!-- PASSO 2: ITENS -->
                    <section class="bg-white rounded-2xl border border-zinc-200 p-4 space-y-3">
                        <h4 class="flex items-center gap-2 text-sm font-black text-zinc-900"><span class="w-6 h-6 rounded-full bg-black text-amber-500 text-xs flex items-center justify-center">2</span> Itens <span id="sale-items-count" class="ml-auto text-[11px] font-bold text-zinc-400"></span></h4>
                        <div id="sale-items" class="space-y-2"></div>
                        <p id="sale-error-items" class="hidden text-[11px] font-bold text-red-600"></p>
                    </section>

                    <!-- PASSO 3: FRETE E CUSTOS -->
                    <section class="bg-white rounded-2xl border border-zinc-200 p-4 space-y-3">
                        <h4 class="flex items-center gap-2 text-sm font-black text-zinc-900"><span class="w-6 h-6 rounded-full bg-black text-amber-500 text-xs flex items-center justify-center">3</span> Frete e custos</h4>
                        <div class="max-w-xs">
                            <label for="sale-cost-frete" class="block text-[11px] font-bold text-zinc-600 mb-1">Frete pago por você</label>
                            <div class="relative"><span class="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400 pointer-events-none">R$</span>
                                <input type="text" inputmode="decimal" id="sale-cost-frete" oninput="updateSaleSummary()" onfocus="this.select()" class="w-full h-11 pl-9 pr-3 bg-white text-zinc-900 border border-zinc-300 rounded-lg text-base sm:text-sm font-semibold focus:border-black focus:ring-2 focus:ring-black/10 focus:outline-none"></div>
                            <p class="text-[10px] text-zinc-500 mt-1">Deixe 0 se o cliente pagou o frete.</p>
                            <p id="sale-frete-hint" class="hidden text-[11px] font-bold text-amber-700 mt-1"><i class="fa-solid fa-truck"></i> Pedido a partir de R$ 149 tem frete grátis: preencha o que você pagou.</p>
                        </div>
                        <div class="rounded-xl bg-zinc-50 border border-zinc-200">
                            <div class="flex items-start gap-3 p-3">
                                <div class="flex-1 min-w-0">
                                    <span class="block text-[11px] font-bold text-zinc-700">Custos de produção</span>
                                    <span id="sale-costs-summary" class="block text-[11px] text-zinc-500 leading-snug"></span>
                                </div>
                                <button type="button" id="sale-costs-toggle" onclick="toggleSaleCosts()" class="shrink-0 px-3 h-9 rounded-lg border border-zinc-300 bg-white text-xs font-bold text-zinc-700 hover:border-black cursor-pointer"><i class="fa-solid fa-pen"></i> Editar</button>
                            </div>
                            <div id="sale-costs-panel" class="hidden border-t border-zinc-200 p-3 space-y-3">
                                <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[11px] font-bold text-zinc-600">
                                    <label id="sale-cost-wrap-resinaKg">Resina (R$/kg)
                                        <input type="text" inputmode="decimal" id="sale-cost-resinaKg" oninput="updateSaleSummary()" class="mt-1 w-full h-10 px-3 bg-white border border-zinc-300 rounded-lg text-base sm:text-sm font-semibold text-zinc-900 focus:border-black focus:outline-none"></label>
                                    <label id="sale-cost-wrap-filamentoKg">Filamento (R$/kg)
                                        <input type="text" inputmode="decimal" id="sale-cost-filamentoKg" oninput="updateSaleSummary()" class="mt-1 w-full h-10 px-3 bg-white border border-zinc-300 rounded-lg text-base sm:text-sm font-semibold text-zinc-900 focus:border-black focus:outline-none"></label>
                                    <label data-sale-print title="Impressão e acabamento por peça; o mesmo para resina e filamento">Trabalho (R$/peça)
                                        <input type="text" inputmode="decimal" id="sale-cost-trabalhoPorPeca" oninput="updateSaleSummary()" class="mt-1 w-full h-10 px-3 bg-white border border-zinc-300 rounded-lg text-base sm:text-sm font-semibold text-zinc-900 focus:border-black focus:outline-none"></label>
                                    <label data-sale-print>Energia (R$/impressão)
                                        <input type="text" inputmode="decimal" id="sale-cost-energiaPorImpressao" oninput="updateSaleSummary()" class="mt-1 w-full h-10 px-3 bg-white border border-zinc-300 rounded-lg text-base sm:text-sm font-semibold text-zinc-900 focus:border-black focus:outline-none"></label>
                                    <label>Embalagem (R$/pedido)
                                        <input type="text" inputmode="decimal" id="sale-cost-embalagem" oninput="updateSaleSummary()" class="mt-1 w-full h-10 px-3 bg-white border border-zinc-300 rounded-lg text-base sm:text-sm font-semibold text-zinc-900 focus:border-black focus:outline-none"></label>
                                </div>
                                <div data-sale-print class="grid grid-cols-2 gap-3 text-[11px] font-bold text-zinc-600 pt-3 border-t border-zinc-200">
                                    <label>Impressões usadas
                                        <input type="text" inputmode="numeric" id="sale-cost-impressoes" oninput="updateSaleSummary()" class="mt-1 w-full h-10 px-3 bg-white border border-zinc-300 rounded-lg text-base sm:text-sm font-semibold text-zinc-900 focus:border-black focus:outline-none"></label>
                                    <label title="Inclua peças de outros pedidos que foram na mesma mesa: a energia é dividida entre elas">Peças na mesa
                                        <input type="text" inputmode="numeric" id="sale-cost-pecasNasImpressoes" oninput="onSalePecasInput()" class="mt-1 w-full h-10 px-3 bg-white border border-zinc-300 rounded-lg text-base sm:text-sm font-semibold text-zinc-900 focus:border-black focus:outline-none"></label>
                                    <p class="col-span-2 text-[10px] font-normal text-zinc-500">Imprimiu junto com outros pedidos? Some todas as peças da mesa para dividir a energia.</p>
                                </div>
                                <p class="text-[10px] text-zinc-500">Esses valores ficam salvos para as próximas vendas.</p>
                            </div>
                        </div>
                    </section>
                </div>

                <!-- RODAPÉ FIXO (celular) / COLUNA DE RESUMO (computador) -->
                <aside class="shrink-0 lg:w-80 bg-white border-t lg:border-t-0 lg:border-l border-zinc-200 flex flex-col">
                    <div id="sale-details" class="max-lg:hidden px-4 sm:px-6 lg:px-5 pt-4 lg:pt-6 text-xs text-zinc-600 max-h-[40vh] lg:max-h-none overflow-y-auto lg:flex-1">
                        <span class="hidden lg:block text-xs font-black uppercase tracking-wider text-zinc-800 mb-3">Resumo do pedido</span>
                        <div id="sale-summary" class="space-y-1.5"></div>
                    </div>
                    <div class="flex items-center gap-3 px-4 sm:px-6 lg:px-5 py-3 lg:py-5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:flex-col lg:items-stretch lg:border-t lg:border-zinc-200">
                        <button type="button" onclick="toggleSaleDetails()" class="flex-1 min-w-0 text-left lg:pointer-events-none cursor-pointer" aria-label="Ver detalhes do custo">
                            <span class="flex items-start gap-1.5"><span id="sale-totals" class="min-w-0"></span><i id="sale-details-icon" class="fa-solid fa-chevron-up text-[10px] text-zinc-400 mt-1 lg:hidden"></i></span>
                        </button>
                        <button type="submit" id="sale-submit" class="shrink-0 h-12 px-5 lg:w-full rounded-xl bg-black text-[#EBE3CB] text-sm font-bold uppercase tracking-wider cursor-pointer hover:bg-zinc-800 disabled:opacity-60 shadow-md"><i class="fa-solid fa-check text-amber-500"></i> Salvar venda</button>
                    </div>
                </aside>
            </form>
        </div>
    </div>

    <!-- MODAL 2: EDITAR REGISTRO FINANCEIRO DO LIVRO -->
    <div id="modal-edit-fin" class="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 hidden">
        <div class="bg-white p-6 rounded-2xl shadow-2xl max-w-lg w-full border border-black/10">
            <div class="flex justify-between items-center mb-4 pb-2 border-b border-zinc-200">
                <div class="flex items-center gap-2">
                    <div class="w-8 h-8 rounded-lg bg-black text-amber-500 flex items-center justify-center text-sm">
                        <i class="fa-solid fa-pen-to-square text-amber-500"></i>
                    </div>
                    <h3 class="font-title text-xl text-black">Editar Lançamento no Supabase</h3>
                </div>
                <button onclick="closeEditFinModal()" class="text-zinc-400 hover:text-black text-lg p-1 cursor-pointer">&times;</button>
            </div>
            <form id="form-edit-fin-modal" class="space-y-3 text-left">
                <input type="hidden" id="edit-fin-id">
                
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Data / Hora</label>
                        <input type="text" id="edit-fin-data" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" required>
                    </div>
                    <div>
                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Tipo de Registro</label>
                        <select id="edit-fin-tipo" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none">
                            <option value="Venda">Venda (Entrada)</option>
                            <option value="Custo">Custo (Saída)</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Descrição</label>
                    <input type="text" id="edit-fin-desc" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" required>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Categoria</label>
                        <input type="text" id="edit-fin-cat" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" required>
                    </div>
                    <div>
                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Valor (R\$)</label>
                        <input type="number" step="0.01" id="edit-fin-valor" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" required>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Cliente (Opcional)</label>
                        <input type="text" id="edit-fin-cliente" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" placeholder="Ex: Carlos">
                    </div>
                    <div>
                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Produto (Opcional)</label>
                        <input type="text" id="edit-fin-produto" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" placeholder="Ex: Dragão">
                    </div>
                </div>

                <div class="flex gap-2 pt-2">
                    <button type="button" onclick="closeEditFinModal()" class="flex-1 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 font-bold uppercase py-2.5 rounded-lg text-xs cursor-pointer">Cancelar</button>
                    <button type="submit" class="flex-1 bg-black hover:bg-zinc-800 text-[#EBE3CB] font-bold uppercase py-2.5 rounded-lg text-xs flex items-center justify-center gap-1 cursor-pointer">
                        <i class="fa-solid fa-floppy-disk text-amber-500"></i> Atualizar Banco
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- MODAL 3: EDITAR PRODUTO DO SITE -->
    <div id="modal-edit-prod" class="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 hidden">
        <div class="bg-white p-6 rounded-2xl shadow-2xl max-w-lg w-full border border-black/10 max-h-[90vh] overflow-y-auto">
            <div class="flex justify-between items-center mb-4 pb-2 border-b border-zinc-200">
                <div class="flex items-center gap-2">
                    <div class="w-8 h-8 rounded-lg bg-black text-amber-500 flex items-center justify-center text-sm">
                        <i class="fa-solid fa-pen-to-square text-amber-500"></i>
                    </div>
                    <h3 class="font-title text-xl text-black" id="edit-prod-modal-title">Editar Produto</h3>
                </div>
                <button onclick="closeEditProductModal()" class="text-zinc-400 hover:text-black text-lg p-1 cursor-pointer">&times;</button>
            </div>
            <form id="form-edit-prod-modal" class="space-y-3 text-left">
                <input type="hidden" id="edit-prod-id">
                <input type="hidden" id="edit-prod-type">

                <div class="flex flex-col gap-3 p-3 bg-zinc-50 rounded-xl border border-zinc-200">
                    <div id="edit-prod-preview-container" class="flex flex-wrap gap-2"></div>
                    <div class="flex-1">
                        <label class="block text-[11px] font-bold uppercase text-zinc-600 mb-1">Adicionar Novas Fotos (Opcional)</label>
                        <input type="file" id="edit-prod-image" accept="image/*" multiple class="w-full text-xs text-zinc-600 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-bold file:bg-black file:text-[#EBE3CB] cursor-pointer">
                    </div>
                </div>

                <div>
                    <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Nome da Peça / Item *</label>
                    <input type="text" id="edit-prod-name" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" required>
                </div>

                <div id="edit-field-category-mini">
                    <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Categoria (Miniaturas)</label>
                    <select id="edit-prod-category-mini" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none">
                        <option value="npcs">NPCs</option>
                        <option value="monstros">Monstros</option>
                        <option value="cenario">Cenário</option>
                    </select>
                </div>

                <div id="edit-field-category-arsenal" class="hidden">
                    <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Categoria (Arsenal)</label>
                    <select id="edit-prod-category-arsenal" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none">
                        <option value="escudo">Escudo do Mestre</option>
                        <option value="acessorios">Acessórios & Dados</option>
                        <option value="terreno">Terreno & Cenários</option>
                        <option value="geral">Outros Equipamentos</option>
                    </select>
                </div>

                <div id="edit-fields-prices-mini" class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Valor Sem Pintura (R\$)</label>
                        <input type="number" step="0.01" id="edit-prod-price-unpainted" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" placeholder="49.90">
                    </div>
                    <div>
                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Valor Com Pintura (R\$)</label>
                        <input type="number" step="0.01" id="edit-prod-price-painted" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" placeholder="89.90">
                    </div>
                </div>

                <div id="edit-field-price-arsenal" class="hidden">
                    <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Valor do Produto (R\$)</label>
                    <input type="number" step="0.01" id="edit-prod-price" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" placeholder="299.90">
                </div>

                <div id="edit-field-pacotes-config" class="hidden space-y-4 pt-2">
                    <div class="border border-zinc-200 rounded-lg p-3 bg-zinc-50">
                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-2">Miniaturas do Pacote</label>
                        <input type="text" onkeyup="window.filterEditBundleMiniatures(this.value)" placeholder="Pesquisar por nome..." class="w-full p-2 mb-2 bg-white text-zinc-900 border border-zinc-300 rounded text-xs font-semibold focus:border-black focus:outline-none">
                        <div id="edit-bundle-miniatures-list" class="max-h-48 overflow-y-auto space-y-1 bg-white border border-zinc-200 rounded p-2">
                            Carregando...
                        </div>
                    </div>
                    <div>
                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Valor Original (Soma Automática) (R\$)</label>
                        <input type="number" step="0.01" id="edit-prod-price-original" class="w-full p-2.5 bg-zinc-100 text-zinc-500 border border-zinc-200 rounded-lg text-xs font-semibold cursor-not-allowed" readonly>
                    </div>
                    <div>
                        <label class="block text-xs font-bold uppercase text-amber-700 mb-1">Valor Final do Pacote (R\$)</label>
                        <input type="number" step="0.01" id="edit-prod-price-pacote" class="w-full p-2.5 bg-white text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-amber-600 focus:outline-none" placeholder="199.90">
                    </div>
                    <div>
                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-1" title="Vazio = usa o Valor Original (preço cheio)">Preço no Marketplace (R\$)</label>
                        <input type="number" step="0.01" id="edit-prod-price-marketplace" class="w-full p-2.5 bg-white text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-amber-600 focus:outline-none" placeholder="Vazio = Valor Original">
                    </div>
                </div>

                <div>
                    <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Descrição do Produto *</label>
                    <textarea id="edit-prod-desc" rows="3" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" required></textarea>
                </div>

                <div class="flex gap-2 pt-2">
                    <button type="button" onclick="closeEditProductModal()" class="flex-1 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 font-bold uppercase py-2.5 rounded-lg text-xs cursor-pointer">Cancelar</button>
                    <button type="submit" id="btn-save-edit-prod" class="flex-1 bg-black hover:bg-zinc-800 text-[#EBE3CB] font-bold uppercase py-2.5 rounded-lg text-xs flex items-center justify-center gap-1 cursor-pointer">
                        <i class="fa-solid fa-floppy-disk text-amber-500"></i> Salvar Alterações
                    </button>
                </div>
            </form>
        </div>
    </div>

    
` }} />
  );
}
