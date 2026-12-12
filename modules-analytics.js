/* ============================================================================
   PURCHASE, INVENTORY & SALE MODULE RENDERERS + TABLE SORTING
   ============================================================================ */
function switchModuleTab(tab) {
    activeModuleTab = tab;
    openMultiSelectKey = null;

    if (tab === "purchase") {
        tableSortState = { left: { key: "date", dir: "desc" }, right: { key: "costTotal", dir: "desc" } };
    } else if (tab === "inventory") {
        tableSortState = { left: { key: "aging", dir: "desc" }, right: { key: "valuation", dir: "desc" } };
    } else if (tab === "sale") {
        tableSortState = { left: { key: "date", dir: "desc" }, right: { key: "netSales", dir: "desc" } };
    }

    ["purchase", "inventory", "sale", "quotation"].forEach(t => {
        const btn = document.getElementById(`tabBtn-${t}`);
        if (!btn) return;
        btn.className = t === tab
            ? "px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer bg-pbi-cyan text-slate-950 shadow"
            : "px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer text-slate-400 hover:text-white";
    });

    const slicerSec = document.getElementById("slicerBarSection");
    const analyticsSec = document.getElementById("analyticsWorkspace");
    const quoteSec = document.getElementById("quotationWorkspace");
    const invControls = document.getElementById("inventoryFilterControls");

    // Keep global multi-select filter bar visible on ALL tabs including Quotation
    slicerSec.classList.remove("hidden");

    if (tab === "quotation") {
        document.getElementById("compareControlBar").classList.add("hidden");
        invControls.classList.add("hidden");
        invControls.classList.remove("flex");
        analyticsSec.classList.add("hidden");
        quoteSec.classList.remove("hidden");
        renderMultiSelectBar();
        renderQuoteCatalogList();
        renderQuotationLinesTable();
        return;
    }

    analyticsSec.classList.remove("hidden");
    quoteSec.classList.add("hidden");
    if (compareState.enabled) {
        document.getElementById("compareControlBar").classList.remove("hidden");
    }

    if (tab === "inventory") {
        invControls.classList.remove("hidden");
        invControls.classList.add("flex");
    } else {
        invControls.classList.add("hidden");
        invControls.classList.remove("flex");
    }

    const custRankBtn = document.getElementById("rankBtn-customer");
    if (custRankBtn) {
        if (tab === "sale") {
            custRankBtn.classList.remove("hidden");
        } else {
            custRankBtn.classList.add("hidden");
            if (topRankDimension === "customer") topRankDimension = "size";
        }
    }

    renderMultiSelectBar();
    renderAll();
}

function setTopRankDim(dim) {
    topRankDimension = dim;
    ["size", "ah", "code", "customer"].forEach(d => {
        const btn = document.getElementById(`rankBtn-${d}`);
        if (!btn) return;
        btn.className = d === dim
            ? "px-2 py-0.5 rounded bg-pbi-cyan text-slate-950 cursor-pointer"
            : "px-2 py-0.5 rounded text-slate-400 hover:text-white cursor-pointer";
    });
    renderAll();
}

function onLedgerSearchInput(val) {
    ledgerSearchTerm = val;
    updateClearAllButtonBadge();
    renderAll();
}

function sortRows(rows, colKey, dir) {
    const mult = dir === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
        const va = a[colKey];
        const vb = b[colKey];
        if (typeof va === "number" && typeof vb === "number") return (va - vb) * mult;
        return String(va ?? "").localeCompare(String(vb ?? ""), undefined, { numeric: true }) * mult;
    });
}

function toggleTableSort(side, colKey) {
    const st = tableSortState[side];
    if (st.key === colKey) {
        st.dir = st.dir === "asc" ? "desc" : "asc";
    } else {
        st.key = colKey;
        st.dir = "desc";
    }
    renderAll();
}

function renderSortHeader(side, colKey, label, align = "left") {
    const st = tableSortState[side];
    const isSorted = st.key === colKey;
    const arrow = isSorted ? (st.dir === "asc" ? " ▲" : " ▼") : "";
    const alignClass = align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left";
    return `<th onclick="toggleTableSort('${side}', '${colKey}')" class="py-2 px-2.5 ${alignClass} cursor-pointer hover:text-white select-none transition ${isSorted ? "text-pbi-cyan" : ""}">${label}${arrow}</th>`;
}

function renderAll() {
    if (activeModuleTab === "purchase") renderPurchaseModule();
    else if (activeModuleTab === "inventory") renderInventoryModule();
    else if (activeModuleTab === "sale") renderSaleModule();
    else if (activeModuleTab === "quotation") renderQuoteCatalogList();
}

