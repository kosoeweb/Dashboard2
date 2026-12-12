/* ============================================================================
   MULTI-SELECT SLICERS, CLEAR ALL & STRICTLY ISOLATED COMPARE MODE
   ============================================================================ */
function buildSlicerCatalogs() {
    const allRecords = [...purchaseRows, ...saleRows];
    const uniqSorted = (arr) => Array.from(new Set(arr.filter(Boolean))).sort((a, b) => String(a).localeCompare(String(b), undefined, { numeric: true }));

    const fys = uniqSorted(allRecords.map(r => r.fy));
    slicerOptionsCatalog.fy = fys.map(v => ({ val: v, label: v }));

    const brands = uniqSorted([...allRecords.map(r => r.brand), ...productCatalogList.map(p => p.brand)]);
    slicerOptionsCatalog.brand = brands.map(v => ({ val: v, label: v }));

    const categories = uniqSorted([...allRecords.map(r => r.category), ...productCatalogList.map(p => p.category)]);
    slicerOptionsCatalog.category = categories.map(v => ({ val: v, label: v }));

    const sizes = uniqSorted([...allRecords.map(r => r.size), ...productCatalogList.map(p => p.size)]);
    slicerOptionsCatalog.size = sizes.map(v => ({ val: v, label: v }));

    const ahs = uniqSorted([...allRecords.map(r => r.ah), ...productCatalogList.map(p => p.ah)]);
    slicerOptionsCatalog.ah = ahs.map(v => ({ val: v, label: `${v} Ah` }));

    const prodMap = new Map();
    productCatalogList.forEach(p => prodMap.set(p.code, `${p.code} — ${p.description}`));
    allRecords.forEach(r => {
        if (!prodMap.has(r.code)) prodMap.set(r.code, `${r.code} — ${r.description}`);
    });
    slicerOptionsCatalog.productCode = Array.from(prodMap.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([val, label]) => ({ val, label }));

    const descs = uniqSorted([...allRecords.map(r => r.description), ...productCatalogList.map(p => p.description)]);
    slicerOptionsCatalog.description = descs.map(v => ({ val: v, label: v }));

    const reps = uniqSorted(saleRows.map(r => r.rep));
    slicerOptionsCatalog.rep = reps.map(v => ({ val: v, label: v }));

    const customers = uniqSorted(saleRows.map(r => r.customer));
    slicerOptionsCatalog.customer = customers.map(v => ({ val: v, label: v }));
}

function getVisibleSlicerDefs() {
    if (activeModuleTab === "quotation") {
        return [
            { key: "brand", label: "Brand", icon: "fa-tag" },
            { key: "category", label: "Category", icon: "fa-layer-group" },
            { key: "size", label: "Size", icon: "fa-ruler-combined" },
            { key: "ah", label: "Ah", icon: "fa-bolt" },
            { key: "productCode", label: "Product", icon: "fa-barcode" },
            { key: "description", label: "Description", icon: "fa-align-left" }
        ];
    }

    const common = [
        { key: "fy", label: "Budget Year", icon: "fa-calendar-check" },
        { key: "quarter", label: "Quarter", icon: "fa-chart-pie" },
        { key: "month", label: "Month", icon: "fa-calendar-days" },
        { key: "brand", label: "Brand", icon: "fa-tag" },
        { key: "category", label: "Category", icon: "fa-layer-group" },
        { key: "size", label: "Size", icon: "fa-ruler-combined" },
        { key: "ah", label: "Ah", icon: "fa-bolt" },
        { key: "productCode", label: "Product", icon: "fa-barcode" },
        { key: "description", label: "Description", icon: "fa-align-left" }
    ];
    if (activeModuleTab === "sale") {
        common.push(
            { key: "rep", label: "Sales Rep", icon: "fa-user-tie" },
            { key: "customer", label: "Customer", icon: "fa-building" }
        );
    }
    return common;
}

