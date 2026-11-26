// Kakeibo Ledger — hand-rolled SVG/HTML chart helpers.
// Pure functions: each returns a string. Accessible via role="img" + <title>.
// Amounts are pre-formatted by callers using fmt from store.js.

function escapeXml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function label(s) {
  // Escape user-visible text for SVG/XML attributes.
  return escapeXml(s);
}

// Vertical bar chart — series of {label, value, color, display?}.
// `display` is an optional preformatted string shown on top of the bar;
// falls back to String(value). height is the SVG viewBox height.
export function barChart(series, { width = 640, height = 220 } = {}) {
  const padTop = 28;
  const padBottom = 34;
  const padX = 8;
  const plotH = height - padTop - padBottom;
  const plotW = width - padX * 2;
  const max = Math.max(...series.map((s) => s.value), 0);
  const n = Math.max(series.length, 1);
  const slot = plotW / n;
  const barW = Math.min(slot * 0.62, 48);

  const parts = [];
  parts.push(
    `<svg role="img" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" class="chart chart-bar">`,
    `<title>Spending bar chart</title>`
  );

  for (const [i, s] of series.entries()) {
    const cx = padX + slot * i + slot / 2;
    const bh = max > 0 ? (s.value / max) * plotH : 0;
    const x = cx - barW / 2;
    const y = padTop + plotH - bh;
    const shown = s.display ?? String(s.value);

    parts.push(
      `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${label(s.color)}"/>`
    );
    if (bh > 0) {
      parts.push(
        `<text x="${cx.toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="10" fill="#444">${label(shown)}</text>`
      );
    }
    parts.push(
      `<text x="${cx.toFixed(1)}" y="${height - 12}" text-anchor="middle" font-size="10" fill="#666">${label(s.label)}</text>`
    );
  }

  parts.push("</svg>");
  return parts.join("");
}

function polar(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.sin(rad), cy - r * Math.cos(rad)];
}

function arcPath(cx, cy, rOuter, rInner, startDeg, endDeg) {
  const [x1, y1] = polar(cx, cy, rOuter, startDeg);
  const [x2, y2] = polar(cx, cy, rOuter, endDeg);
  const [x3, y3] = polar(cx, cy, rInner, endDeg);
  const [x4, y4] = polar(cx, cy, rInner, startDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return (
    `M ${x1.toFixed(2)} ${y1.toFixed(2)}` +
    ` A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}` +
    ` L ${x3.toFixed(2)} ${y3.toFixed(2)}` +
    ` A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}` +
    " Z"
  );
}

// Donut chart — slices of {label, value, color}. `centerLabel` is shown
// inside the ring (preformatted string). size is the SVG viewBox size.
export function donutChart(slices, { size = 200, centerLabel = "" } = {}) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = size / 2 - 6;
  const rInner = rOuter * 0.62;

  const parts = [
    `<svg role="img" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" class="chart chart-donut">`,
    `<title>Spending by category donut chart</title>`,
  ];

  if (total <= 0) {
    parts.push(
      `<circle cx="${cx}" cy="${cy}" r="${(rOuter + rInner) / 2}" fill="none" stroke="#e5e5e5" stroke-width="${rOuter - rInner}"/>`
    );
  } else {
    let deg = 0;
    for (const s of slices) {
      if (s.value <= 0) continue;
      const sweep = (s.value / total) * 360;
      const start = deg;
      const end = Math.min(deg + sweep, 360);
      parts.push(
        `<path d="${arcPath(cx, cy, rOuter, rInner, start, end)}" fill="${label(s.color)}">` +
          `<title>${label(s.label)}: ${label(String(s.value))}</title></path>`
      );
      deg += sweep;
    }
  }

  if (centerLabel) {
    parts.push(
      `<text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="15" font-weight="600" fill="#222">${label(centerLabel)}</text>`,
      `<text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="10" fill="#888">total</text>`
    );
  }

  parts.push("</svg>");
  return parts.join("");
}

function smoothPath(pts) {
  // Simple Catmull-Rom -> Bezier smoothing for a nicer line.
  if (pts.length < 2) return "";
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(i + 2, pts.length - 1)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

// Two-series line chart — points of {label, income, expenses}.
// Income is drawn green, expenses red; values are raw numbers.
export function lineChart(points, { width = 640, height = 240 } = {}) {
  const padTop = 24;
  const padBottom = 34;
  const padX = 32;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;
  const n = Math.max(points.length, 1);
  const max = Math.max(...points.flatMap((p) => [p.income, p.expenses]), 0);

  const xy = (i, value) => {
    const x = padX + (n === 1 ? plotW / 2 : (i / (n - 1)) * plotW);
    const y = padTop + plotH - (max > 0 ? (value / max) * plotH : 0);
    return [x, y];
  };

  const incomePts = points.map((p, i) => xy(i, p.income));
  const expensePts = points.map((p, i) => xy(i, p.expenses));
  const incomePath = smoothPath(incomePts);
  const expensePath = smoothPath(expensePts);

  const parts = [
    `<svg role="img" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" class="chart chart-line">`,
    `<title>Income and expenses trend</title>`,
  ];

  // Baseline.
  parts.push(
    `<line x1="${padX}" y1="${padTop + plotH}" x2="${width - padX}" y2="${padTop + plotH}" stroke="#ddd" stroke-width="1"/>`
  );

  if (incomePath) {
    parts.push(
      `<path d="${incomePath}" fill="none" stroke="#2e9e4f" stroke-width="2.5"/>`
    );
  }
  if (expensePath) {
    parts.push(
      `<path d="${expensePath}" fill="none" stroke="#d64545" stroke-width="2.5"/>`
    );
  }

  for (const [i, p] of points.entries()) {
    const [xi, yi] = incomePts[i];
    const [xe, ye] = expensePts[i];
    parts.push(
      `<circle cx="${xi.toFixed(1)}" cy="${yi.toFixed(1)}" r="3" fill="#2e9e4f"><title>${label(p.label)} income ${label(String(p.income))}</title></circle>`,
      `<circle cx="${xe.toFixed(1)}" cy="${ye.toFixed(1)}" r="3" fill="#d64545"><title>${label(p.label)} expenses ${label(String(p.expenses))}</title></circle>`,
      `<text x="${((xi + xe) / 2).toFixed(1)}" y="${height - 10}" text-anchor="middle" font-size="10" fill="#666">${label(p.label)}</text>`
    );
  }

  parts.push("</svg>");
  return parts.join("");
}

// HTML progress bar — not SVG. pct is clamped to [0,100].
export function progressBar(pct, color = "#4e79a7") {
  const p = Math.max(0, Math.min(pct, 100));
  return (
    `<div class="progress" role="progressbar" aria-valuenow="${p.toFixed(1)}" aria-valuemin="0" aria-valuemax="100">` +
    `<div class="progress-track" style="background:#eee;border-radius:6px;height:10px;overflow:hidden;">` +
    `<div class="progress-fill" style="width:${p.toFixed(1)}%;height:100%;background:${label(color)};border-radius:6px;"></div>` +
    `</div></div>`
  );
}
