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

        // PEDIDO / VENDA COM CÁLCULO DE LUCRO (itens do catálogo, impressão, embalagem e frete)
        var saleItems = [];
        var salePecasEdited = false;
        var saleCatalog = [];
        var SALE_COSTS_KEY = 'st-sale-costs';
        var SALE_SAVED_COSTS = ['resinaKg', 'filamentoKg', 'embalagem', 'energiaPorImpressao', 'trabalhoPorPeca'];
        // Venda de impressão: cada item é de resina ou de filamento. Um item fica aberto para edição por vez;
        // "Salvar item" fecha ele num resumo e libera o próximo.
        var saleEditing = 0;
        var SALE_ALL_COSTS = SALE_SAVED_COSTS.concat(['frete', 'impressoes', 'pecasNasImpressoes']);

        // Produtos do site sugeridos nos campos de item (o item pode ter qualquer nome).
        async function loadSaleCatalog() {
            try {
                var res = await fetch('/api/admin/products?catalog=1', { headers: { 'Authorization': `Bearer ${token}` }, cache: 'no-store' });
                if (res.status === 401) { logout(); return; }
                var data = await res.json();
                saleCatalog = data.catalog || [];
            } catch (e) { console.error('Catálogo para vendas:', e); }
            var list = document.getElementById('sale-catalog');
            if (list) list.innerHTML = saleCatalog.map(c => `<option value="${escAttr(c.name)}"></option>`).join('');
            saleItems.forEach((_, i) => checkSaleItemName(i));
            checkSaleItemName('simple');
        }

        function findCatalogEntry(name) {
            var n = String(name || '').trim();
            return saleCatalog.find(c => c.name === n) || null;
        }

        // Etiqueta "do site" / "por fora" ao lado do nome do item. Só informa, não bloqueia.
        function checkSaleItemName(i) {
            var el = document.getElementById('sale-item-nome-' + i);
            var tag = document.getElementById('sale-item-tag-' + i);
            if (!el || !tag) return;
            var nome = el.value.trim();
            var site = !!findCatalogEntry(nome);
            tag.textContent = !nome ? '' : site ? 'do site' : 'por fora';
            tag.className = !nome ? '' : 'ml-1 px-1.5 py-px rounded text-[9px] ' + (site ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800');
        }
        var brlFmt = (v) => `R$ ${Number(v || 0).toFixed(2).replace('.', ',')}`;
        var escAttr = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

        function loadSaleCostDefaults() {
            try {
                // Junta o que ficou salvo nas versões antigas (um material por venda) com o atual.
                var get = (k) => JSON.parse(localStorage.getItem(k) || '{}');
                var resina = { ...get(SALE_COSTS_KEY), ...get(SALE_COSTS_KEY + '-resina') };
                var fil = get(SALE_COSTS_KEY + '-filamento');
                return { ...DEFAULT_COSTS, ...resina, ...(fil.filamentoKg ? { filamentoKg: fil.filamentoKg } : {}), ...get(SALE_COSTS_KEY + '-v3') };
            }
            catch (e) { return { ...DEFAULT_COSTS }; }
        }

        function newSaleItem(nome, preco, altura, material) {
            var h = Number(altura) || PORTES.medio.altura;
            var filamento = material === 'filamento';
            return { nome: nome || '', material: filamento ? 'filamento' : 'resina', personalizado: false, produtoNome: nome || '', porte: porteFromAltura(h), alturaMm: h, resinaG: filamento ? 0 : estimateResinG(h), resinaManual: filamento, quantidade: 1, precoUnit: Number(preco) || 0, extra: 0 };
        }

        function setSaleCost(k, v) { var el = document.getElementById('sale-cost-' + k); if (el) el.value = v; }
        function readSaleCosts() {
            var o = {};
            SALE_ALL_COSTS.forEach(k => { o[k] = parseFloat(document.getElementById('sale-cost-' + k)?.value) || 0; });
            return o;
        }

        // tipo: tipo do produto de onde a venda foi aberta. Arsenal (escudo, MDF) não é impressão: abre a venda simplificada.
        function openSaleModal(productName, price, altura, tipo) {
            saleItems = [newSaleItem(productName, price, altura, tipo === 'filamento' ? 'filamento' : 'resina')];
            saleEditing = 0;
            var c = loadSaleCostDefaults();
            SALE_SAVED_COSTS.forEach(k => setSaleCost(k, c[k]));
            salePecasEdited = false;
            document.getElementById('modal-sale-client').value = '';
            document.getElementById('modal-sale-phone').value = '';
            document.getElementById('modal-sale-canal').value = 'Site';
            setSaleCost('frete', 0); setSaleCost('impressoes', 1);
            ['valor', 'custo', 'frete'].forEach(k => { var el = document.getElementById('sale-simple-' + k); if (el) el.value = ''; });
            var simpleItem = document.getElementById('sale-item-nome-simple');
            if (simpleItem) simpleItem.value = '';
            var naoImpressao = tipo === 'arsenal' || tipo === 'escudo';
            if (naoImpressao) {
                if (simpleItem) simpleItem.value = productName || '';
                var v = document.getElementById('sale-simple-valor'); if (v && Number(price)) v.value = Number(price);
            }
            renderSaleItems();
            updateSaleSummary();
            setSaleMode(naoImpressao ? 'simples' : 'completa');
            document.getElementById('modal-sale').classList.remove('hidden');
            loadSaleCatalog();
        }

        // Troca o material de um item. Os pesos de resina e de filamento não se comparam: zera ou volta à estimativa.
        function setSaleItemMaterial(i, material) {
            var it = saleItems[i];
            if (!it || it.material === material) return;
            it.material = material === 'filamento' ? 'filamento' : 'resina';
            var filamento = it.material === 'filamento';
            it.resinaManual = filamento;
            it.resinaG = filamento ? 0 : estimateResinG(it.alturaMm);
            renderSaleItems();
            updateSaleSummary();
        }

        // Fecha o item aberto num resumo. Devolve false (e avisa) se faltar o nome.
        function saveSaleItem() {
            if (saleEditing < 0) return true;
            var it = saleItems[saleEditing];
            if (!it) { saleEditing = -1; return true; }
            if (!String(it.nome || '').trim()) {
                alert('Dê um nome ao item antes de salvar.');
                document.getElementById('sale-item-nome-' + saleEditing)?.focus();
                return false;
            }
            saleEditing = -1;
            renderSaleItems();
            updateSaleSummary();
            return true;
        }

        function editSaleItem(i) {
            if (i === saleEditing || !saveSaleItem()) return;
            saleEditing = i;
            renderSaleItems();
            document.getElementById('sale-item-nome-' + i)?.focus();
        }

        // Venda simplificada: só valor, custo de fabricação e frete. O bloco escondido fica desabilitado,
        // para os campos obrigatórios dele não travarem o envio.
        var saleMode = 'completa';
        function setSaleMode(mode) {
            saleMode = mode === 'simples' ? 'simples' : 'completa';
            var simples = saleMode === 'simples';
            var full = document.getElementById('sale-full');
            var simple = document.getElementById('sale-simple');
            full.disabled = simples; full.hidden = simples;
            simple.disabled = !simples; simple.hidden = !simples;
            var on = 'bg-black text-[#EBE3CB] border-black', off = 'bg-white text-zinc-500 border-zinc-300 hover:text-black';
            [['completa', !simples], ['simples', simples]].forEach(([m, active]) => {
                var b = document.getElementById('sale-mode-' + m);
                if (!b) return;
                b.setAttribute('aria-selected', String(active));
                on.split(' ').forEach(c => b.classList.toggle(c, active));
                off.split(' ').forEach(c => b.classList.toggle(c, !active));
            });
            if (simples) { updateSimpleSaleSummary(); checkSaleItemName('simple'); document.getElementById('sale-item-nome-simple')?.focus(); }
        }

        function readSimpleSale() {
            var num = (id) => Math.max(0, parseFloat(document.getElementById(id)?.value) || 0);
            return { item: (document.getElementById('sale-item-nome-simple')?.value || '').trim(), valor: num('sale-simple-valor'), custoFabricacao: num('sale-simple-custo'), frete: num('sale-simple-frete') };
        }

        function updateSimpleSaleSummary() {
            var s = readSimpleSale();
            var custo = s.custoFabricacao + s.frete;
            var lucro = s.valor - custo;
            var row = (label, v, cls) => `<div class="flex justify-between ${cls || ''}"><span>${label}</span><span>${brlFmt(v)}</span></div>`;
            document.getElementById('sale-simple-summary').innerHTML = `
                ${row('Valor da venda', s.valor, 'font-bold text-black')}
                ${row('Custo de fabricação', s.custoFabricacao)}
                ${row('Frete', s.frete)}
                <div class="flex justify-between items-baseline border-t border-zinc-200 pt-1.5 mt-1.5 text-sm font-black ${lucro >= 0 ? 'text-emerald-700' : 'text-red-600'}">
                    <span>Lucro</span><span>${brlFmt(lucro)}${s.valor > 0 ? ` <span class="text-[11px] font-bold">(${Math.round((lucro / s.valor) * 100)}%)</span>` : ''}</span>
                </div>`;
        }

        function closeSaleModal() {
            document.getElementById('modal-sale').classList.add('hidden');
        }

        // Salva o item aberto e abre um novo, com o mesmo material do último.
        function addSaleItem() {
            if (!saveSaleItem()) return;
            var ultimo = saleItems[saleItems.length - 1];
            saleItems.push(newSaleItem('', 0, 0, ultimo ? ultimo.material : 'resina'));
            saleEditing = saleItems.length - 1;
            renderSaleItems(); updateSaleSummary();
            document.getElementById('sale-item-nome-' + saleEditing)?.focus();
        }
        function removeSaleItem(i) {
            if (saleItems.length <= 1) return;
            saleItems.splice(i, 1);
            if (saleEditing === i) saleEditing = -1;
            else if (saleEditing > i) saleEditing--;
            renderSaleItems(); updateSaleSummary();
        }

        function renderSaleItems() {
            var box = document.getElementById('sale-items');
            var lbl = 'block text-[10px] font-bold uppercase text-zinc-500 mb-0.5';
            var inp = 'w-full p-2 bg-white text-zinc-900 border border-zinc-300 rounded-md text-xs font-semibold focus:border-black focus:outline-none';
            var tab = (on) => `px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider cursor-pointer border ${on ? 'bg-black text-[#EBE3CB] border-black' : 'bg-white text-zinc-500 border-zinc-300 hover:text-black'}`;
            var matBadge = (m) => m === 'filamento'
                ? '<span class="shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-sky-100 text-sky-800"><i class="fa-solid fa-circle-nodes"></i> Filamento</span>'
                : '<span class="shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-violet-100 text-violet-800"><i class="fa-solid fa-droplet"></i> Resina</span>';
            var removeBtn = (i) => `<button type="button" onclick="removeSaleItem(${i})" ${saleItems.length <= 1 ? 'disabled' : ''} class="w-9 h-9 shrink-0 rounded-md text-zinc-400 hover:text-red-600 hover:bg-white disabled:opacity-30 cursor-pointer" title="Remover item" aria-label="Remover item"><i class="fa-solid fa-trash"></i></button>`;
            box.innerHTML = saleItems.map((it, i) => {
                if (i !== saleEditing) {
                    // Item salvo: resumo numa linha; toque para editar.
                    var peso = it.resinaG ? ` · ${String(it.resinaG).replace('.', ',')} g` : '';
                    return `
                <div class="flex items-center gap-2 bg-white border border-zinc-200 rounded-lg p-2.5">
                    ${matBadge(it.material)}
                    <button type="button" onclick="editSaleItem(${i})" class="flex-1 min-w-0 text-left cursor-pointer" title="Editar item">
                        <span class="block text-xs font-bold text-zinc-900 truncate">${escAttr(it.nome) || '<span class="text-red-600">(sem nome)</span>'}</span>
                        <span class="block text-[10px] text-zinc-500">${it.quantidade} × ${brlFmt(it.precoUnit)}${peso}</span>
                    </button>
                    <span class="text-xs font-bold text-zinc-800 shrink-0">${brlFmt(it.quantidade * it.precoUnit)}</span>
                    <button type="button" onclick="editSaleItem(${i})" class="w-9 h-9 shrink-0 rounded-md text-zinc-400 hover:text-black hover:bg-zinc-100 cursor-pointer" title="Editar item" aria-label="Editar item"><i class="fa-solid fa-pen"></i></button>
                    ${removeBtn(i)}
                </div>`;
                }
                var filamento = it.material === 'filamento';
                return `
                <div class="grid grid-cols-12 gap-2 items-end bg-zinc-50 border-2 border-black/80 rounded-lg p-2.5">
                    <div class="col-span-12 flex items-center justify-between gap-2">
                        <div class="flex gap-1" role="group" aria-label="Material do item">
                            <button type="button" onclick="setSaleItemMaterial(${i}, 'resina')" aria-pressed="${!filamento}" class="${tab(!filamento)}"><i class="fa-solid fa-droplet"></i> Resina</button>
                            <button type="button" onclick="setSaleItemMaterial(${i}, 'filamento')" aria-pressed="${filamento}" class="${tab(filamento)}"><i class="fa-solid fa-circle-nodes"></i> Filamento</button>
                        </div>
                        <span class="text-[10px] font-bold uppercase text-zinc-400">Item ${i + 1}</span>
                    </div>
                    <div class="col-span-12 ${filamento ? 'sm:col-span-6' : 'sm:col-span-5'}"><label class="${lbl}">Item <span id="sale-item-tag-${i}"></span></label>
                        <input type="text" list="sale-catalog" id="sale-item-nome-${i}" value="${escAttr(it.nome)}" oninput="updateSaleItem(${i}, 'nome', this.value)" placeholder="Qualquer item, ou escolha um do site" maxlength="120" autocomplete="off" class="${inp}" required></div>
                    ${filamento ? '' : `<div class="col-span-7 sm:col-span-4"><label class="${lbl}">Porte</label>
                        <select id="sale-item-porte-${i}" onchange="updateSaleItem(${i}, 'porte', this.value)" class="${inp}">
                            ${Object.entries(PORTES).map(([k, p]) => `<option value="${k}" ${k === it.porte ? 'selected' : ''}>${p.label}</option>`).join('')}
                        </select></div>
                    <div class="col-span-5 sm:col-span-3"><label class="${lbl}">Altura (mm)</label>
                        <input type="number" min="0" step="1" id="sale-item-altura-${i}" value="${it.alturaMm}" oninput="updateSaleItem(${i}, 'alturaMm', this.value)" class="${inp}"></div>`}
                    <div class="${filamento ? 'col-span-6 sm:col-span-3' : 'col-span-4 sm:col-span-3'}">${filamento
                        ? `<label class="${lbl}" title="Peso de filamento que o fatiador mostra para a peça, já com suportes">Filamento (g/peça)</label>`
                        : `<label class="${lbl}" title="Peso da miniatura sem suportes. O cálculo conta 170% desse peso para incluir os suportes. Estimado pela altura; troque pelo peso do fatiador.">Peso da mini (g)</label>`}
                        <input type="number" min="0" step="0.1" id="sale-item-resina-${i}" value="${it.resinaG}" oninput="updateSaleItem(${i}, 'resinaG', this.value)" class="${inp}"></div>
                    <div class="${filamento ? 'col-span-6 sm:col-span-3' : 'col-span-3 sm:col-span-2'}"><label class="${lbl}">Qtd</label>
                        <input type="number" min="1" step="1" value="${it.quantidade}" oninput="updateSaleItem(${i}, 'quantidade', this.value)" class="${inp}"></div>
                    <div class="col-span-6 sm:col-span-3"><label class="${lbl}">Preço un. (R$)</label>
                        <input type="number" min="0" step="0.01" id="sale-item-preco-${i}" value="${it.precoUnit}" oninput="updateSaleItem(${i}, 'precoUnit', this.value)" class="${inp}" title="Valor final, já com descontos"></div>
                    <div class="col-span-6 sm:col-span-3"><label class="${lbl}" title="Pintura, caixa especial ou outro custo por peça">Extra/peça (R$)</label>
                        <input type="number" min="0" step="0.01" value="${it.extra}" oninput="updateSaleItem(${i}, 'extra', this.value)" class="${inp}"></div>
                    <div class="col-span-12 flex items-center justify-end gap-2 pt-1">
                        ${removeBtn(i)}
                        <button type="button" onclick="saveSaleItem()" class="px-4 py-2 rounded-lg bg-black text-[#EBE3CB] text-[11px] font-bold uppercase tracking-wider cursor-pointer"><i class="fa-solid fa-check text-amber-500"></i> Salvar item</button>
                    </div>
                </div>`;
            }).join('');
            // Custo por kg só aparece para os materiais que estão no pedido.
            var temResina = saleItems.some(it => it.material !== 'filamento');
            var temFil = saleItems.some(it => it.material === 'filamento');
            document.getElementById('sale-cost-wrap-resinaKg')?.classList.toggle('hidden', !temResina);
            document.getElementById('sale-cost-wrap-filamentoKg')?.classList.toggle('hidden', !temFil);
            saleItems.forEach((_, i) => checkSaleItemName(i));
        }

        function updateSaleItem(i, field, value) {
            var it = saleItems[i];
            if (!it) return;
            if (field === 'nome' || field === 'porte') it[field] = value;
            else it[field] = parseFloat(value) || 0;

            if (field === 'nome') {
                checkSaleItemName(i);
                // Peça escolhida da lista: preenche preço, altura, porte e resina estimada.
                var entry = findCatalogEntry(value);
                if (entry && entry.name !== it.produtoNome) {
                    it.produtoNome = entry.name;
                    if (entry.price) it.precoUnit = Number(entry.price);
                    var h = Number((String(entry.description).match(/Altura aproximada:\s*(\d+)/) || [])[1]) || it.alturaMm;
                    if (it.material !== 'filamento') {
                        it.alturaMm = h;
                        it.porte = porteFromAltura(h);
                        if (!it.resinaManual) it.resinaG = estimateResinG(h);
                    }
                    var set = (id, v) => { var el = document.getElementById(id); if (el) el.value = v; };
                    set('sale-item-altura-' + i, it.alturaMm);
                    set('sale-item-porte-' + i, it.porte);
                    set('sale-item-preco-' + i, it.precoUnit);
                    set('sale-item-resina-' + i, it.resinaG);
                }
            }

            if (field === 'porte') {
                // Porte novo: altura padrão do porte e, se a resina não foi digitada, nova estimativa.
                it.alturaMm = PORTES[value].altura;
                var altEl = document.getElementById('sale-item-altura-' + i);
                if (altEl) altEl.value = it.alturaMm;
            }
            if (field === 'resinaG') it.resinaManual = true;
            if ((field === 'porte' || field === 'alturaMm') && !it.resinaManual) {
                it.resinaG = estimateResinG(it.alturaMm);
                var resEl = document.getElementById('sale-item-resina-' + i);
                if (resEl) resEl.value = it.resinaG;
            }
            updateSaleSummary();
        }

        function onSalePecasInput() { salePecasEdited = true; updateSaleSummary(); }

        function updateSaleSummary() {
            var pecasDoPedido = saleItems.reduce((s, it) => s + Math.max(1, Math.round(it.quantidade || 1)), 0);
            var pecasEl = document.getElementById('sale-cost-pecasNasImpressoes');
            // Sem edição manual, a mesa tem só as peças deste pedido; nunca menos que elas.
            if (pecasEl && (!salePecasEdited || (parseFloat(pecasEl.value) || 0) < pecasDoPedido)) pecasEl.value = pecasDoPedido;

            var { items, costs } = sanitizeOrder(saleItems, readSaleCosts());
            var r = computeOrder(items, costs);
            var row = (label, v, cls) => `<div class="flex justify-between ${cls || ''}"><span>${label}</span><span>${brlFmt(v)}</span></div>`;
            document.getElementById('sale-summary').innerHTML = `
                ${row(`Receita (${r.pecas} ${r.pecas === 1 ? 'peça' : 'peças'})`, r.receita, 'font-bold text-black')}
                <div class="border-t border-zinc-200 my-1.5"></div>
                ${r.custos.resina || saleItems.some(it => it.material !== 'filamento') ? row('Resina (170% do peso, com suportes)', r.custos.resina) : ''}
                ${r.custos.filamento || saleItems.some(it => it.material === 'filamento') ? row('Filamento', r.custos.filamento) : ''}
                ${row('Energia', r.custos.impressao)}
                ${row('Trabalho (impressão + acabamento)', r.custos.trabalhoPecas)}
                ${r.custos.extras ? row('Extras (pintura etc.)', r.custos.extras) : ''}
                ${row('Embalagem', r.custos.embalagem)}
                ${row('Frete pago por você', r.custos.frete)}
                ${row('Custo total', r.custoTotal, 'font-bold text-zinc-800 border-t border-zinc-200 pt-1.5 mt-1.5')}
                <div class="flex justify-between items-baseline mt-2 text-sm font-black ${r.lucro >= 0 ? 'text-emerald-700' : 'text-red-600'}">
                    <span>Lucro do pedido</span><span>${brlFmt(r.lucro)} <span class="text-[11px] font-bold">(${Math.round(r.margem * 100)}%)</span></span>
                </div>`;
            var hint = document.getElementById('sale-frete-hint');
            if (hint) hint.classList.toggle('hidden', !r.freteGratis);
        }

        document.getElementById('form-sale-modal').addEventListener('submit', async (e) => {
            e.preventDefault();
            var cliente = document.getElementById('modal-sale-client').value.trim();
            var telefone = document.getElementById('modal-sale-phone').value.trim();
            var canal = document.getElementById('modal-sale-canal').value;
            if (saleMode === 'simples') {
                var simples = readSimpleSale();
                if (!simples.item) { alert('Informe o item vendido.'); document.getElementById('sale-item-nome-simple')?.focus(); return; }
                if (!(simples.valor > 0)) { alert('Informe o valor da venda.'); document.getElementById('sale-simple-valor')?.focus(); return; }
                var sbtn = e.submitter;
                try {
                    if (sbtn) sbtn.disabled = true;
                    var sres = await fetch('/api/admin/finance', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                        body: JSON.stringify({ action: 'venda', cliente, telefone, simples: { canal, ...simples } })
                    });
                    if (sres.status === 401) { logout(); return; }
                    var sdata = await sres.json().catch(() => ({}));
                    if (!sres.ok) { alert(`Erro ao registrar venda: ${sdata.error || 'erro ' + sres.status}`); return; }
                    alert(`Venda para "${cliente}" registrada.\n\nReceita: ${brlFmt(sdata.valor)}\nCusto: ${brlFmt(sdata.custo_total)}\nLucro: ${brlFmt(sdata.lucro)}${sdata.clienteNovo ? '\n\nCliente cadastrado em Clientes (complete o endereço por lá).' : ''}`);
                    closeSaleModal();
                    loadDashboardData();
                    if (!document.getElementById('sec-fin')?.classList.contains('hidden')) loadFinance();
                } catch (err) { alert('Erro de conexão ao registrar venda'); }
                finally { if (sbtn) sbtn.disabled = false; }
                return;
            }
            // Item ainda aberto vem junto, desde que tenha nome.
            if (!saveSaleItem()) return;
            var invalid = saleItems.findIndex(it => !String(it.nome || '').trim());
            if (invalid >= 0) {
                editSaleItem(invalid);
                alert('Dê um nome para cada item.');
                document.getElementById('sale-item-nome-' + invalid)?.focus();
                return;
            }
            var custos = readSaleCosts();
            var btn = e.submitter;
            try {
                // Guarda os custos que costumam se repetir para a próxima venda.
                var keep = {}; SALE_SAVED_COSTS.forEach(k => { keep[k] = custos[k]; });
                try { localStorage.setItem(SALE_COSTS_KEY + '-v3', JSON.stringify(keep)); } catch (err) {}

                if (btn) btn.disabled = true;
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
            finally { if (btn) btn.disabled = false; }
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
(window as any).addSaleItem = addSaleItem;
(window as any).removeSaleItem = removeSaleItem;
(window as any).updateSaleItem = updateSaleItem;
(window as any).setSaleItemMaterial = setSaleItemMaterial;
(window as any).saveSaleItem = saveSaleItem;
(window as any).editSaleItem = editSaleItem;
(window as any).setSaleMode = setSaleMode;
(window as any).updateSimpleSaleSummary = updateSimpleSaleSummary;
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

    <!-- MODAL 1: REGISTRAR VENDA A PARTIR DO CARD DE PRODUTO -->
    <div id="modal-sale" class="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 hidden">
        <div class="bg-white p-5 sm:p-6 rounded-2xl shadow-2xl max-w-3xl w-full border border-black/10 max-h-[92vh] overflow-y-auto">
            <div class="flex justify-between items-center mb-4 pb-2 border-b border-zinc-200">
                <div class="flex items-center gap-2">
                    <div class="w-8 h-8 rounded-lg bg-black text-amber-500 flex items-center justify-center text-sm">
                        <i class="fa-solid fa-cart-shopping text-amber-500"></i>
                    </div>
                    <h3 class="font-title text-xl text-black">Registrar Venda</h3>
                </div>
                <button type="button" onclick="closeSaleModal()" class="text-zinc-400 hover:text-black text-lg p-1 cursor-pointer" aria-label="Fechar">&times;</button>
            </div>
            <form id="form-sale-modal" class="space-y-4 text-left">
                <datalist id="sale-catalog"></datalist>
                <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div class="sm:col-span-2">
                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Nome do Cliente *</label>
                        <input type="text" id="modal-sale-client" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" placeholder="Ex: Carlos Santos" required>
                    </div>
                    <div>
                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-1" title="Opcional. Vai junto para o cadastro do cliente.">Telefone</label>
                        <input type="tel" id="modal-sale-phone" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" placeholder="(27) 99999-9999">
                    </div>
                    <div>
                        <label class="block text-xs font-bold uppercase text-zinc-600 mb-1">Canal</label>
                        <select id="modal-sale-canal" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none">
                            <option value="Site">Site / WhatsApp</option>
                            <option value="Mercado Livre">Mercado Livre</option>
                            <option value="Presencial">Presencial / Feira</option>
                            <option value="Outro">Outro</option>
                        </select>
                    </div>
                </div>

                <div class="flex gap-1" role="tablist" aria-label="Tipo de registro">
                    <button type="button" role="tab" id="sale-mode-completa" onclick="setSaleMode('completa')" class="px-3 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wider cursor-pointer border"><i class="fa-solid fa-print"></i> Venda de impressão</button>
                    <button type="button" role="tab" id="sale-mode-simples" onclick="setSaleMode('simples')" class="px-3 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wider cursor-pointer border"><i class="fa-solid fa-bolt"></i> Venda simplificada</button>
                </div>

                <fieldset id="sale-simple" class="space-y-3 min-w-0" disabled hidden>
                    <p class="text-[10px] text-zinc-500 -mt-1">Para o que não é impressão: escudo do mestre, MDF, encomendas e o que não está no site.</p>
                    <div>
                        <label for="sale-item-nome-simple" class="block text-xs font-bold uppercase text-zinc-600 mb-1">Item vendido * <span id="sale-item-tag-simple"></span></label>
                        <input type="text" list="sale-catalog" id="sale-item-nome-simple" oninput="checkSaleItemName('simple')" maxlength="120" autocomplete="off" placeholder="Qualquer item, ou escolha um do site" class="w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" required>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <label class="block text-xs font-bold uppercase text-zinc-600">Valor da venda (R$) *
                            <input type="number" min="0.01" step="0.01" id="sale-simple-valor" oninput="updateSimpleSaleSummary()" class="mt-1 w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" placeholder="0,00" required></label>
                        <label class="block text-xs font-bold uppercase text-zinc-600">Custo de fabricação (R$)
                            <input type="number" min="0" step="0.01" id="sale-simple-custo" oninput="updateSimpleSaleSummary()" class="mt-1 w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" placeholder="0,00"></label>
                        <label class="block text-xs font-bold uppercase text-zinc-600">Frete (R$)
                            <input type="number" min="0" step="0.01" id="sale-simple-frete" oninput="updateSimpleSaleSummary()" class="mt-1 w-full p-2.5 bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-lg text-xs font-semibold focus:border-black focus:outline-none" placeholder="0,00"></label>
                    </div>
                    <div id="sale-simple-summary" class="bg-zinc-50 border border-zinc-200 rounded-xl p-4 text-xs text-zinc-600 space-y-1"></div>
                </fieldset>

                <fieldset id="sale-full" class="space-y-4 min-w-0">
                <div>
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-xs font-bold uppercase text-zinc-600">Itens do pedido</span>
                        <button type="button" onclick="addSaleItem()" class="text-[11px] font-bold uppercase text-amber-700 hover:text-amber-900 cursor-pointer"><i class="fa-solid fa-plus"></i> Adicionar item</button>
                    </div>
                    <div id="sale-items" class="space-y-2"></div>
                    <p id="sale-items-hint" class="text-[10px] text-zinc-500 mt-1">Monte um item, toque em <b>Salvar item</b> e depois em <b>Adicionar item</b> para o próximo; cada item pode ser de resina ou de filamento. Qualquer nome vale; os produtos do site aparecem como sugestão. Resina: peso da mini sem suportes (o cálculo conta 170%). Filamento: peso que o fatiador mostra. O preço un. é o valor final, já com descontos.</p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="space-y-3">
                        <div>
                            <span class="block text-xs font-bold uppercase text-zinc-600 mb-1">Impressão</span>
                            <div class="grid grid-cols-2 gap-2">
                                <label class="text-[10px] font-bold uppercase text-zinc-500">Impressões usadas
                                    <input type="number" min="1" step="1" id="sale-cost-impressoes" oninput="updateSaleSummary()" class="mt-0.5 w-full p-2 bg-zinc-50 border border-zinc-300 rounded-md text-xs font-semibold text-zinc-900 focus:border-black focus:outline-none"></label>
                                <label class="text-[10px] font-bold uppercase text-zinc-500" title="Inclua peças de outros pedidos que foram na mesma mesa: a energia da impressão é dividida entre elas">Peças nessas impressões
                                    <input type="number" min="1" step="1" id="sale-cost-pecasNasImpressoes" oninput="onSalePecasInput()" class="mt-0.5 w-full p-2 bg-zinc-50 border border-zinc-300 rounded-md text-xs font-semibold text-zinc-900 focus:border-black focus:outline-none"></label>
                            </div>
                            <p class="text-[10px] text-zinc-500 mt-1">Imprimiu junto com outros pedidos? Some todas as peças da mesa para dividir a energia.</p>
                        </div>
                        <div>
                            <span class="block text-xs font-bold uppercase text-zinc-600 mb-1">Custos</span>
                            <div class="grid grid-cols-2 gap-2">
                                <label id="sale-cost-wrap-resinaKg" class="text-[10px] font-bold uppercase text-zinc-500">Resina (R$/kg)
                                    <input type="number" min="0" step="0.01" id="sale-cost-resinaKg" oninput="updateSaleSummary()" class="mt-0.5 w-full p-2 bg-zinc-50 border border-zinc-300 rounded-md text-xs font-semibold text-zinc-900 focus:border-black focus:outline-none"></label>
                                <label id="sale-cost-wrap-filamentoKg" class="hidden text-[10px] font-bold uppercase text-zinc-500">Filamento (R$/kg)
                                    <input type="number" min="0" step="0.01" id="sale-cost-filamentoKg" oninput="updateSaleSummary()" class="mt-0.5 w-full p-2 bg-zinc-50 border border-zinc-300 rounded-md text-xs font-semibold text-zinc-900 focus:border-black focus:outline-none"></label>
                                <label class="text-[10px] font-bold uppercase text-zinc-500">Embalagem (R$/pedido)
                                    <input type="number" min="0" step="0.01" id="sale-cost-embalagem" oninput="updateSaleSummary()" class="mt-0.5 w-full p-2 bg-zinc-50 border border-zinc-300 rounded-md text-xs font-semibold text-zinc-900 focus:border-black focus:outline-none"></label>
                                <label class="text-[10px] font-bold uppercase text-zinc-500">Energia (R$/impressão)
                                    <input type="number" min="0" step="0.01" id="sale-cost-energiaPorImpressao" oninput="updateSaleSummary()" class="mt-0.5 w-full p-2 bg-zinc-50 border border-zinc-300 rounded-md text-xs font-semibold text-zinc-900 focus:border-black focus:outline-none"></label>
                                <label class="text-[10px] font-bold uppercase text-zinc-500" title="Impressão e acabamento somados, por peça">Trabalho (R$/peça)
                                    <input type="number" min="0" step="0.01" id="sale-cost-trabalhoPorPeca" oninput="updateSaleSummary()" class="mt-0.5 w-full p-2 bg-zinc-50 border border-zinc-300 rounded-md text-xs font-semibold text-zinc-900 focus:border-black focus:outline-none"></label>
                                <label class="text-[10px] font-bold uppercase text-zinc-500">Frete pago por você (R$)
                                    <input type="number" min="0" step="0.01" id="sale-cost-frete" oninput="updateSaleSummary()" class="mt-0.5 w-full p-2 bg-zinc-50 border border-zinc-300 rounded-md text-xs font-semibold text-zinc-900 focus:border-black focus:outline-none"></label>
                            </div>
                            <p id="sale-frete-hint" class="hidden text-[10px] font-bold text-amber-700 mt-1"><i class="fa-solid fa-truck"></i> Pedido a partir de R$ 149: frete grátis, o envio é por sua conta. Preencha o frete pago.</p>
                        </div>
                    </div>
                    <div class="bg-zinc-50 border border-zinc-200 rounded-xl p-4 text-xs text-zinc-600 self-start">
                        <span class="block text-xs font-bold uppercase text-zinc-600 mb-2">Resumo do pedido</span>
                        <div id="sale-summary" class="space-y-1"></div>
                    </div>
                </div>
                </fieldset>

                <div class="flex gap-2 pt-2">
                    <button type="button" onclick="closeSaleModal()" class="flex-1 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 font-bold uppercase py-2.5 rounded-lg text-xs cursor-pointer">Cancelar</button>
                    <button type="submit" class="flex-1 bg-black hover:bg-zinc-800 text-[#EBE3CB] font-bold uppercase py-2.5 rounded-lg text-xs flex items-center justify-center gap-1 cursor-pointer">
                        <i class="fa-solid fa-check text-amber-500"></i> Salvar Venda
                    </button>
                </div>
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
