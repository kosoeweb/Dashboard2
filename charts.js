/* ============================================================================
   CHART.JS VISUALIZATION RENDERERS (WITH SAFE ASYNC CROSS-FILTERING)
   ============================================================================ */
function destroyChart(slot) {
    if (chartInstances[slot]) {
        chartInstances[slot].destroy();
        chartInstances[slot] = null;
    }
}

function renderFiscalComboChart(rowsA, rowsB, primaryAccessor, secondaryAccessor, labelA, labelB, colorA, colorB) {
    destroyChart("left");
    const ctx = document.getElementById("leftMainChart").getContext("2d");

    const aggMonthly = (list, fn) => {
        const arr = new Array(12).fill(0);
        list.forEach(r => {
            if (r.monthOrder >= 0 && r.monthOrder < 12) arr[r.monthOrder] += fn(r);
        });
        return arr;
    };

    const dataA1 = aggMonthly(rowsA, primaryAccessor);
    const datasets = compareState.enabled
        ? [
            { type: "bar", label: `${compareState.targetA} (${labelA})`, data: dataA1, backgroundColor: colorA, borderRadius: 4 },
            { type: "bar", label: `${compareState.targetB} (${labelA})`, data: aggMonthly(rowsB, primaryAccessor), backgroundColor: "#F59E0B", borderRadius: 4 }
        ]
        : [
            { type: "bar", label: labelA, data: dataA1, backgroundColor: colorA, borderRadius: 4, order: 2 },
            { type: "line", label: labelB, data: aggMonthly(rowsA, secondaryAccessor), borderColor: colorB, backgroundColor: colorB, borderWidth: 2, pointRadius: 2.5, tension: 0.3, order: 1 }
        ];

    chartInstances.left = new Chart(ctx, {
        data: { labels: FISCAL_MONTHS, datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: "index", intersect: false },
            onClick: (e, elements) => {
                if (!elements || !elements.length) return;
                const clickedMonth = FISCAL_MONTHS[elements[0].index];
                setTimeout(() => toggleCrossFilter("month", clickedMonth), 0);
            },
            plugins: {
                legend: { labels: { color: "#CBD5E1", font: { size: 10 }, boxWidth: 10 } },
                tooltip: { callbacks: { label: c => `${c.dataset.label}: ${formatCompactMMK(c.parsed.y)}` } }
            },
            scales: {
                x: { ticks: { color: "#94A3B8", font: { size: 10 } }, grid: { display: false } },
                y: { ticks: { color: "#94A3B8", font: { size: 10 }, callback: v => formatShortAxis(v) }, grid: { color: "#1E293B" } }
            }
        }
    });
}

function renderAgingBucketChart(rowsA, rowsB = []) {
    destroyChart("left");
    const ctx = document.getElementById("leftMainChart").getContext("2d");
    const buckets = ["0-3M", "4-6M", "7-12M", ">12M"];
    const valsA = buckets.map(b => rowsA.filter(r => r.agingBucket === b).reduce((s, r) => s + r.valuation, 0));

    const datasets = compareState.enabled
        ? [
            { label: `${compareState.targetA} Valuation`, data: valsA, backgroundColor: "#06B6D4", borderRadius: 5 },
            { label: `${compareState.targetB} Valuation`, data: buckets.map(b => rowsB.filter(r => r.agingBucket === b).reduce((s, r) => s + r.valuation, 0)), backgroundColor: "#F59E0B", borderRadius: 5 }
        ]
        : [{ label: "FIFO Valuation", data: valsA, backgroundColor: ["#10B981", "#06B6D4", "#F59E0B", "#F43F5E"], borderRadius: 6 }];

    chartInstances.left = new Chart(ctx, {
        type: "bar",
        data: { labels: buckets, datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            onClick: (e, elements) => {
                if (!elements || !elements.length) return;
                const b = buckets[elements[0].index];
                setTimeout(() => toggleCrossFilter("agingBucket", b), 0);
            },
            plugins: {
                legend: { display: compareState.enabled, labels: { color: "#CBD5E1", font: { size: 10 }, boxWidth: 10 } },
                tooltip: { callbacks: { label: c => `${c.dataset.label}: ${formatCompactMMK(c.parsed.y)}` } }
            },
            scales: {
                x: { ticks: { color: "#CBD5E1", font: { size: 11, weight: "bold" } }, grid: { display: false } },
                y: { ticks: { color: "#94A3B8", font: { size: 10 }, callback: v => formatShortAxis(v) }, grid: { color: "#1E293B" } }
            }
        }
    });
}

