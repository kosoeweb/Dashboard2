/* ============================================================================
   1. DEPLOYMENT CONFIGURATION (Replace this file on GitHub Pages to update)
   ============================================================================ */
const APP_CONFIG = {
    DEFAULT_WEB_APP_URL: "https://script.google.com/macros/s/AKfycbwYeEdlag147jht1CE43MOrpjoIu_sw-28SUhAgLuCVaGVtO6w5lI5__zTTJ8B4Ld1CsA/exec",
    DEFAULT_BRAND_LOGO_URL: "https://drive.google.com/file/d/1dUdfWTXCazcaW4o3Vhm_M0_-KBIwxhnl/view?usp=drive_link",
    DEFAULT_DASHBOARD_PASSWORD: "110998"
};

const STORAGE_KEYS = {
    API_URL: "ut_bi_webapp_url_v1",
    LOGO_URL: "ut_bi_brand_logo_v1",
    PASSWORD: "ut_bi_password_v1",
    UNLOCKED: "ut_bi_session_unlocked_v1"
};

const FISCAL_MONTHS = ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];

/* ============================================================================
   2. BUILT-IN DEMO DATASET
   ============================================================================ */
const SAMPLE_API_PAYLOAD = {
    updatedAt: "Demo Dataset (Connect Web App API for Live Sync)",
    data: {
        "PRODUCT": [
            { "Product Code": "119910100", "Product Description": "ROCKET MF Battery 120 Ah (N120)", "Brand": "ROCKET", "Category": "MF", "Size": "N120", "AH": 120, "Unit Price": 385000, "Avg. Unit Cost": 272000 },
            { "Product Code": "119910101", "Product Description": "ROCKET MF Battery 135 Ah (N135)", "Brand": "ROCKET", "Category": "MF", "Size": "N135", "AH": 135, "Unit Price": 425000, "Avg. Unit Cost": 298000 },
            { "Product Code": "119910102", "Product Description": "ROCKET MF Battery 150 Ah (N150)", "Brand": "ROCKET", "Category": "MF", "Size": "N150", "AH": 150, "Unit Price": 475000, "Avg. Unit Cost": 332000 },
            { "Product Code": "119910103", "Product Description": "ROCKET MF Battery 200 Ah (N200)", "Brand": "ROCKET", "Category": "MF", "Size": "N200", "AH": 200, "Unit Price": 610000, "Avg. Unit Cost": 428000 },
            { "Product Code": "119910105", "Product Description": "ROCKET MF Battery 45 Ah (NS60L)", "Brand": "ROCKET", "Category": "MF", "Size": "NS60L", "AH": 45, "Unit Price": 158000, "Avg. Unit Cost": 110000 },
            { "Product Code": "119910111", "Product Description": "ROCKET MF Battery 70 Ah (NX110-5L)", "Brand": "ROCKET", "Category": "MF", "Size": "NX110-5L", "AH": 70, "Unit Price": 235000, "Avg. Unit Cost": 164000 },
            { "Product Code": "119910115", "Product Description": "ROCKET MF Battery 90 Ah (NX120-7L)", "Brand": "ROCKET", "Category": "MF", "Size": "NX120-7L", "AH": 90, "Unit Price": 295000, "Avg. Unit Cost": 206000 },
            { "Product Code": "220110201", "Product Description": "INCOE Dry Charge Battery 120 Ah (N120)", "Brand": "INCOE", "Category": "Dry Charge", "Size": "N120", "AH": 120, "Unit Price": 340000, "Avg. Unit Cost": 241000 },
            { "Product Code": "220110202", "Product Description": "INCOE Dry Charge Battery 150 Ah (N150)", "Brand": "INCOE", "Category": "Dry Charge", "Size": "N150", "AH": 150, "Unit Price": 420000, "Avg. Unit Cost": 295000 },
            { "Product Code": "220110203", "Product Description": "INCOE Dry Charge Battery 200 Ah (N200)", "Brand": "INCOE", "Category": "Dry Charge", "Size": "N200", "AH": 200, "Unit Price": 545000, "Avg. Unit Cost": 384000 },
            { "Product Code": "220110204", "Product Description": "INCOE MF Battery 65 Ah (55D23L)", "Brand": "INCOE", "Category": "MF", "Size": "55D23L", "AH": 65, "Unit Price": 205000, "Avg. Unit Cost": 144000 },
            { "Product Code": "220110205", "Product Description": "INCOE Dry Charge Battery 100 Ah (N100)", "Brand": "INCOE", "Category": "Dry Charge", "Size": "N100", "AH": 100, "Unit Price": 290000, "Avg. Unit Cost": 205000 }
        ],
        "PURCHASE & INVENTORY": [
            { "Receiving Date": "2025-05-12", "Status": "Completed", "PO No.": "PO-2505-01", "Product Code": "119910103", "Quantity": 120, "Cost Price": 420000, "Cost Total": 50400000, "Sold Qty": 112, "Balance Qty": 8, "COGS": 47040000, "Valuation": 3360000, "Aging (Month)": 19, "Sale Value": 73200000 },
            { "Receiving Date": "2025-07-18", "Status": "Completed", "PO No.": "PO-2507-04", "Product Code": "220110202", "Quantity": 150, "Cost Price": 290000, "Cost Total": 43500000, "Sold Qty": 135, "Balance Qty": 15, "COGS": 39150000, "Valuation": 4350000, "Aging (Month)": 17, "Sale Value": 63000000 },
            { "Receiving Date": "2025-10-09", "Status": "Completed", "PO No.": "PO-2510-02", "Product Code": "119910102", "Quantity": 180, "Cost Price": 328000, "Cost Total": 59040000, "Sold Qty": 158, "Balance Qty": 22, "COGS": 51824000, "Valuation": 7216000, "Aging (Month)": 14, "Sale Value": 85500000 },
            { "Receiving Date": "2026-01-22", "Status": "Completed", "PO No.": "PO-2601-03", "Product Code": "220110203", "Quantity": 100, "Cost Price": 380000, "Cost Total": 38000000, "Sold Qty": 76, "Balance Qty": 24, "COGS": 28880000, "Valuation": 9120000, "Aging (Month)": 11, "Sale Value": 54500000 },
            { "Receiving Date": "2026-04-14", "Status": "Received", "PO No.": "PO-2604-01", "Product Code": "119910103", "Quantity": 220, "Cost Price": 428000, "Cost Total": 94160000, "Sold Qty": 145, "Balance Qty": 75, "COGS": 62060000, "Valuation": 32100000, "Aging (Month)": 8, "Sale Value": 134200000 },
            { "Receiving Date": "2026-05-19", "Status": "Received", "PO No.": "PO-2605-02", "Product Code": "119910102", "Quantity": 250, "Cost Price": 332000, "Cost Total": 83000000, "Sold Qty": 162, "Balance Qty": 88, "COGS": 53784000, "Valuation": 29216000, "Aging (Month)": 7, "Sale Value": 118750000 },
            { "Receiving Date": "2026-06-25", "Status": "Received", "PO No.": "PO-2606-05", "Product Code": "119910100", "Quantity": 200, "Cost Price": 272000, "Cost Total": 54400000, "Sold Qty": 118, "Balance Qty": 82, "COGS": 32096000, "Valuation": 22304000, "Aging (Month)": 6, "Sale Value": 77000000 },
            { "Receiving Date": "2026-07-11", "Status": "Received", "PO No.": "PO-2607-01", "Product Code": "220110202", "Quantity": 190, "Cost Price": 295000, "Cost Total": 56050000, "Sold Qty": 96, "Balance Qty": 94, "COGS": 28320000, "Valuation": 27730000, "Aging (Month)": 5, "Sale Value": 79800000 },
            { "Receiving Date": "2026-08-20", "Status": "Received", "PO No.": "PO-2608-03", "Product Code": "119910115", "Quantity": 240, "Cost Price": 206000, "Cost Total": 49440000, "Sold Qty": 132, "Balance Qty": 108, "COGS": 27192000, "Valuation": 22248000, "Aging (Month)": 4, "Sale Value": 70800000 },
            { "Receiving Date": "2026-09-15", "Status": "Received", "PO No.": "PO-2609-02", "Product Code": "119910105", "Quantity": 300, "Cost Price": 110000, "Cost Total": 33000000, "Sold Qty": 165, "Balance Qty": 135, "COGS": 18150000, "Valuation": 14850000, "Aging (Month)": 3, "Sale Value": 47400000 },
            { "Receiving Date": "2026-10-28", "Status": "Received", "PO No.": "PO-2610-04", "Product Code": "220110204", "Quantity": 260, "Cost Price": 144000, "Cost Total": 37440000, "Sold Qty": 110, "Balance Qty": 150, "COGS": 15840000, "Valuation": 21600000, "Aging (Month)": 2, "Sale Value": 53300000 },
            { "Receiving Date": "2026-11-16", "Status": "Received", "PO No.": "PO-2611-01", "Product Code": "119910111", "Quantity": 210, "Cost Price": 164000, "Cost Total": 34440000, "Sold Qty": 65, "Balance Qty": 145, "COGS": 10660000, "Valuation": 23780000, "Aging (Month)": 1, "Sale Value": 49350000 }
        ],
        "SALE": [
            { "Invoice Date": "2025-04-18", "Invoice Number": "INV-250401", "Sales Rep": "Kyaw Thu Win", "Customer": "Octagon Co., Ltd.", "Product Code": "119910103", "Quantity Sold": 42, "Sale Amount": 25620000, "Discount%": 3, "Discount amount": 768600, "Sales after Discount": 24851400, "TOTAL COGS (MYOB)": 17640000 },
            { "Invoice Date": "2025-06-14", "Invoice Number": "INV-250612", "Sales Rep": "Aung Ko Latt", "Customer": "Shwe Taung Engineering", "Product Code": "220110202", "Quantity Sold": 65, "Sale Amount": 27300000, "Discount%": 2, "Discount amount": 546000, "Sales after Discount": 26754000, "TOTAL COGS (MYOB)": 18850000 },
            { "Invoice Date": "2025-08-22", "Invoice Number": "INV-250819", "Sales Rep": "Su Myat Noe", "Customer": "Asia World Port Terminal", "Product Code": "119910102", "Quantity Sold": 74, "Sale Amount": 35150000, "Discount%": 4, "Discount amount": 1406000, "Sales after Discount": 33744000, "TOTAL COGS (MYOB)": 24272000 },
            { "Invoice Date": "2025-11-09", "Invoice Number": "INV-251105", "Sales Rep": "Kyaw Thu Win", "Customer": "Max Myanmar Construction", "Product Code": "119910103", "Quantity Sold": 55, "Sale Amount": 33550000, "Discount%": 3, "Discount amount": 1006500, "Sales after Discount": 32543500, "TOTAL COGS (MYOB)": 23100000 },
            { "Invoice Date": "2026-01-27", "Invoice Number": "INV-260114", "Sales Rep": "Thiha Zaw", "Customer": "Myawaddy Trading", "Product Code": "220110203", "Quantity Sold": 48, "Sale Amount": 26160000, "Discount%": 2.5, "Discount amount": 654000, "Sales after Discount": 25506000, "TOTAL COGS (MYOB)": 18240000 },
            { "Invoice Date": "2026-03-15", "Invoice Number": "INV-260321", "Sales Rep": "Aung Ko Latt", "Customer": "Golden Land Transport", "Product Code": "119910100", "Quantity Sold": 60, "Sale Amount": 23100000, "Discount%": 2, "Discount amount": 462000, "Sales after Discount": 22638000, "TOTAL COGS (MYOB)": 16320000 },
            { "Invoice Date": "2026-04-21", "Invoice Number": "INV-260408", "Sales Rep": "Kyaw Thu Win", "Customer": "Octagon Co., Ltd.", "Product Code": "119910103", "Quantity Sold": 68, "Sale Amount": 41480000, "Discount%": 3, "Discount amount": 1244400, "Sales after Discount": 40235600, "TOTAL COGS (MYOB)": 29104000 },
            { "Invoice Date": "2026-05-16", "Invoice Number": "INV-260511", "Sales Rep": "Su Myat Noe", "Customer": "Asia World Port Terminal", "Product Code": "119910102", "Quantity Sold": 82, "Sale Amount": 38950000, "Discount%": 3.5, "Discount amount": 1363250, "Sales after Discount": 37586750, "TOTAL COGS (MYOB)": 27224000 },
            { "Invoice Date": "2026-06-25", "Invoice Number": "INV-260619", "Sales Rep": "Kyaw Thu Win", "Customer": "Shwe Taung Engineering", "Product Code": "119910100", "Quantity Sold": 72, "Sale Amount": 27720000, "Discount%": 2, "Discount amount": 554400, "Sales after Discount": 27165600, "TOTAL COGS (MYOB)": 19584000 },
            { "Invoice Date": "2026-07-19", "Invoice Number": "INV-260722", "Sales Rep": "Aung Ko Latt", "Customer": "Max Myanmar Construction", "Product Code": "220110202", "Quantity Sold": 64, "Sale Amount": 26880000, "Discount%": 2.5, "Discount amount": 672000, "Sales after Discount": 26208000, "TOTAL COGS (MYOB)": 18880000 },
            { "Invoice Date": "2026-08-14", "Invoice Number": "INV-260809", "Sales Rep": "Thiha Zaw", "Customer": "Golden Land Transport", "Product Code": "119910115", "Quantity Sold": 90, "Sale Amount": 26550000, "Discount%": 3, "Discount amount": 796500, "Sales after Discount": 25753500, "TOTAL COGS (MYOB)": 18540000 },
            { "Invoice Date": "2026-09-24", "Invoice Number": "INV-260917", "Sales Rep": "Su Myat Noe", "Customer": "Yoma Fleet Services", "Product Code": "119910105", "Quantity Sold": 125, "Sale Amount": 19750000, "Discount%": 1.5, "Discount amount": 296250, "Sales after Discount": 19453750, "TOTAL COGS (MYOB)": 13750000 },
            { "Invoice Date": "2026-10-12", "Invoice Number": "INV-261004", "Sales Rep": "Kyaw Thu Win", "Customer": "Octagon Co., Ltd.", "Product Code": "119910103", "Quantity Sold": 77, "Sale Amount": 46970000, "Discount%": 4, "Discount amount": 1878800, "Sales after Discount": 45091200, "TOTAL COGS (MYOB)": 32956000 },
            { "Invoice Date": "2026-11-28", "Invoice Number": "INV-261125", "Sales Rep": "Aung Ko Latt", "Customer": "Myawaddy Trading", "Product Code": "220110204", "Quantity Sold": 95, "Sale Amount": 19475000, "Discount%": 2, "Discount amount": 389500, "Sales after Discount": 19085500, "TOTAL COGS (MYOB)": 13680000 },
            { "Invoice Date": "2026-12-08", "Invoice Number": "INV-261203", "Sales Rep": "Su Myat Noe", "Customer": "Yoma Fleet Services", "Product Code": "119910111", "Quantity Sold": 65, "Sale Amount": 15275000, "Discount%": 1, "Discount amount": 152750, "Sales after Discount": 15122750, "TOTAL COGS (MYOB)": 10660000 }
        ]
    }
};

