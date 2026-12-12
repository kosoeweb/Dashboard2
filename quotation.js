/* ============================================================================
   QUOTATION & MARGIN SIMULATOR + OPTIONAL GP PRINT + SINGLE-SHEET A4 PRINT
   ============================================================================ */
let includeGpInPrint = false;

function syncPrintGpCheckbox(checked) {
    includeGpInPrint = Boolean(checked);
    const cb1 = document.getElementById("quoteIncludeGpPrint");
    const cb2 = document.getElementById("modalIncludeGpPrint");
    if (cb1) cb1.checked = includeGpInPrint;
    if (cb2) cb2.checked = includeGpInPrint;

    const modal = document.getElementById("printQuotationModal");
    if (modal && !modal.classList.contains("hidden")) {
        renderPrintableQuotation();
    }
}

function renderQuoteCatalogList() {
    const container = document.getElementById("quoteCatalogList");
    if (!container) return;

    const q = (document.getElementById("quoteCatalogSearch").value || "").trim().toLowerCase();
    const inStockOnly = document.getElementById("quoteInStockOnly").checked;

    const filtered = productCatalogList.filter(p => {
        if (inStockOnly && p.stockBalance <= 0) return false;

        // Respect active global slicers (Brand, Category, Size, Ah, Product, Description)
        if (filters.brand.size > 0 && !filters.brand.has(p.brand)) return false;
        if (filters.category.size > 0 && !filters.category.has(p.category)) return false;
        if (filters.size.size > 0 && !filters.size.has(p.size)) return false;
        if (filters.ah.size > 0 && !filters.ah.has(p.ah)) return false;
        if (filters.productCode.size > 0 && !filters.productCode.has(p.code)) return false;
        if (filters.description.size > 0 && !filters.description.has(p.description)) return false;

        if (q) {
            const hay = `${p.code} ${p.description} ${p.brand} ${p.category} ${p.size} ${p.ah}`.toLowerCase();
            if (!hay.includes(q)) return false;
        }
        return true;
    });

    document.getElementById("quoteCatalogSelectedCount").textContent = quoteSelectedCatalogCodes.size;

    container.innerHTML = filtered.map(p => {
        const isChecked = quoteSelectedCatalogCodes.has(p.code);
        const stockBadge = p.stockBalance > 0
            ? `<span class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold">${p.stockBalance} in stock</span>`
            : `<span class="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 font-bold">Out of stock</span>`;

        return `
            <div data-code="${escapeHtml(p.code)}" onclick="toggleCatalogSelection(this.dataset.code)"
                class="p-2 rounded-lg border transition cursor-pointer select-none ${isChecked ? "bg-cyan-950/50 border-cyan-500/60" : "bg-slate-950/90 border-slate-800 hover:border-slate-700"}">
                <div class="flex items-start justify-between gap-2">
                    <div class="flex items-start gap-2 min-w-0">
                        <input type="checkbox" ${isChecked ? "checked" : ""}
                            data-code="${escapeHtml(p.code)}"
                            onclick="event.stopPropagation(); toggleCatalogSelection(this.dataset.code)"
                            class="mt-0.5 w-3.5 h-3.5 rounded accent-cyan-400 cursor-pointer shrink-0">
                        <div class="min-w-0">
                            <div class="text-[11px] font-bold text-white truncate" title="${escapeHtml(p.description)}">${escapeHtml(p.description)}</div>
                            <div class="text-[10px] text-slate-400 mt-0.5">Code: <span class="font-mono text-cyan-300">${escapeHtml(p.code)}</span> &bull; ${escapeHtml(p.size)} (${escapeHtml(p.ah)}Ah)</div>
                        </div>
                    </div>
                    <button type="button" data-code="${escapeHtml(p.code)}" onclick="event.stopPropagation(); quickAddSingleCatalogItem(this.dataset.code)" title="Add immediately"
                        class="px-2 py-0.5 rounded bg-slate-800 hover:bg-pbi-cyan hover:text-slate-950 text-cyan-300 text-[10px] font-bold shrink-0 cursor-pointer">
                        + Add
                    </button>
                </div>
                <div class="flex items-center justify-between text-[10px] mt-1.5 pt-1 border-t border-slate-800/70">
                    ${stockBadge}
                    <div class="text-slate-300 tabular-nums">
                        Cost: <span class="text-amber-300 font-semibold">${Math.round(p.latestFifoCost).toLocaleString()}</span> &bull;
                        Price: <span class="text-white font-bold">${Math.round(p.unitPrice).toLocaleString()}</span>
                    </div>
                </div>
            </div>
        `;
    }).join("") || `<div class="py-8 text-center text-xs text-slate-500">No matching products found</div>`;
}