function renderTopHorizontalBarChart(rows, metricFn, barColor) {
    destroyChart("mid");
    const ctx = document.getElementById("midBarChart").getContext("2d");

    const keyField = topRankDimension === "code" ? "code"
        : topRankDimension === "ah" ? "ah"
        : topRankDimension === "customer" ? "customer"
        : "size";

    const filterKey = topRankDimension === "code" ? "productCode" : keyField;

    const grouped = new Map();
    rows.forEach(r => {
        const rawKey = String(r[keyField] || "Other");
        grouped.set(rawKey, (grouped.get(rawKey) || 0) + metricFn(r));
    });

    const sorted = Array.from(grouped.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const labels = sorted.map(([k]) => topRankDimension === "ah" ? `${k} Ah` : k);
    const rawKeys = sorted.map(([k]) => k);
    const values = sorted.map(([, v]) => v);

    chartInstances.mid = new Chart(ctx, {
        type: "bar",
        data: {
            labels,
            datasets: [{ data: values, backgroundColor: barColor, borderRadius: 5, barThickness: 15 }]
        },
        options: {
            indexAxis: "y",
            responsive: true,
            maintainAspectRatio: false,
            onClick: (e, elements) => {
                if (!elements || !elements.length) return;
                const k = rawKeys[elements[0].index];
                setTimeout(() => toggleCrossFilter(filterKey, k), 0);
            },
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: c => formatCompactMMK(c.parsed.x) } }
            },
            scales: {
                x: { ticks: { color: "#94A3B8", font: { size: 9 }, callback: v => formatShortAxis(v) }, grid: { color: "#1E293B" } },
                y: { ticks: { color: "#F8FAFC", font: { size: 10, weight: "bold" } }, grid: { display: false } }
            }
        }
    });
}

function renderBrandDonutChart(rows, metricFn) {
    destroyChart("right");
    const ctx = document.getElementById("rightDonutChart").getContext("2d");

    const grouped = new Map();
    rows.forEach(r => {
        const b = r.brand || "Other";
        grouped.set(b, (grouped.get(b) || 0) + metricFn(r));
    });

    const entries = Array.from(grouped.entries()).sort((a, b) => b[1] - a[1]);
    const labels = entries.map(([k]) => k);
    const values = entries.map(([, v]) => v);
    const total = values.reduce((s, v) => s + v, 0);
    const palette = ["#06B6D4", "#F59E0B", "#10B981", "#8B5CF6", "#F43F5E"];

    chartInstances.right = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels,
            datasets: [{ data: values, backgroundColor: palette.slice(0, labels.length), borderColor: "#0F172A", borderWidth: 2 }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "66%",
            onClick: (e, elements) => {
                if (!elements || !elements.length) return;
                const brand = labels[elements[0].index];
                setTimeout(() => toggleCrossFilter("brand", brand), 0);
            },
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: c => `${c.label}: ${formatCompactMMK(c.parsed)}` } }
            }
        }
    });

    document.getElementById("rightDonutLegend").innerHTML = entries.map(([k, v], i) => {
        const pct = total > 0 ? ((v / total) * 100).toFixed(0) : 0;
        return `<span data-key="brand" data-val="${escapeHtml(k)}" onclick="toggleCrossFilter(this.dataset.key, this.dataset.val)" class="inline-flex items-center gap-1 cursor-pointer hover:text-white">
            <span class="w-2 h-2 rounded-full" style="background:${palette[i % palette.length]}"></span>
            <span>${escapeHtml(k)} (${pct}%)</span>
        </span>`;
    }).join("");
}