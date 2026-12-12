/* ============================================================================
   TRANSPARENT UT BRAND LOGO, PASSWORD LOCK GATE & GITHUB CONFIG EXPORTER
   ============================================================================ */
function getBuiltinUtLogoSvg(heightClass = "h-10") {
    return `
        <svg viewBox="0 0 180 96" class="${heightClass} w-auto select-none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="UT Logo">
            <defs>
                <linearGradient id="utRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#F8FAFC"/>
                    <stop offset="50%" stop-color="#CBD5E1"/>
                    <stop offset="100%" stop-color="#64748B"/>
                </linearGradient>
                <radialGradient id="utCoreGrad" cx="45%" cy="35%" r="65%">
                    <stop offset="0%" stop-color="#FF5A36"/>
                    <stop offset="65%" stop-color="#E11D1D"/>
                    <stop offset="100%" stop-color="#991B1B"/>
                </radialGradient>
                <linearGradient id="utTextGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#FFFFFF"/>
                    <stop offset="100%" stop-color="#E2E8F0"/>
                </linearGradient>
            </defs>
            <ellipse cx="90" cy="48" rx="84" ry="42" fill="url(#utCoreGrad)" stroke="url(#utRimGrad)" stroke-width="7"/>
            <ellipse cx="90" cy="48" rx="77" ry="35" fill="none" stroke="#1E293B" stroke-width="1.5" opacity="0.55"/>
            <text x="88" y="67" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="900" font-style="italic" font-size="56" letter-spacing="-2" fill="#0F172A" opacity="0.35">UT</text>
            <text x="86" y="65" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="900" font-style="italic" font-size="56" letter-spacing="-2" fill="url(#utTextGrad)">UT</text>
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

function stripNearBlackBackground(imgEl) {
    try {
        const canvas = document.createElement("canvas");
        const w = imgEl.naturalWidth || imgEl.width;
        const h = imgEl.naturalHeight || imgEl.height;
        if (!w || !h) return;
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(imgEl, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const d = imageData.data;
        for (let i = 0; i < d.length; i += 4) {
            if (d[i] < 35 && d[i + 1] < 35 && d[i + 2] < 35) {
                d[i + 3] = 0;
            }
        }
        ctx.putImageData(imageData, 0, 0);
        imgEl.src = canvas.toDataURL("image/png");
    } catch (e) {
        // Fallback to CSS mix-blend-mode if CORS prevents pixel read
    }
}

function applyBrandLogo() {
    const rawUrl = localStorage.getItem(STORAGE_KEYS.LOGO_URL) ?? APP_CONFIG.DEFAULT_BRAND_LOGO_URL;
    const logoUrl = normalizeLogoUrl(rawUrl);

    const targets = [
        { id: "headerLogoContainer", h: "h-10", print: false },
        { id: "lockLogoContainer", h: "h-14", print: false },
        { id: "printQuoteLogoContainer", h: "h-12", print: true }
    ];

    targets.forEach(t => {
        const el = document.getElementById(t.id);
        if (!el) return;
        if (!logoUrl) {
            el.innerHTML = getBuiltinUtLogoSvg(t.h);
        } else {
            const blendClass = t.print ? "" : "logo-transparent-blend";
            el.innerHTML = `<img src="${escapeHtml(logoUrl)}" alt="UT Logo" crossorigin="anonymous" onload="stripNearBlackBackground(this)" onerror="handleBrandLogoError('${t.id}', '${t.h}')" class="${t.h} w-auto object-contain ${blendClass}">`;
        }
    });
}

function handleBrandLogoError(containerId, heightClass) {
    const el = document.getElementById(containerId);
    if (el) el.innerHTML = getBuiltinUtLogoSvg(heightClass);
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