function buildKpiCardHtml({ title, value, subtext, accent = "cyan", formula = "", compareBadge = "" }) {
    const borderMap = {
        cyan: "border-l-pbi-cyan",
        amber: "border-l-pbi-amber",
        emerald: "border-l-pbi-emerald",
        rose: "border-l-pbi-rose",
        violet: "border-l-pbi-violet"
    };
    const formulaHtml = formula ? `
        <span class="formula-tip text-slate-500 hover:text-pbi-cyan cursor-help ml-1">
            <i class="fa-solid fa-circle-question text-[11px]"></i>
            <span class="formula-box">${escapeHtml(formula)}</span>
        </span>
    ` : "";

    return `
        <div class="rounded-xl bg-pbi-card border border-pbi-border border-l-4 ${borderMap[accent] || "border-l-pbi-cyan"} px-3 py-2.5 flex flex-col justify-between shadow">
            <div class="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <span class="truncate">${escapeHtml(title)}${formulaHtml}</span>
                ${compareBadge}
            </div>
            <div class="text-base sm:text-lg font-extrabold text-white mt-1 tabular-nums truncate">${value}</div>
            <div class="text-[10px] text-slate-400 mt-0.5 truncate">${subtext}</div>
        </div>
    `;
}

function formatVarianceBadge(valA, valB) {
    if (!compareState.enabled) return "";
    if (valB === 0) return `<span class="px-1.5 py-0.5 rounded bg-slate-800 text-[9px] text-slate-300">N/A</span>`;
    const pct = ((valA - valB) / Math.abs(valB)) * 100;
    const isPos = pct >= 0;
    const cls = isPos ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300";
    return `<span class="px-1.5 py-0.5 rounded ${cls} text-[9px] font-extrabold tabular-nums">${isPos ? "▲" : "▼"} ${Math.abs(pct).toFixed(1)}%</span>`;
}