/* ============================================================================
   3. SHARED APPLICATION STATE & FORMATTING HELPERS
   ============================================================================ */
let rawProductsMap = new Map();
let productCatalogList = [];
let purchaseRows = [];
let inventoryRows = [];
let saleRows = [];

let activeModuleTab = "sale";
let topRankDimension = "size";
let invActiveOnly = true;
let invRespectPeriod = false;
let ledgerSearchTerm = "";

let filters = {
    fy: new Set(),
    quarter: new Set(),
    month: new Set(),
    brand: new Set(),
    category: new Set(),
    size: new Set(),
    ah: new Set(),
    productCode: new Set(),
    description: new Set(),
    rep: new Set(),
    customer: new Set(),
    poNo: new Set(),
    agingBucket: new Set()
};

let openMultiSelectKey = null;
let msSearchQueries = {};
let slicerOptionsCatalog = {
    fy: [],
    quarter: [
        { val: "Q1", label: "Q1 (Apr-Jun)" },
        { val: "Q2", label: "Q2 (Jul-Sep)" },
        { val: "Q3", label: "Q3 (Oct-Dec)" },
        { val: "Q4", label: "Q4 (Jan-Mar)" }
    ],
    month: FISCAL_MONTHS.map(m => ({ val: m, label: m })),
    brand: [],
    category: [],
    size: [],
    ah: [],
    productCode: [],
    description: [],
    rep: [],
    customer: []
};

