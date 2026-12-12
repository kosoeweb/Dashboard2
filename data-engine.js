/* ============================================================================
   GOOGLE APPS SCRIPT WEB APP API & RELATIONAL PRODUCT CODE ENGINE
   ============================================================================ */
function refreshLiveData() {
    const url = getConfiguredWebAppUrl();
    if (!url) {
        openApiModal();
        showToast("Enter your Google Apps Script Web App URL to sync live data", "info");
        return;
    }
    fetchFromWebApp(url);
}

async function fetchFromWebApp(url) {
    const spinner = document.getElementById("refreshSpinner");
    if (spinner) spinner.classList.add("fa-spin");
    try {
        const response = await fetch(url, { method: "GET", redirect: "follow" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const json = await response.json();
        if (!json || !json.data) throw new Error("Invalid JSON schema from Web App");
        ingestPayload(json, true);
        showToast("Live Google Sheets data synchronized", "success");
    } catch (err) {
        console.error("Web App sync error:", err);
        showToast("API sync failed: " + err.message + " (Showing cached/demo data)", "error");
    } finally {
        if (spinner) spinner.classList.remove("fa-spin");
    }
}

function parseNum(val) {
    if (typeof val === "number") return isFinite(val) ? val : 0;
    if (val === null || val === undefined) return 0;
    const cleaned = String(val).replace(/,/g, "").replace(/%/g, "").trim();
    if (!cleaned || cleaned.startsWith("#")) return 0;
    const n = parseFloat(cleaned);
    return isFinite(n) ? n : 0;
}

function normCode(val) {
    return String(val ?? "").trim().toUpperCase();
}

function parseFlexibleDate(dateStr) {
    const s = String(dateStr || "").trim();
    if (!s) return null;
    const isoMatch = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (isoMatch) {
        return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
    }
    const dmyMatch = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (dmyMatch) {
        return new Date(Number(dmyMatch[3]), Number(dmyMatch[2]) - 1, Number(dmyMatch[1]));
    }
    const parsed = new Date(s);
    return isNaN(parsed.getTime()) ? null : parsed;
}

function getFiscalInfo(dateStr) {
    const d = parseFlexibleDate(dateStr);
    if (!d) {
        return { fy: "FY Unknown", quarter: "Q1", month: "Apr", monthOrder: 0, isoDate: String(dateStr || "1970-01-01") };
    }
    const year = d.getFullYear();
    const mIdx = d.getMonth();
    const fyStartYear = mIdx >= 3 ? year : year - 1;
    const fy = `FY ${fyStartYear}-${fyStartYear + 1}`;
    const fiscalOrder = (mIdx + 9) % 12;
    const month = FISCAL_MONTHS[fiscalOrder];
    const quarter = fiscalOrder < 3 ? "Q1" : fiscalOrder < 6 ? "Q2" : fiscalOrder < 9 ? "Q3" : "Q4";
    const isoDate = `${year}-${String(mIdx + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return { fy, quarter, month, monthOrder: fiscalOrder, isoDate };
}

function ingestPayload(payload, isLive) {
    const data = payload.data || {};
    const rawProducts = data["PRODUCT"] || [];
    const rawPurchases = data["PURCHASE & INVENTORY"] || [];
    const rawSales = data["SALE"] || [];

    rawProductsMap.clear();
    productCatalogList = [];

    rawProducts.forEach(row => {
        const code = normCode(row["Product Code"]);
        if (!code) return;
        const prod = {
            code,
            description: String(row["Product Description"] || code).trim(),
            brand: String(row["Brand"] || "Unassigned").trim(),
            category: String(row["Category"] || "General").trim(),
            size: String(row["Size"] || "Standard").trim(),
            ah: String(row["AH"] !== undefined && row["AH"] !== "" ? row["AH"] : "0").trim(),
            unitPrice: parseNum(row["Unit Price"]),
            avgUnitCost: parseNum(row["Avg. Unit Cost"]),
            stockBalance: 0,
            latestFifoCost: parseNum(row["Avg. Unit Cost"])
        };
        rawProductsMap.set(code, prod);
        productCatalogList.push(prod);
    });

    purchaseRows = [];
    inventoryRows = [];

    rawPurchases.forEach((row, idx) => {
        const code = normCode(row["Product Code"]);
        if (!code) return;
        const prod = rawProductsMap.get(code) || {
            code,
            description: String(row["Product Description"] || code).trim(),
            brand: "Unassigned",
            category: "General",
            size: "Standard",
            ah: "0",
            unitPrice: 0,
            avgUnitCost: 0
        };

        const fiscal = getFiscalInfo(row["Receiving Date"]);
        const qty = parseNum(row["Quantity"]);
        const costPrice = parseNum(row["Cost Price"]) || prod.avgUnitCost;
        const costTotal = parseNum(row["Cost Total"]) || (qty * costPrice);
        const soldQty = parseNum(row["Sold Qty"]);
        const balQty = row["Balance Qty"] !== undefined && row["Balance Qty"] !== "" ? parseNum(row["Balance Qty"]) : Math.max(0, qty - soldQty);
        const cogs = parseNum(row["COGS"]) || (soldQty * costPrice);
        const valuation = row["Valuation"] !== undefined && row["Valuation"] !== "" ? parseNum(row["Valuation"]) : (balQty * costPrice);
        const aging = parseNum(row["Aging (Month)"]);
        const saleValue = parseNum(row["Sale Value"]) || (qty * prod.unitPrice);
        const potentialRetail = balQty * prod.unitPrice;
        const unrealizedGP = potentialRetail - valuation;
        const agingBucket = aging > 12 ? ">12M" : aging > 6 ? "7-12M" : aging > 3 ? "4-6M" : "0-3M";

        const enriched = {
            id: `PO-${idx}`,
            poNo: String(row["PO No."] || `PO-${idx + 1}`).trim(),
            status: String(row["Status"] || "Received").trim(),
            date: fiscal.isoDate,
            fy: fiscal.fy,
            quarter: fiscal.quarter,
            month: fiscal.month,
            monthOrder: fiscal.monthOrder,
            code,
            description: prod.description,
            brand: prod.brand,
            category: prod.category,
            size: prod.size,
            ah: prod.ah,
            unitPrice: prod.unitPrice,
            qty,
            costPrice,
            costTotal,
            soldQty,
            balQty,
            cogs,
            valuation,
            aging,
            agingBucket,
            saleValue,
            potentialRetail,
            unrealizedGP
        };

        purchaseRows.push(enriched);
        inventoryRows.push(enriched);

        if (rawProductsMap.has(code)) {
            const pRef = rawProductsMap.get(code);
            pRef.stockBalance += balQty;
            if (balQty > 0 && costPrice > 0) {
                pRef.latestFifoCost = costPrice;
            }
        }
    });

    saleRows = [];
    rawSales.forEach((row, idx) => {
        const code = normCode(row["Product Code"]);
        if (!code) return;
        const prod = rawProductsMap.get(code) || {
            code,
            description: String(row["Product Description"] || code).trim(),
            brand: "Unassigned",
            category: "General",
            size: "Standard",
            ah: "0",
            unitPrice: 0,
            avgUnitCost: 0
        };

        const fiscal = getFiscalInfo(row["Invoice Date"]);
        const qtySold = parseNum(row["Quantity Sold"]);
        const grossSales = parseNum(row["Sale Amount"]) || (qtySold * prod.unitPrice);
        const discAmount = parseNum(row["Discount amount"]);
        const netSales = row["Sales after Discount"] !== undefined && row["Sales after Discount"] !== ""
            ? parseNum(row["Sales after Discount"])
            : (grossSales - discAmount);
        const totalCogs = parseNum(row["TOTAL COGS (MYOB)"]) || (qtySold * prod.avgUnitCost);
        const grossProfit = netSales - totalCogs;
        const gmPct = netSales > 0 ? (grossProfit / netSales) * 100 : 0;

        saleRows.push({
            id: `INV-${idx}`,
            invoiceNo: String(row["Invoice Number"] || `INV-${idx + 1}`).trim(),
            date: fiscal.isoDate,
            fy: fiscal.fy,
            quarter: fiscal.quarter,
            month: fiscal.month,
            monthOrder: fiscal.monthOrder,
            rep: String(row["Sales Rep"] || "Unassigned").trim(),
            customer: String(row["Customer"] || "Walk-In Customer").trim(),
            code,
            description: prod.description,
            brand: prod.brand,
            category: prod.category,
            size: prod.size,
            ah: prod.ah,
            qtySold,
            grossSales,
            discAmount,
            netSales,
            totalCogs,
            grossProfit,
            gmPct
        });
    });

    const badge = document.getElementById("dataSourceBadge");
    if (isLive) {
        badge.className = "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30";
        badge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>Live Google Sheets`;
    } else {
        badge.className = "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30";
        badge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>Demo Dataset`;
    }
    document.getElementById("lastUpdatedLabel").textContent = payload.updatedAt || new Date().toLocaleTimeString();

    buildSlicerCatalogs();
    populateCompareSelectors();
    renderMultiSelectBar();
    renderAll();

    if (!hasInitializedQuoteDemo && productCatalogList.length > 0) {
        hasInitializedQuoteDemo = true;
        const initialItems = productCatalogList.filter(p => p.stockBalance > 0).slice(0, 2);
        (initialItems.length ? initialItems : productCatalogList.slice(0, 2)).forEach(p => addProductToQuoteLines(p));
    }
    renderQuoteCatalogList();
    renderQuotationLinesTable();
}