/* --- 1. PURCHASE MODULE --- */
function renderPurchaseModule() {
    const rows = filterRecords(purchaseRows, { isolatedCompare: true });
    const rowsA = compareState.enabled ? filterRecords(purchaseRows, { compareTarget: compareState.targetA }) : rows;
    const rowsB = compareState.enabled ? filterRecords(purchaseRows, { compareTarget: compareState.targetB }) : [];

    const calc = (list) => {
        const totalCost = list.reduce((s, r) => s + r.costTotal, 0);
        const units = list.reduce((s, r) => s + r.qty, 0);
        const expRetail = list.reduce((s, r) => s + r.saleValue, 0);
        const soldUnits = list.reduce((s, r) => s + r.soldQty, 0);
        const expGP = expRetail - totalCost;
        const expMarginPct = expRetail > 0 ? (expGP / expRetail) * 100 : 0;
        const sellThrough = units > 0 ? (soldUnits / units) * 100 : 0;
        return { totalCost, units, expRetail, expGP, expMarginPct, sellThrough };
    };

    const mA = calc(rowsA);
    const mB = compareState.enabled ? calc(rowsB) : null;

    document.getElementById("kpiCardsGrid").innerHTML = [
        buildKpiCardHtml({ title: "Total Purchase Cost", value: formatCompactMMK(mA.totalCost), subtext: compareState.enabled ? `${compareState.targetA} vs ${compareState.targetB}: ${formatCompactMMK(mB.totalCost)}` : `${rowsA.length} Receiving Batches`, accent: "amber", compareBadge: compareState.enabled ? formatVarianceBadge(mA.totalCost, mB.totalCost) : "" }),
        buildKpiCardHtml({ title: "Units Purchased", value: `${mA.units.toLocaleString()} Units`, subtext: compareState.enabled ? `Baseline (${compareState.targetB}): ${mB.units.toLocaleString()} Units` : `Avg Unit Cost: ${formatCompactMMK(mA.units > 0 ? mA.totalCost / mA.units : 0)}`, accent: "cyan", compareBadge: compareState.enabled ? formatVarianceBadge(mA.units, mB.units) : "" }),
        buildKpiCardHtml({ title: "Expected Retail Value", value: formatCompactMMK(mA.expRetail), subtext: compareState.enabled ? `Baseline (${compareState.targetB}): ${formatCompactMMK(mB.expRetail)}` : `Projected Gross Profit: ${formatCompactMMK(mA.expGP)}`, accent: "emerald", formula: "Sum of 'Sale Value' column from PURCHASE & INVENTORY (falls back to Quantity × PRODUCT Unit Price).", compareBadge: compareState.enabled ? formatVarianceBadge(mA.expRetail, mB.expRetail) : "" }),
        buildKpiCardHtml({ title: "Expected Margin %", value: `${mA.expMarginPct.toFixed(1)}%`, subtext: compareState.enabled ? `Baseline (${compareState.targetB}): ${mB.expMarginPct.toFixed(1)}%` : `Margin = (Retail - Cost) / Retail`, accent: "violet", formula: "Expected Margin % = ((Expected Retail Value - Total Purchase Cost) ÷ Expected Retail Value) × 100.", compareBadge: compareState.enabled ? formatVarianceBadge(mA.expMarginPct, mB.expMarginPct) : "" }),
        buildKpiCardHtml({ title: "Batch Sell-Through %", value: `${mA.sellThrough.toFixed(1)}%`, subtext: compareState.enabled ? `Baseline (${compareState.targetB}): ${mB.sellThrough.toFixed(1)}%` : `Depletion rate of received stock`, accent: "cyan", compareBadge: compareState.enabled ? formatVarianceBadge(mA.sellThrough, mB.sellThrough) : "" })
    ].join("");

    const targetSuffix = compareState.enabled ? ` (${compareState.targetA})` : "";
    document.getElementById("leftChartTitle").innerHTML = `<span class="w-1.5 h-3.5 rounded-full bg-pbi-amber"></span>${compareState.enabled ? `Purchase Cost Comparison (${compareState.targetA} vs ${compareState.targetB})` : "Monthly Purchase Cost & Retail Value"}`;
    document.getElementById("leftChartSubtitle").textContent = "Apr–Mar Fiscal Progression (MMK)";
    renderFiscalComboChart(rowsA, rowsB, r => r.costTotal, r => r.saleValue, "Purchase Cost", "Expected Retail", "#F59E0B", "#06B6D4");

    document.getElementById("midChartTitle").innerHTML = `<span class="w-1.5 h-3.5 rounded-full bg-pbi-cyan"></span>Top Purchase Cost by ${topRankDimension.toUpperCase()}${targetSuffix}`;
    renderTopHorizontalBarChart(rowsA, r => r.costTotal, "#F59E0B");

    document.getElementById("rightChartTitle").innerHTML = `<span class="w-1.5 h-3.5 rounded-full bg-pbi-emerald"></span>Purchase Cost by Brand${targetSuffix}`;
    renderBrandDonutChart(rowsA, r => r.costTotal);

    document.getElementById("leftTableTitle").innerHTML = `<i class="fa-solid fa-cart-flatbed text-amber-400"></i>Purchase Receiving Ledger`;
    document.getElementById("leftTableHead").innerHTML = `<tr>
        ${renderSortHeader("left", "date", "Date / PO")}
        ${renderSortHeader("left", "code", "Code")}
        ${renderSortHeader("left", "description", "Product Description")}
        ${renderSortHeader("left", "size", "Size / Ah")}
        ${renderSortHeader("left", "qty", "Qty", "right")}
        ${renderSortHeader("left", "costTotal", "Cost Total", "right")}
        ${renderSortHeader("left", "saleValue", "Exp. Retail", "right")}
    </tr>`;

    const sortedLeft = sortRows(rows, tableSortState.left.key, tableSortState.left.dir);
    document.getElementById("leftTableBody").innerHTML = sortedLeft.map(r => `
        <tr data-key="productCode" data-val="${escapeHtml(r.code)}" onclick="toggleCrossFilter(this.dataset.key, this.dataset.val)" class="hover:bg-slate-800/60 cursor-pointer transition">
            <td class="py-1.5 px-2.5 whitespace-nowrap"><div class="font-bold text-slate-200">${escapeHtml(r.poNo)}</div><div class="text-[10px] text-slate-400">${escapeHtml(r.date)}</div></td>
            <td class="py-1.5 px-2.5 font-mono text-cyan-300 font-semibold whitespace-nowrap">${escapeHtml(r.code)}</td>
            <td class="py-1.5 px-2.5 text-slate-200 max-w-[210px] truncate" title="${escapeHtml(r.description)}">${escapeHtml(r.description)}</td>
            <td class="py-1.5 px-2.5 whitespace-nowrap text-slate-300">${escapeHtml(r.brand)} &bull; ${escapeHtml(r.size)} (${escapeHtml(r.ah)}Ah)</td>
            <td class="py-1.5 px-2.5 text-right font-bold text-white tabular-nums">${r.qty.toLocaleString()}</td>
            <td class="py-1.5 px-2.5 text-right font-semibold text-amber-300 tabular-nums">${Math.round(r.costTotal).toLocaleString()}</td>
            <td class="py-1.5 px-2.5 text-right font-semibold text-emerald-300 tabular-nums">${Math.round(r.saleValue).toLocaleString()}</td>
        </tr>
    `).join("") || `<tr><td colspan="7" class="py-6 text-center text-slate-500">No purchase records match active filters</td></tr>`;

    const poMap = new Map();
    rows.forEach(r => {
        if (!poMap.has(r.poNo)) poMap.set(r.poNo, { poNo: r.poNo, date: r.date, units: 0, costTotal: 0 });
        const item = poMap.get(r.poNo);
        item.units += r.qty;
        item.costTotal += r.costTotal;
    });
    const poList = sortRows(Array.from(poMap.values()), tableSortState.right.key, tableSortState.right.dir);
    document.getElementById("rightTableTitle").innerHTML = `<i class="fa-solid fa-file-contract text-pbi-cyan"></i>Purchase Order Summary`;
    document.getElementById("rightTableBadge").textContent = `${poList.length} POs`;
    document.getElementById("rightTableHead").innerHTML = `<tr>
        ${renderSortHeader("right", "poNo", "PO No.")}
        ${renderSortHeader("right", "units", "Units", "right")}
        ${renderSortHeader("right", "costTotal", "Total Cost", "right")}
    </tr>`;
    document.getElementById("rightTableBody").innerHTML = poList.map(p => `
        <tr data-key="poNo" data-val="${escapeHtml(p.poNo)}" onclick="toggleCrossFilter(this.dataset.key, this.dataset.val)" class="hover:bg-slate-800/60 cursor-pointer transition">
            <td class="py-1.5 px-2.5"><div class="font-bold text-white">${escapeHtml(p.poNo)}</div><div class="text-[10px] text-slate-400">${escapeHtml(p.date)}</div></td>
            <td class="py-1.5 px-2.5 text-right font-semibold text-slate-200 tabular-nums">${p.units.toLocaleString()}</td>
            <td class="py-1.5 px-2.5 text-right font-bold text-amber-300 tabular-nums">${formatCompactMMK(p.costTotal)}</td>
        </tr>
    `).join("");
}

