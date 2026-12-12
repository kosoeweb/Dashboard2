/* ============================================================================
   TRANSPARENT UT BRAND LOGO, PASSWORD LOCK GATE & GITHUB CONFIG EXPORTER
   ============================================================================ */
function getBuiltinUtLogoSvg(widthPx = 76, heightPx = 40) {
    return `
        <svg width="${widthPx}" height="${heightPx}" viewBox="0 0 180 96" class="block select-none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="UT Logo">
            <ellipse cx="90" cy="48" rx="84" ry="42" fill="#DC2626" stroke="#CBD5E1" stroke-width="7"/>
            <ellipse cx="90" cy="48" rx="77" ry="35" fill="none" stroke="#1E293B" stroke-width="1.5" opacity="0.55"/>
            <text x="88" y="67" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="900" font-style="italic" font-size="56" letter-spacing="-2" fill="#0F172A" opacity="0.35">UT</text>
            <text x="86" y="65" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="900" font-style="italic" font-size="56" letter-spacing="-2" fill="#FFFFFF">UT</text>
        </svg>
    `;
}

function normalizeLogoUrl(url) {
    const raw = String(url || "").trim();
    if (!raw) return "";
    const driveMatch = raw.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || raw.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (driveMatch && driveMatch[1]) {
        return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w400`;
    }
    return raw;
}

function applyBrandLogo() {
    const rawUrl = localStorage.getItem(STORAGE_KEYS.LOGO_URL) ?? APP_CONFIG.DEFAULT_BRAND_LOGO_URL;
    const logoUrl = normalizeLogoUrl(rawUrl);

    const targets = [
        { id: "headerLogoContainer", w: 76, h: 40, hClass: "h-10", print: false },
        { id: "lockLogoContainer", w: 106, h: 56, hClass: "h-14", print: false },
        { id: "printQuoteLogoContainer", w: 90, h: 48, hClass: "h-12", print: true }
    ];

    targets.forEach(t => {
        const el = document.getElementById(t.id);
        if (!el) return;
        if (!logoUrl) {
            el.innerHTML = getBuiltinUtLogoSvg(t.w, t.h);
        } else {
            const blendClass = t.print ? "" : "logo-transparent-blend";
            el.innerHTML = `<img src="${escapeHtml(logoUrl)}" alt="UT Logo" onerror="handleBrandLogoError('${t.id}', ${t.w}, ${t.h})" class="${t.hClass} w-auto max-w-full object-contain ${blendClass}">`;
        }
    });
}

function handleBrandLogoError(containerId, w, h) {
    const el = document.getElementById(containerId);
    if (el) el.innerHTML = getBuiltinUtLogoSvg(w || 76, h || 40);
}

function getConfiguredPassword() {
    const stored = localStorage.getItem(STORAGE_KEYS.PASSWORD);
    return (stored !== null && stored !== "") ? stored : (APP_CONFIG.DEFAULT_DASHBOARD_PASSWORD || "ut2026");
}

function getConfiguredWebAppUrl() {
    const stored = localStorage.getItem(STORAGE_KEYS.API_URL);
    return (stored !== null) ? stored.trim() : (APP_CONFIG.DEFAULT_WEB_APP_URL || "").trim();
}

function checkSessionLockState() {
    const isUnlocked = sessionStorage.getItem(STORAGE_KEYS.UNLOCKED) === "true";
    const lockEl = document.getElementById("lockScreen");
    const rootEl = document.getElementById("dashboardRoot");
    if (isUnlocked) {
        lockEl.classList.add("hidden");
        rootEl.classList.remove("hidden");
    } else {
        lockEl.classList.remove("hidden");
        rootEl.classList.add("hidden");
        setTimeout(() => {
            const inp = document.getElementById("unlockPasswordInput");
            if (inp) inp.focus();
        }, 100);
    }
}

function handleUnlockSubmit(e) {
    e.preventDefault();
    const entered = document.getElementById("unlockPasswordInput").value;
    const expected = getConfiguredPassword();
    const errEl = document.getElementById("unlockErrorMsg");

    if (entered === expected) {
        errEl.classList.add("hidden");
        document.getElementById("unlockPasswordInput").value = "";
        sessionStorage.setItem(STORAGE_KEYS.UNLOCKED, "true");
        checkSessionLockState();
        renderAll();
        showToast("Dashboard unlocked successfully", "success");
    } else {
        errEl.classList.remove("hidden");
    }
}

function toggleUnlockVisibility() {
    const inp = document.getElementById("unlockPasswordInput");
    const icon = document.getElementById("unlockEyeIcon");
    if (inp.type === "password") {
        inp.type = "text";
        icon.className = "fa-solid fa-eye-slash";
    } else {
        inp.type = "password";
        icon.className = "fa-solid fa-eye";
    }
}

function lockDashboard() {
    sessionStorage.removeItem(STORAGE_KEYS.UNLOCKED);
    checkSessionLockState();
}

function openApiModal() {
    document.getElementById("apiUrlInput").value = getConfiguredWebAppUrl();
    document.getElementById("brandLogoUrlInput").value = localStorage.getItem(STORAGE_KEYS.LOGO_URL) ?? APP_CONFIG.DEFAULT_BRAND_LOGO_URL;
    document.getElementById("dashboardPasswordInput").value = getConfiguredPassword();
    const modal = document.getElementById("apiModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
}

function closeApiModal() {
    const modal = document.getElementById("apiModal");
    modal.classList.add("hidden");
    modal.classList.remove("flex");
}

function saveSettingsAndConnect() {
    const newUrl = document.getElementById("apiUrlInput").value.trim();
    const newLogo = document.getElementById("brandLogoUrlInput").value.trim();
    const newPass = document.getElementById("dashboardPasswordInput").value.trim() || "ut2026";

    localStorage.setItem(STORAGE_KEYS.API_URL, newUrl);
    localStorage.setItem(STORAGE_KEYS.LOGO_URL, newLogo);
    localStorage.setItem(STORAGE_KEYS.PASSWORD, newPass);

    applyBrandLogo();
    closeApiModal();

    if (newUrl) {
        fetchFromWebApp(newUrl);
    } else {
        ingestPayload(SAMPLE_API_PAYLOAD, false);
        showToast("Settings saved (using built-in demo dataset)", "info");
    }
}

async function exportConfigJsForGithub() {
    const urlVal = document.getElementById("apiUrlInput").value.trim() || getConfiguredWebAppUrl();
    const logoVal = document.getElementById("brandLogoUrlInput").value.trim() || (localStorage.getItem(STORAGE_KEYS.LOGO_URL) ?? APP_CONFIG.DEFAULT_BRAND_LOGO_URL);
    const passVal = document.getElementById("dashboardPasswordInput").value.trim() || getConfiguredPassword();

    try {
        const res = await fetch("config.js");
        let cfgText = await res.text();
        const newConfigBlock = `const APP_CONFIG = {\n    DEFAULT_WEB_APP_URL: ${JSON.stringify(urlVal)},\n    DEFAULT_BRAND_LOGO_URL: ${JSON.stringify(logoVal)},\n    DEFAULT_DASHBOARD_PASSWORD: ${JSON.stringify(passVal)}\n};`;
        cfgText = cfgText.replace(/const APP_CONFIG = \{[\s\S]*?\};/, newConfigBlock);

        const blob = new Blob([cfgText], { type: "application/javascript;charset=utf-8" });
        const downloadUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = downloadUrl;
        a.download = "config.js";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(downloadUrl);
        showToast("Exported config.js — upload to GitHub to apply across all devices", "success");
    } catch (e) {
        showToast("Copy values into APP_CONFIG inside config.js manually when running offline", "info");
    }
}