function renderMultiSelectBar() {
    const container = document.getElementById("multiSelectBar");
    if (!container) return;

    const defs = getVisibleSlicerDefs();
    container.innerHTML = defs.map(def => {
        const selectedSet = filters[def.key];
        const options = slicerOptionsCatalog[def.key] || [];
        const isOpen = openMultiSelectKey === def.key;
        const count = selectedSet.size;
        const summaryText = count === 0
            ? "All"
            : count === 1
                ? Array.from(selectedSet)[0]
                : `${count} Selected`;

        const activeBtnStyle = count > 0
            ? "border-cyan-500/60 bg-cyan-950/80 text-cyan-200"
            : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600";

        const searchVal = msSearchQueries[def.key] || "";

        return `
            <div class="relative" data-ms-wrapper="${def.key}">
                <button type="button" onclick="toggleMultiSelectDropdown('${def.key}')"
                    class="px-2.5 py-1 rounded-lg border text-[11px] font-medium flex items-center gap-1.5 transition cursor-pointer ${activeBtnStyle}">
                    <i class="fa-solid ${def.icon} text-[10px] opacity-75"></i>
                    <span class="text-slate-400">${def.label}:</span>
                    <span class="font-bold max-w-[110px] truncate">${escapeHtml(summaryText)}</span>
                    <i class="fa-solid fa-chevron-down text-[9px] opacity-70 ml-0.5"></i>
                </button>

                ${isOpen ? `
                    <div class="ms-popover absolute left-0 top-full mt-1.5 w-72 p-2.5 bg-[#0F172A] border border-slate-600 rounded-xl shadow-2xl z-[70]">
                        <div class="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-800 text-[11px]">
                            <span class="font-bold text-white">${def.label} (${count}/${options.length})</span>
                            <div class="flex items-center gap-2">
                                <button type="button" onclick="selectAllMultiOption('${def.key}')" class="text-pbi-cyan hover:underline font-semibold cursor-pointer">All</button>
                                <button type="button" onclick="clearMultiOption('${def.key}')" class="text-rose-400 hover:underline font-semibold cursor-pointer">Clear</button>
                            </div>
                        </div>
                        <div class="mb-1.5">
                            <input id="ms-search-input-${def.key}" type="text" value="${escapeHtml(searchVal)}"
                                oninput="onMultiSelectSearch('${def.key}', this.value)"
                                placeholder="Type to filter ${def.label}..."
                                class="w-full px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pbi-cyan">
                        </div>
                        <div id="ms-options-list-${def.key}" class="max-h-52 overflow-y-auto space-y-0.5 pr-1 bg-[#0F172A]">
                            ${renderMultiSelectOptionsHtml(def.key, searchVal)}
                        </div>
                    </div>
                ` : ""}
            </div>
        `;
    }).join("");

    if (openMultiSelectKey) {
        const inp = document.getElementById(`ms-search-input-${openMultiSelectKey}`);
        if (inp) {
            inp.focus();
            const len = inp.value.length;
            inp.setSelectionRange(len, len);
        }
    }

    updateClearAllButtonBadge();
}

function renderMultiSelectOptionsHtml(key, query) {
    const options = slicerOptionsCatalog[key] || [];
    const selectedSet = filters[key];
    const q = String(query || "").trim().toLowerCase();
    const filtered = q
        ? options.filter(o => o.label.toLowerCase().includes(q) || String(o.val).toLowerCase().includes(q))
        : options;

    if (filtered.length === 0) {
        return `<div class="py-3 text-center text-[11px] text-slate-500">No matching options</div>`;
    }

    return filtered.map(opt => {
        const checked = selectedSet.has(opt.val);
        return `
            <div data-key="${key}" data-val="${escapeHtml(String(opt.val))}"
                onclick="toggleMultiSelectItem(this.dataset.key, this.dataset.val)"
                class="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-slate-800 cursor-pointer select-none text-[11px] ${checked ? "bg-cyan-950 text-cyan-200 font-semibold" : "text-slate-200"}">
                <input type="checkbox" ${checked ? "checked" : ""}
                    data-key="${key}" data-val="${escapeHtml(String(opt.val))}"
                    onclick="event.stopPropagation(); toggleMultiSelectItem(this.dataset.key, this.dataset.val)"
                    class="w-3.5 h-3.5 rounded accent-cyan-400 cursor-pointer shrink-0">
                <span class="truncate" title="${escapeHtml(opt.label)}">${escapeHtml(opt.label)}</span>
            </div>
        `;
    }).join("");
}

function onMultiSelectSearch(key, value) {
    msSearchQueries[key] = value;
    const listEl = document.getElementById(`ms-options-list-${key}`);
    if (listEl) {
        listEl.innerHTML = renderMultiSelectOptionsHtml(key, value);
    }
}