/* --- 2. INVENTORY MODULE --- */
function renderInventoryModule() {
    let rows = filterRecords(inventoryRows, { ignorePeriod: !invRespectPeriod, isolatedCompare: true });
    if (invActiveOnly) rows = rows.filter(r => r.balQty > 0);

    const salesFiltered = filterRecords(saleRows, { isolatedCompare: true });
    const totalSalesCogs = salesFiltered.reduce((s, r) => s + r.totalCogs, 0);

    const calc = (list, cogsForTurnover) => {
        const valuation = list.reduce((s, r) => s + r.valuation, 0);
        const balUnits = list.reduce((s, r) => s + r.balQty, 0);
        const potentialRetail = list.reduce((s, r) => s + r.potentialRetail, 0);
        const unrealizedGP = potentialRetail - valuation;
        const oldStockVal = list.filter(r => r.aging > 12).reduce((s, r) => s + r.valuation, 0);
        const oldStockUnits = list.filter(r => r.aging > 12).reduce((s, r) => s + r.balQty, 0);
        const turnover = valuation > 0 ? (cogsForTurnover / valuation) : 0;
        const doh = turnover > 0 ? Math.round(365 / turnover) : 0;
        return { valuation, balUnits, potentialRetail, unrealizedGP, oldStockVal, oldStockUnits, turnover, doh };
    };

    const rowsA = compareState.enabled ? rows.filter(r => matchesCompareTarget(r, compareState.targetA)) : rows;
    const rowsB = compareState.enabled ? rows.filter(r => matchesCompareTarget(r, compareState.targetB)) : [];
    const cogsA = compareState.enabled ? salesFiltered.filter(r => matchesCompareTarget(r, compareState.targetA)).reduce((s, r) => s + r.totalCogs, 0) : totalSalesCogs;
    const cogsB = compareState.enabled ? salesFiltered.filter(r => matchesCompareTarget(r, compareState.targetB)).reduce((s, r) => s + r.totalCogs, 0) : 0;

    const mA = calc(rowsA, cogsA);
    const mB = compareState.enabled ? calc(rowsB, cogsB) : null;

    document.getElementById("kpiCardsGrid").innerHTML = [
        buildKpiCardHtml({ title: "FIFO Stock Valuation", value: formatCompactMMK(mA.valuation), subtext: compareState.enabled ? `Baseline (${compareState.targetB}): ${formatCompactMMK(mB.valuation)}` : `${rowsA.length} Active FIFO Batches`, accent: "emerald", compareBadge: compareState.enabled ? formatVarianceBadge(mA.valuation, mB.valuation) : "" }),
        buildKpiCardHtml({ title: "Balance Units", value: `${mA.balUnits.toLocaleString()} Units`, subtext: compareState.enabled ? `Baseline (${compareState.targetB}): ${mB.balUnits.toLocaleString()} Units` : `Potential Retail: ${formatCompactMMK(mA.potentialRetail)}`, accent: "cyan", compareBadge: compareState.enabled ? formatVarianceBadge(mA.balUnits, mB.balUnits) : "" }),
        buildKpiCardHtml({ title: "Unrealized Gross Profit", value: formatCompactMMK(mA.unrealizedGP), subtext: compareState.enabled ? `Baseline (${compareState.targetB}): ${formatCompactMMK(mB.unrealizedGP)}` : `Potential Retail minus FIFO Cost`, accent: "violet", formula: "Unrealized GP = (Balance Qty × PRODUCT Unit Price) - Current FIFO Stock Valuation.", compareBadge: compareState.enabled ? formatVarianceBadge(mA.unrealizedGP, mB.unrealizedGP) : "" }),
        buildKpiCardHtml({ title: "Inventory Turnover Rate", value: `${mA.turnover.toFixed(2)}x`, subtext: mA.turnover > 0 ? `Days on Hand (DOH): ${mA.doh} Days` : "No COGS recorded in period", accent: "amber", formula: "Inventory Turnover = Total Sales COGS ÷ Current FIFO Stock Valuation. Days on Hand (DOH) = 365 ÷ Turnover Rate.", compareBadge: compareState.enabled ? formatVarianceBadge(mA.turnover, mB.turnover) : "" }),
        buildKpiCardHtml({ title: "Aging Risk (>12 Months)", value: formatCompactMMK(mA.oldStockVal), subtext: `${mA.oldStockUnits.toLocaleString()} Units over 12 months old`, accent: "rose", compareBadge: compareState.enabled ? formatVarianceBadge(mA.oldStockVal, mB.oldStockVal) : "" })
    ].join("");

    const targetSuffix = compareState.enabled ? ` (${compareState.targetA})` : "";
    document.getElementById("leftChartTitle").innerHTML = `<span class="w-1.5 h-3.5 rounded-full bg-pbi-emerald"></span>${compareState.enabled ? `Stock Aging Comparison (${compareState.targetA} vs ${compareState.targetB})` : "FIFO Stock Valuation by Aging Bucket"}`;
    document.getElementById("leftChartSubtitle").textContent = "Click aging bucket bar to filter batches";
    renderAgingBucketChart(rowsA, rowsB);

    document.getElementById("midChartTitle").innerHTML = `<span class="w-1.5 h-3.5 rounded-full bg-pbi-cyan"></span>Stock Valuation by ${topRankDimension.toUpperCase()}${targetSuffix}`;
    renderTopHorizontalBarChart(rowsA, r => r.valuation, "#10B981");

    document.getElementById("rightChartTitle").innerHTML = `<span class="w-1.5 h-3.5 rounded-full bg-pbi-amber"></span>Stock Valuation by Brand${targetSuffix}`;
    renderBrandDonutChart(rowsA, r => r.valuation);

    document.getElementById("leftTableTitle").innerHTML = `<i class="fa-solid fa-warehouse text-emerald-400"></i>FIFO Inventory Batches Ledger`;
    document.getElementById("leftTableHead").innerHTML = `<tr>
        ${renderSortHeader("left", "code", "Code")}
        ${renderSortHeader("left", "description", "Product Description")}
        ${renderSortHeader("left", "poNo", "PO / Recv Date")}
        ${renderSortHeader("left", "aging", "Age (M)", "center")}
        ${renderSortHeader("left", "balQty", "Bal Qty", "right")}
        ${renderSortHeader("left", "costPrice", "FIFO Cost", "right")}
        ${renderSortHeader("left", "valuation", "Valuation", "right")}
    </tr>`;

    const sortedLeft = sortRows(rows, tableSortState.left.key, tableSortState.left.dir);
    document.getElementById("leftTableBody").innerHTML = sortedLeft.map(r => {
        const ageBadge = r.aging > 12 ? "bg-rose-500/20 text-rose-300 border-rose-500/40" : r.aging > 6 ? "bg-amber-500/20 text-amber-300 border-amber-500/40" : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
        return `
            <tr data-key="productCode" data-val="${escapeHtml(r.code)}" onclick="toggleCrossFilter(this.dataset.key, this.dataset.val)" class="hover:bg-slate-800/60 cursor-pointer transition">
                <td class="py-1.5 px-2.5 font-mono text-cyan-300 font-semibold whitespace-nowrap">${escapeHtml(r.code)}</td>
                <td class="py-1.5 px-2.5 text-slate-200 max-w-[210px] truncate" title="${escapeHtml(r.description)}">${escapeHtml(r.description)}</td>
                <td class="py-1.5 px-2.5 whitespace-nowrap"><div class="font-semibold text-slate-200">${escapeHtml(r.poNo)}</div><div class="text-[10px] text-slate-400">${escapeHtml(r.date)}</div></td>
                <td class="py-1.5 px-2.5 text-center"><span class="px-1.5 py-0.5 rounded border text-[10px] font-bold ${ageBadge}">${r.aging}M</span></td>
                <td class="py-1.5 px-2.5 text-right font-bold text-white tabular-nums">${r.balQty.toLocaleString()}</td>
                <td class="py-1.5 px-2.5 text-right text-slate-300 tabular-nums">${Math.round(r.costPrice).toLocaleString()}</td>
                <td class="py-1.5 px-2.5 text-right font-bold text-emerald-300 tabular-nums">${Math.round(r.valuation).toLocaleString()}</td>
            </tr>
        `;
    }).join("") || `<tr><td colspan="7" class="py-6 text-center text-slate-500">No inventory batches match active filters</td></tr>`;

    const matrixMap = new Map();
    rows.forEach(r => {
        const k = `${r.size}|${r.ah}`;
        if (!matrixMap.has(k)) matrixMap.set(k, { size: r.size, ah: r.ah, balQty: 0, valuation: 0 });
        const m = matrixMap.get(k);
        m.balQty += r.balQty;
        m.valuation += r.valuation;
    });
    const matrixList = sortRows(Array.from(matrixMap.values()), tableSortState.right.key, tableSortState.right.dir);
    document.getElementById("rightTableTitle").innerHTML = `<i class="fa-solid fa-table-cells text-emerald-400"></i>Size &amp; Ah Stock Matrix`;
    document.getElementById("rightTableBadge").textContent = `${matrixList.length} Specs`;
    document.getElementById("rightTableHead").innerHTML = `<tr>
        ${renderSortHeader("right", "size", "Size / Ah")}
        ${renderSortHeader("right", "balQty", "Stock", "right")}
        ${renderSortHeader("right", "valuation", "Valuation", "right")}
    </tr>`;
    document.getElementById("rightTableBody").innerHTML = matrixList.map(m => `
        <tr data-key="size" data-val="${escapeHtml(m.size)}" onclick="toggleCrossFilter(this.dataset.key, this.dataset.val)" class="hover:bg-slate-800/60 cursor-pointer transition">
            <td class="py-1.5 px-2.5 font-bold text-white">${escapeHtml(m.size)} <span class="text-slate-400 font-normal">(${escapeHtml(m.ah)} Ah)</span></td>
            <td class="py-1.5 px-2.5 text-right font-bold text-cyan-300 tabular-nums">${m.balQty.toLocaleString()}</td>
            <td class="py-1.5 px-2.5 text-right font-semibold text-emerald-300 tabular-nums">${formatCompactMMK(m.valuation)}</td>
        </tr>
    `).join("");
}