function toggleCatalogSelection(code) {
    if (quoteSelectedCatalogCodes.has(code)) quoteSelectedCatalogCodes.delete(code);
    else quoteSelectedCatalogCodes.add(code);
    renderQuoteCatalogList();
}

function quickAddSingleCatalogItem(code) {
    const prod = rawProductsMap.get(code);
    if (!prod) return;
    addProductToQuoteLines(prod);
    renderQuotationLinesTable();
    showToast(`Added ${prod.code} to quotation`, "success");
}

function addSelectedCatalogItemsToQuote() {
    if (quoteSelectedCatalogCodes.size === 0) {
        showToast("Select one or more items from the catalog first", "info");
        return;
    }
    let added = 0;
    quoteSelectedCatalogCodes.forEach(code => {
        const prod = rawProductsMap.get(code);
        if (prod) {
            addProductToQuoteLines(prod);
            added++;
        }
    });
    quoteSelectedCatalogCodes.clear();
    renderQuoteCatalogList();
    renderQuotationLinesTable();
    showToast(`Added ${added} item(s) to quotation`, "success");
}

function addProductToQuoteLines(prod) {
    const existing = quoteLines.find(l => l.code === prod.code);
    if (existing) {
        existing.qty += 1;
        return;
    }
    quoteLines.push({
        code: prod.code,
        description: prod.description,
        brand: prod.brand,
        size: prod.size,
        ah: prod.ah,
        stockBalance: prod.stockBalance,
        qty: 1,
        fifoCost: prod.latestFifoCost || prod.avgUnitCost || 0,
        unitPrice: prod.unitPrice || 0,
        discType: "PCT",
        discVal: 0
    });
}

function removeQuoteLine(idx) {
    quoteLines.splice(idx, 1);
    renderQuotationLinesTable();
}

function clearQuotationLines() {
    quoteLines = [];
    document.getElementById("quoteOverallDiscVal").value = 0;
    renderQuotationLinesTable();
}

function updateQuoteLineField(idx, field, value) {
    const line = quoteLines[idx];
    if (!line) return;
    if (field === "discType") line.discType = value;
    else line[field] = Math.max(0, parseFloat(value) || 0);
    recalculateQuotation();
}