function toggleMultiSelectDropdown(key) {
    openMultiSelectKey = openMultiSelectKey === key ? null : key;
    renderMultiSelectBar();
}

function toggleMultiSelectItem(key, val) {
    const set = filters[key];
    if (!set) return;
    if (set.has(val)) {
        set.delete(val);
    } else {
        set.add(val);
    }

    const listEl = document.getElementById(`ms-options-list-${key}`);
    if (listEl) {
        listEl.innerHTML = renderMultiSelectOptionsHtml(key, msSearchQueries[key] || "");
    }
    const wrapper = document.querySelector(`[data-ms-wrapper="${key}"]`);
    if (wrapper) {
        const btnBold = wrapper.querySelector("button span.font-bold");
        if (btnBold) {
            const count = set.size;
            btnBold.textContent = count === 0 ? "All" : count === 1 ? Array.from(set)[0] : `${count} Selected`;
        }
    }
    updateClearAllButtonBadge();
    renderAll();
}

function selectAllMultiOption(key) {
    const options = slicerOptionsCatalog[key] || [];
    filters[key] = new Set(options.map(o => o.val));
    renderMultiSelectBar();
    renderAll();
}

function clearMultiOption(key) {
    filters[key].clear();
    msSearchQueries[key] = "";
    renderMultiSelectBar();
    renderAll();
}

function updateClearAllButtonBadge() {
    let totalActive = 0;
    Object.values(filters).forEach(set => { totalActive += set.size; });
    if (ledgerSearchTerm.trim()) totalActive += 1;

    const badge = document.getElementById("activeFilterCountBadge");
    const btn = document.getElementById("btnClearAllFilters");
    if (!badge || !btn) return;

    if (totalActive > 0) {
        badge.textContent = totalActive;
        badge.classList.remove("hidden");
        btn.classList.add("border-rose-500/50", "text-rose-300", "bg-rose-950/30");
    } else {
        badge.classList.add("hidden");
        btn.classList.remove("border-rose-500/50", "text-rose-300", "bg-rose-950/30");
    }
}

function clearAllFilters() {
    Object.keys(filters).forEach(k => filters[k].clear());
    msSearchQueries = {};
    ledgerSearchTerm = "";
    const searchInp = document.getElementById("ledgerSearchInput");
    if (searchInp) searchInp.value = "";
    const qSearchInp = document.getElementById("quoteCatalogSearch");
    if (qSearchInp) qSearchInp.value = "";
    openMultiSelectKey = null;
    renderMultiSelectBar();
    renderAll();
    showToast("All filters and cross-selections cleared", "info");
}

function toggleCrossFilter(key, val) {
    if (!filters[key] || val === undefined || val === null) return;
    if (filters[key].has(val) && filters[key].size === 1) {
        filters[key].clear();
    } else {
        filters[key] = new Set([val]);
    }
    renderMultiSelectBar();
    renderAll();
}

function toggleInvActiveOnly() {
    invActiveOnly = !invActiveOnly;
    const btn = document.getElementById("btnInvActiveOnly");
    btn.textContent = invActiveOnly ? "Active Stock (Bal > 0)" : "All Batches";
    btn.className = invActiveOnly
        ? "px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 cursor-pointer"
        : "px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-900 text-slate-300 border border-slate-700 cursor-pointer";
    renderAll();
}

function toggleInvRespectPeriod() {
    invRespectPeriod = !invRespectPeriod;
    const btn = document.getElementById("btnInvRespectPeriod");
    btn.textContent = invRespectPeriod ? "Recv Period: On" : "Recv Period: Off";
    btn.className = invRespectPeriod
        ? "px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 cursor-pointer"
        : "px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-900 text-slate-300 border border-slate-700 cursor-pointer";
    renderAll();
}

function toggleCompareMode() {
    compareState.enabled = !compareState.enabled;
    const btn = document.getElementById("btnCompareToggle");
    const bar = document.getElementById("compareControlBar");
    if (compareState.enabled) {
        btn.className = "px-2.5 py-1.5 rounded-lg text-xs font-bold border border-cyan-400 bg-pbi-cyan text-slate-950 transition flex items-center gap-1.5 cursor-pointer shadow";
        btn.querySelector("span").textContent = "Compare: ON";
        bar.classList.remove("hidden");
        populateCompareSelectors();
    } else {
        btn.className = "px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 transition flex items-center gap-1.5 cursor-pointer";
        btn.querySelector("span").textContent = "Compare: Off";
        bar.classList.add("hidden");
    }
    renderAll();
}