/* --- 3. SALE MODULE --- */
function renderSaleModule() {
    const rows = filterRecords(saleRows, { isolatedCompare: true });
    const rowsA = compareState.enabled ? filterRecords(saleRows, { compareTarget: compareState.targetA }) : rows;
    const rowsB = compareState.enabled ? filterRecords(saleRows, { compareTarget: compareState.targetB }) : [];

    const calc = (list) => {
        const netSales = list.reduce((s, r) => s + r.netSales, 0);
        const grossSales = list.reduce((s, r) => s + r.grossSales, 0);
        const discount = list.reduce((s, r) => s + r.discAmount, 0);
        const totalCogs = list.reduce((s, r) => s + r.totalCogs, 0);
        const gp = netSales - totalCogs;
        const gmPct = netSales > 0 ? (gp / netSales) * 100 : 0;
        const units = list.reduce((s, r) => s + r.qtySold, 0);
        return { netSales, grossSales, discount, totalCogs, gp, gmPct, units };
    };

    const mA = calc(rowsA);
    const mB = compareState.enabled ? calc(rowsB) : null;

    document.getElementById("kpiCardsGrid").innerHTML = [
        buildKpiCardHtml({ title: "Net Sales (After Disc.)", value: formatCompactMMK(mA.netSales), subtext: compareState.enabled ? `${compareState.targetA} vs ${compareState.targetB}: ${formatCompactMMK(mB.netSales)}` : `Gross: ${formatCompactMMK(mA.grossSales)} | Disc: ${formatCompactMMK(mA.discount)}`, accent: "cyan", compareBadge: compareState.enabled ? formatVarianceBadge(mA.netSales, mB.netSales) : "" }),
        buildKpiCardHtml({ title: "Gross Profit (GP)", value: formatCompactMMK(mA.gp), subtext: compareState.enabled ? `Baseline (${compareState.targetB}): ${formatCompactMMK(mB.gp)}` : `Net Sales minus Total COGS`, accent: "emerald", compareBadge: compareState.enabled ? formatVarianceBadge(mA.gp, mB.gp) : "" }),
        buildKpiCardHtml({ title: "Gross Margin (GM%)", value: `${mA.gmPct.toFixed(1)}%`, subtext: compareState.enabled ? `Baseline (${compareState.targetB}): ${mB.gmPct.toFixed(1)}%` : `Weighted average margin`, accent: "violet", compareBadge: compareState.enabled ? formatVarianceBadge(mA.gmPct, mB.gmPct) : "" }),
        buildKpiCardHtml({ title: "Total COGS (MYOB)", value: formatCompactMMK(mA.totalCogs), subtext: compareState.enabled ? `Baseline (${compareState.targetB}): ${formatCompactMMK(mB.totalCogs)}` : `Cost of goods sold`, accent: "amber", compareBadge: compareState.enabled ? formatVarianceBadge(mA.totalCogs, mB.totalCogs) : "" }),
        buildKpiCardHtml({ title: "Total Units Sold", value: `${mA.units.toLocaleString()} Units`, subtext: compareState.enabled ? `Baseline (${compareState.targetB}): ${mB.units.toLocaleString()} Units` : `Across ${rowsA.length} Invoices`, accent: "cyan", compareBadge: compareState.enabled ? formatVarianceBadge(mA.units, mB.units) : "" })
    ].join("");

    const targetSuffix = compareState.enabled ? ` (${compareState.targetA})` : "";
    const dimLabelMap = { size: "Size", ah: "Ah", code: "Product Code", customer: "Customer" };

    document.getElementById("leftChartTitle").innerHTML = `<span class="w-1.5 h-3.5 rounded-full bg-pbi-cyan"></span>${compareState.enabled ? `Net Sales Comparison (${compareState.targetA} vs ${compareState.targetB})` : "Monthly Net Sales & Gross Profit"}`;
    document.getElementById("leftChartSubtitle").textContent = "Apr–Mar Fiscal Progression (MMK)";
    renderFiscalComboChart(rowsA, rowsB, r => r.netSales, r => r.grossProfit, "Net Sales", "Gross Profit", "#06B6D4", "#10B981");

    document.getElementById("midChartTitle").innerHTML = `<span class="w-1.5 h-3.5 rounded-full bg-pbi-amber"></span>Top Sales by ${dimLabelMap[topRankDimension] || "Size"}${targetSuffix}`;
    renderTopHorizontalBarChart(rowsA, r => r.netSales, "#06B6D4");

    document.getElementById("rightChartTitle").innerHTML = `<span class="w-1.5 h-3.5 rounded-full bg-pbi-emerald"></span>Net Sales by Brand${targetSuffix}`;
    renderBrandDonutChart(rowsA, r => r.netSales);

    document.getElementById("leftTableTitle").innerHTML = `<i class="fa-solid fa-file-invoice text-pbi-cyan"></i>Sales Invoices Ledger`;
    document.getElementById("leftTableHead").innerHTML = `<tr>
        ${renderSortHeader("left", "date", "Date / Inv")}
        ${renderSortHeader("left", "customer", "Customer & Rep")}
        ${renderSortHeader("left", "code", "Code")}
        ${renderSortHeader("left", "description", "Product Description")}
        ${renderSortHeader("left", "qtySold", "Qty", "right")}
        ${renderSortHeader("left", "netSales", "Net Sales", "right")}
        ${renderSortHeader("left", "grossProfit", "GP (GM%)", "right")}
    </tr>`;

    const sortedLeft = sortRows(rows, tableSortState.left.key, tableSortState.left.dir);
    document.getElementById("leftTableBody").innerHTML = sortedLeft.map(r => `
        <tr data-key="customer" data-val="${escapeHtml(r.customer)}" onclick="toggleCrossFilter(this.dataset.key, this.dataset.val)" class="hover:bg-slate-800/60 cursor-pointer transition">
            <td class="py-1.5 px-2.5 whitespace-nowrap"><div class="font-bold text-cyan-300">${escapeHtml(r.invoiceNo)}</div><div class="text-[10px] text-slate-400">${escapeHtml(r.date)}</div></td>
            <td class="py-1.5 px-2.5 max-w-[160px]"><div class="font-semibold text-white truncate" title="${escapeHtml(r.customer)}">${escapeHtml(r.customer)}</div><div class="text-[10px] text-slate-400 truncate">${escapeHtml(r.rep)}</div></td>
            <td class="py-1.5 px-2.5 font-mono text-slate-300 whitespace-nowrap">${escapeHtml(r.code)}</td>
            <td class="py-1.5 px-2.5 text-slate-200 max-w-[190px] truncate" title="${escapeHtml(r.description)}">${escapeHtml(r.description)}</td>
            <td class="py-1.5 px-2.5 text-right font-bold text-white tabular-nums">${r.qtySold.toLocaleString()}</td>
            <td class="py-1.5 px-2.5 text-right font-bold text-cyan-300 tabular-nums">${Math.round(r.netSales).toLocaleString()}</td>
            <td class="py-1.5 px-2.5 text-right whitespace-nowrap tabular-nums"><div class="font-bold text-emerald-400">${formatCompactMMK(r.grossProfit)}</div><div class="text-[10px] text-slate-400">${r.gmPct.toFixed(1)}%</div></td>
        </tr>
    `).join("") || `<tr><td colspan="7" class="py-6 text-center text-slate-500">No sales invoices match active filters</td></tr>`;

    const repMap = new Map();
    rows.forEach(r => {
        if (!repMap.has(r.rep)) repMap.set(r.rep, { rep: r.rep, units: 0, netSales: 0, gp: 0, gmPct: 0 });
        const item = repMap.get(r.rep);
        item.units += r.qtySold;
        item.netSales += r.netSales;
        item.gp += r.grossProfit;
        item.gmPct = item.netSales > 0 ? (item.gp / item.netSales) * 100 : 0;
    });
    const repList = sortRows(Array.from(repMap.values()), tableSortState.right.key, tableSortState.right.dir);
    const maxRepSales = Math.max(...repList.map(x => x.netSales), 1);

    document.getElementById("rightTableTitle").innerHTML = `<i class="fa-solid fa-ranking-star text-pbi-amber"></i>Sales Rep Performance &amp; GM%`;
    document.getElementById("rightTableBadge").textContent = `${rows.length} Invoices`;
    document.getElementById("rightTableHead").innerHTML = `<tr>
        ${renderSortHeader("right", "rep", "Sales Rep")}
        ${renderSortHeader("right", "units", "Units", "right")}
        ${renderSortHeader("right", "netSales", "Net Sales", "right")}
        ${renderSortHeader("right", "gmPct", "GM%", "right")}
    </tr>`;
    document.getElementById("rightTableBody").innerHTML = repList.map(rep => {
        const barW = Math.round((rep.netSales / maxRepSales) * 100);
        return `
            <tr data-key="rep" data-val="${escapeHtml(rep.rep)}" onclick="toggleCrossFilter(this.dataset.key, this.dataset.val)" class="hover:bg-slate-800/60 cursor-pointer transition">
                <td class="py-1.5 px-2.5"><div class="font-bold text-white">${escapeHtml(rep.rep)}</div><div class="w-full h-1 bg-slate-800 rounded-full mt-1 overflow-hidden"><div class="h-full bg-pbi-cyan rounded-full" style="width:${barW}%"></div></div></td>
                <td class="py-1.5 px-2.5 text-right text-slate-300 tabular-nums">${rep.units.toLocaleString()}</td>
                <td class="py-1.5 px-2.5 text-right font-bold text-white tabular-nums">${formatCompactMMK(rep.netSales)}</td>
                <td class="py-1.5 px-2.5 text-right font-bold text-emerald-400 tabular-nums">${rep.gmPct.toFixed(1)}%</td>
            </tr>
        `;
    }).join("");
}