let compareState = {
    enabled: false,
    dimension: "FY",
    targetA: "",
    targetB: ""
};

let tableSortState = {
    left: { key: "date", dir: "desc" },
    right: { key: "netSales", dir: "desc" }
};

let chartInstances = { left: null, mid: null, right: null };
let quoteSelectedCatalogCodes = new Set();
let quoteLines = [];
let hasInitializedQuoteDemo = false;

function formatCompactMMK(num) {
    const n = Number(num) || 0;
    const abs = Math.abs(n);
    const sign = n < 0 ? "-" : "";
    if (abs >= 1e9) return `${sign}${(abs / 1e9).toFixed(2)}B Ks`;
    if (abs >= 1e6) return `${sign}${(abs / 1e6).toFixed(2)}M Ks`;
    if (abs >= 1e3) return `${sign}${(abs / 1e3).toFixed(1)}K Ks`;
    return `${sign}${Math.round(abs).toLocaleString()} Ks`;
}

function formatShortAxis(num) {
    const abs = Math.abs(num);
    if (abs >= 1e9) return `${(num / 1e9).toFixed(1)}B`;
    if (abs >= 1e6) return `${(num / 1e6).toFixed(0)}M`;
    if (abs >= 1e3) return `${(num / 1e3).toFixed(0)}K`;
    return num;
}

function escapeHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

let toastTimer = null;
function showToast(msg, type = "info") {
    const banner = document.getElementById("toastBanner");
    const icon = document.getElementById("toastIcon");
    const text = document.getElementById("toastMessage");
    if (!banner || !icon || !text) return;

    text.textContent = msg;
    icon.className = type === "success"
        ? "fa-solid fa-circle-check text-emerald-400"
        : type === "error"
            ? "fa-solid fa-circle-exclamation text-rose-400"
            : "fa-solid fa-circle-info text-pbi-cyan";

    banner.classList.remove("hidden");
    banner.classList.add("flex");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        banner.classList.add("hidden");
        banner.classList.remove("flex");
    }, 3500);
}