function populateCompareSelectors() {
    const dim = document.getElementById("compareDimensionSelect").value;
    compareState.dimension = dim;

    let opts = [];
    if (dim === "FY") opts = slicerOptionsCatalog.fy.map(o => o.val);
    else if (dim === "QUARTER") opts = ["Q1", "Q2", "Q3", "Q4"];
    else if (dim === "BRAND") opts = slicerOptionsCatalog.brand.map(o => o.val);

    const selA = document.getElementById("compareTargetASelect");
    const selB = document.getElementById("compareTargetBSelect");
    selA.innerHTML = opts.map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join("");
    selB.innerHTML = opts.map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join("");

    if (opts.length >= 2) {
        selA.value = opts[opts.length - 1];
        selB.value = opts[opts.length - 2];
    } else if (opts.length === 1) {
        selA.value = opts[0];
        selB.value = opts[0];
    }
    compareState.targetA = selA.value;
    compareState.targetB = selB.value;
}

function onCompareDimensionChange() {
    populateCompareSelectors();
    renderAll();
}

function onCompareSelectionChange() {
    compareState.targetA = document.getElementById("compareTargetASelect").value;
    compareState.targetB = document.getElementById("compareTargetBSelect").value;
    renderAll();
}

function matchesCompareTarget(row, targetVal) {
    if (!compareState.enabled) return true;
    if (compareState.dimension === "FY") return row.fy === targetVal;
    if (compareState.dimension === "QUARTER") return row.quarter === targetVal;
    if (compareState.dimension === "BRAND") return row.brand === targetVal;
    return true;
}

function filterRecords(records, options = {}) {
    const { ignorePeriod = false, compareTarget = null, isolatedCompare = false } = options;
    const q = ledgerSearchTerm.trim().toLowerCase();

    return records.filter(r => {
        if (compareState.enabled) {
            if (compareTarget !== null) {
                if (!matchesCompareTarget(r, compareTarget)) return false;
            } else if (isolatedCompare) {
                if (!matchesCompareTarget(r, compareState.targetA) && !matchesCompareTarget(r, compareState.targetB)) {
                    return false;
                }
            }
        }

        if (!ignorePeriod) {
            if (!(compareState.enabled && compareState.dimension === "FY") && filters.fy.size > 0 && !filters.fy.has(r.fy)) return false;
            if (!(compareState.enabled && compareState.dimension === "QUARTER") && filters.quarter.size > 0 && !filters.quarter.has(r.quarter)) return false;
            if (filters.month.size > 0 && !filters.month.has(r.month)) return false;
        }

        if (!(compareState.enabled && compareState.dimension === "BRAND") && filters.brand.size > 0 && !filters.brand.has(r.brand)) return false;
        if (filters.category.size > 0 && !filters.category.has(r.category)) return false;
        if (filters.size.size > 0 && !filters.size.has(r.size)) return false;
        if (filters.ah.size > 0 && !filters.ah.has(r.ah)) return false;
        if (filters.productCode.size > 0 && !filters.productCode.has(r.code)) return false;
        if (filters.description.size > 0 && !filters.description.has(r.description)) return false;

        if (r.rep !== undefined && filters.rep.size > 0 && !filters.rep.has(r.rep)) return false;
        if (r.customer !== undefined && filters.customer.size > 0 && !filters.customer.has(r.customer)) return false;
        if (r.poNo !== undefined && filters.poNo.size > 0 && !filters.poNo.has(r.poNo)) return false;
        if (r.agingBucket !== undefined && filters.agingBucket.size > 0 && !filters.agingBucket.has(r.agingBucket)) return false;

        if (q) {
            const hay = `${r.code} ${r.description} ${r.brand} ${r.category} ${r.size} ${r.ah} ${r.customer || ""} ${r.rep || ""} ${r.poNo || ""} ${r.invoiceNo || ""}`.toLowerCase();
            if (!hay.includes(q)) return false;
        }

        return true;
    });
}