function renderQuotationLinesTable() {
    const tbody = document.getElementById("quoteLinesTableBody");
    if (!tbody) return;

    if (quoteLines.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="py-10 text-center text-slate-500">Select items from the left catalog to simulate prices, discounts, GP &amp; GM%</td></tr>`;
        recalculateQuotation();
        return;
    }

    tbody.innerHTML = quoteLines.map((line, idx) => `
        <tr id="qline-row-${idx}" class="hover:bg-slate-800/40">
            <td class="py-1.5 px-2.5">
                <div class="font-bold text-white text-[11px]">${escapeHtml(line.description)}</div>
                <div class="text-[10px] text-slate-400 font-mono">${escapeHtml(line.code)} &bull; ${escapeHtml(line.size)} (${escapeHtml(line.ah)}Ah)</div>
            </td>
            <td id="qline-stock-${idx}" class="py-1.5 px-2 text-right font-semibold ${line.stockBalance > 0 ? "text-emerald-400" : "text-rose-400"} tabular-nums">${line.stockBalance}</td>
            <td class="py-1.5 px-2 text-center">
                <input type="number" min="1" value="${line.qty}" oninput="updateQuoteLineField(${idx}, 'qty', this.value)"
                    class="w-14 px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-center text-xs font-bold text-white focus:outline-none focus:border-pbi-cyan">
            </td>
            <td class="py-1.5 px-2 text-right text-amber-300 tabular-nums">${Math.round(line.fifoCost).toLocaleString()}</td>
            <td class="py-1.5 px-2 text-right">
                <input type="number" min="0" step="100" value="${line.unitPrice}" oninput="updateQuoteLineField(${idx}, 'unitPrice', this.value)"
                    class="w-24 px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-right text-xs font-bold text-white focus:outline-none focus:border-pbi-cyan">
            </td>
            <td class="py-1.5 px-2 text-center">
                <div class="inline-flex items-center gap-1">
                    <select onchange="updateQuoteLineField(${idx}, 'discType', this.value)" class="bg-slate-950 border border-slate-700 rounded px-1 py-1 text-[10px] font-bold text-cyan-300">
                        <option value="PCT" ${line.discType === "PCT" ? "selected" : ""}>%</option>
                        <option value="AMT" ${line.discType === "AMT" ? "selected" : ""}>Ks</option>
                    </select>
                    <input type="number" min="0" step="any" value="${line.discVal}" oninput="updateQuoteLineField(${idx}, 'discVal', this.value)"
                        class="w-16 px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-right text-xs text-white focus:outline-none focus:border-pbi-cyan">
                </div>
            </td>
            <td id="qline-net-${idx}" class="py-1.5 px-2 text-right font-bold text-cyan-300 tabular-nums">0</td>
            <td id="qline-gp-${idx}" class="py-1.5 px-2 text-right tabular-nums"></td>
            <td class="py-1.5 px-1.5 text-center">
                <button type="button" onclick="removeQuoteLine(${idx})" class="text-slate-500 hover:text-rose-400 p-1 cursor-pointer">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </td>
        </tr>
    `).join("");

    recalculateQuotation();
}

function computeQuotationTotals() {
    let subtotalAfterItemDisc = 0;
    let totalFifoCost = 0;

    const computedLines = quoteLines.map(line => {
        const grossLine = line.qty * line.unitPrice;
        const itemDiscAmt = line.discType === "PCT"
            ? grossLine * (Math.min(100, line.discVal) / 100)
            : Math.min(grossLine, line.discVal * line.qty);
        const netLine = Math.max(0, grossLine - itemDiscAmt);
        const costLine = line.qty * line.fifoCost;
        const gpLine = netLine - costLine;
        const gmLinePct = netLine > 0 ? (gpLine / netLine) * 100 : 0;

        subtotalAfterItemDisc += netLine;
        totalFifoCost += costLine;

        return { ...line, grossLine, itemDiscAmt, netLine, costLine, gpLine, gmLinePct };
    });

    const overallDiscType = document.getElementById("quoteOverallDiscType").value;
    const overallDiscRaw = Math.max(0, parseFloat(document.getElementById("quoteOverallDiscVal").value) || 0);
    const overallDiscAmt = overallDiscType === "PCT"
        ? subtotalAfterItemDisc * (Math.min(100, overallDiscRaw) / 100)
        : Math.min(subtotalAfterItemDisc, overallDiscRaw);

    const grandTotal = Math.max(0, subtotalAfterItemDisc - overallDiscAmt);
    const netGP = grandTotal - totalFifoCost;
    const netGMPct = grandTotal > 0 ? (netGP / grandTotal) * 100 : 0;

    return { computedLines, subtotalAfterItemDisc, overallDiscAmt, grandTotal, totalFifoCost, netGP, netGMPct };
}

function recalculateQuotation() {
    const calc = computeQuotationTotals();

    calc.computedLines.forEach((l, idx) => {
        const netEl = document.getElementById(`qline-net-${idx}`);
        const gpEl = document.getElementById(`qline-gp-${idx}`);
        const stockEl = document.getElementById(`qline-stock-${idx}`);
        if (stockEl) {
            stockEl.className = l.qty > l.stockBalance
                ? "py-1.5 px-2 text-right font-bold text-rose-400 tabular-nums"
                : `py-1.5 px-2 text-right font-semibold ${l.stockBalance > 0 ? "text-emerald-400" : "text-rose-400"} tabular-nums`;
        }
        if (netEl) netEl.textContent = Math.round(l.netLine).toLocaleString();
        if (gpEl) {
            const gpColor = l.gpLine >= 0 ? "text-emerald-400" : "text-rose-400";
            gpEl.innerHTML = `<div class="font-bold ${gpColor}">${Math.round(l.gpLine).toLocaleString()}</div><div class="text-[10px] text-slate-400">${l.gmLinePct.toFixed(1)}%</div>`;
        }
    });

    document.getElementById("qSummarySubtotal").textContent = `${Math.round(calc.subtotalAfterItemDisc).toLocaleString()} Ks`;
    document.getElementById("qSummaryOverallDisc").textContent = `Overall Disc: -${Math.round(calc.overallDiscAmt).toLocaleString()} Ks`;
    document.getElementById("qSummaryGrandTotal").textContent = `${Math.round(calc.grandTotal).toLocaleString()} Ks`;
    document.getElementById("qSummaryTotalCost").textContent = `FIFO Cost: ${Math.round(calc.totalFifoCost).toLocaleString()} Ks`;

    const gpEl = document.getElementById("qSummaryNetGP");
    gpEl.textContent = `${Math.round(calc.netGP).toLocaleString()} Ks`;
    gpEl.className = `text-sm font-extrabold mt-0.5 tabular-nums ${calc.netGP >= 0 ? "text-emerald-400" : "text-rose-400"}`;

    document.getElementById("qSummaryNetGM").textContent = `${calc.netGMPct.toFixed(1)}%`;
    document.getElementById("qSummaryMarginStatus").textContent = calc.netGMPct >= 20 ? "Healthy Margin" : calc.netGMPct >= 10 ? "Moderate Margin" : "Low / Alert Margin";
}

function openPrintQuotationModal() {
    if (quoteLines.length === 0) {
        showToast("Add at least one item to preview the quotation", "info");
        return;
    }
    renderPrintableQuotation();
    const modal = document.getElementById("printQuotationModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
}

function directPrintQuotation() {
    if (quoteLines.length === 0) {
        showToast("Add at least one item to print the quotation", "info");
        return;
    }
    openPrintQuotationModal();
    setTimeout(() => triggerSafePrint(), 150);
}

function closePrintQuotationModal() {
    const modal = document.getElementById("printQuotationModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

let isPrintingInProgress = false;
function triggerSafePrint() {
    if (isPrintingInProgress) return;
    isPrintingInProgress = true;
    renderPrintableQuotation();
    window.print();
    setTimeout(() => { isPrintingInProgress = false; }, 800);
}

function renderPrintableQuotation() {
    const calc = computeQuotationTotals();
    const today = new Date().toISOString().slice(0, 10);

    document.getElementById("printQuoteNo").textContent = `No: ${document.getElementById("quoteNumberInput").value || "QT-001"}`;
    document.getElementById("printQuoteDate").textContent = `Date: ${today}`;
    document.getElementById("printQuoteValid").textContent = `Valid for: ${document.getElementById("quoteValidityInput").value || 14} Days`;
    document.getElementById("printCustomerName").textContent = document.getElementById("quoteCustomerName").value || "Valued Customer";
    document.getElementById("printCustomerAttn").textContent = document.getElementById("quoteCustomerAttn").value || "";

    const remarks = document.getElementById("quoteRemarksInput").value.trim();
    document.getElementById("printQuoteRemarks").textContent = remarks || "Prices are quoted in Myanmar Kyat (MMK) and subject to stock availability upon confirmation.";

    // Dynamic Table Header (Optional FIFO Cost & Item GP/GM% columns)
    document.getElementById("printQuoteTableHead").innerHTML = `
        <tr class="bg-slate-900 text-white uppercase text-[10px] tracking-wider">
            <th class="py-2 px-2 w-8 text-center">#</th>
            <th class="py-2 px-2">Code</th>
            <th class="py-2 px-2">Product Description</th>
            <th class="py-2 px-2 text-center w-12">Qty</th>
            ${includeGpInPrint ? `<th class="py-2 px-2 text-right">Cost</th>` : ""}
            <th class="py-2 px-2 text-right">Unit Price</th>
            <th class="py-2 px-2 text-right">Discount</th>
            <th class="py-2 px-2 text-right">Amount (Ks)</th>
            ${includeGpInPrint ? `<th class="py-2 px-2 text-right">GP (GM%)</th>` : ""}
        </tr>
    `;

    document.getElementById("printQuoteTableBody").innerHTML = calc.computedLines.map((l, i) => `
        <tr>
            <td class="py-1.5 px-2 text-center text-slate-600">${i + 1}</td>
            <td class="py-1.5 px-2 font-mono font-semibold text-slate-800 whitespace-nowrap">${escapeHtml(l.code)}</td>
            <td class="py-1.5 px-2 font-medium text-slate-900">${escapeHtml(l.description)}</td>
            <td class="py-1.5 px-2 text-center font-bold">${l.qty}</td>
            ${includeGpInPrint ? `<td class="py-1.5 px-2 text-right tabular-nums text-slate-600">${Math.round(l.fifoCost).toLocaleString()}</td>` : ""}
            <td class="py-1.5 px-2 text-right tabular-nums">${Math.round(l.unitPrice).toLocaleString()}</td>
            <td class="py-1.5 px-2 text-right tabular-nums text-slate-600">${l.itemDiscAmt > 0 ? `-${Math.round(l.itemDiscAmt).toLocaleString()}` : "—"}</td>
            <td class="py-1.5 px-2 text-right font-bold text-slate-900 tabular-nums">${Math.round(l.netLine).toLocaleString()}</td>
            ${includeGpInPrint ? `<td class="py-1.5 px-2 text-right tabular-nums font-semibold text-emerald-700 whitespace-nowrap">${Math.round(l.gpLine).toLocaleString()} (${l.gmLinePct.toFixed(1)}%)</td>` : ""}
        </tr>
    `).join("");

    document.getElementById("printQuoteSubtotal").textContent = `${Math.round(calc.subtotalAfterItemDisc).toLocaleString()} Ks`;
    const discRow = document.getElementById("printQuoteOverallDiscRow");
    if (calc.overallDiscAmt > 0) {
        discRow.classList.remove("hidden");
        document.getElementById("printQuoteOverallDisc").textContent = `-${Math.round(calc.overallDiscAmt).toLocaleString()} Ks`;
    } else {
        discRow.classList.add("hidden");
    }
    document.getElementById("printQuoteGrandTotal").textContent = `${Math.round(calc.grandTotal).toLocaleString()} Ks`;

    const gpBlock = document.getElementById("printQuoteGpSummaryBlock");
    if (includeGpInPrint) {
        gpBlock.classList.remove("hidden");
        document.getElementById("printQuoteTotalCost").textContent = `${Math.round(calc.totalFifoCost).toLocaleString()} Ks`;
        document.getElementById("printQuoteNetGP").textContent = `${Math.round(calc.netGP).toLocaleString()} Ks`;
        document.getElementById("printQuoteNetGM").textContent = `${calc.netGMPct.toFixed(1)}%`;
    } else {
        gpBlock.classList.add("hidden");
    }
}

/* ============================================================================
   APPLICATION STARTUP BOOTSTRAP
   ============================================================================ */
window.addEventListener("DOMContentLoaded", function () {
    applyBrandLogo();
    checkSessionLockState();

    document.addEventListener("click", function (e) {
        if (openMultiSelectKey && !e.target.closest("[data-ms-wrapper]")) {
            openMultiSelectKey = null;
            renderMultiSelectBar();
        }
    });

    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    document.getElementById("quoteNumberInput").value = `QT-${yy}${mm}${dd}-01`;

    ingestPayload(SAMPLE_API_PAYLOAD, false);

    const savedUrl = getConfiguredWebAppUrl();
    if (savedUrl) {
        fetchFromWebApp(savedUrl);
    }
});