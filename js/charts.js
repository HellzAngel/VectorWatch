// VectorWatch AI Observability — Custom Canvas Charting Library

(function() {
  const ChartEngine = {};

  // Theme Colors Helper — reads live CSS variables so charts match the current theme
  const getThemeColors = () => {
    const style = getComputedStyle(document.documentElement);
    const isDark = document.body.classList.contains('dark-mode');
    return {
      textPrimary:   isDark ? '#0f172a' === style.getPropertyValue('--text-primary').trim() ? '#f9fafb' : style.getPropertyValue('--text-primary').trim() : '#0f172a',
      textSecondary: isDark ? '#9ca3af' : '#475569',
      gridColor:     isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.07)',
      borderColor:   isDark ? '#090d16' : '#ffffff',
      emptySegColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)',
      bg:            isDark ? '#111827' : '#ffffff'
    };
  };

  // High-DPI canvas setup
  const setupCanvas = (canvas) => {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width  = rect.width  || canvas.offsetWidth  || 400;
    const height = rect.height || canvas.offsetHeight || 200;
    canvas.width  = width  * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    return { ctx, width, height };
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Sparkline
  // ─────────────────────────────────────────────────────────────────────────
  ChartEngine.Sparkline = (canvas, dataPoints, color = '#818cf8') => {
    if (!canvas || !dataPoints || dataPoints.length < 2) return;
    const { ctx, width, height } = setupCanvas(canvas);
    ctx.clearRect(0, 0, width, height);

    const max = Math.max(...dataPoints) * 1.1 || 1;
    const min = Math.min(...dataPoints) * 0.9;
    const range = max - min || 1;

    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.lineCap  = 'round';
    ctx.lineJoin = 'round';

    dataPoints.forEach((val, i) => {
      const x = (i / (dataPoints.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 6) - 3;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Gradient fill
    const lastX = width;
    ctx.lineTo(lastX, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, color + '33');
    grad.addColorStop(1, color + '00');
    ctx.fillStyle = grad;
    ctx.fill();
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Line / Area Chart
  // ─────────────────────────────────────────────────────────────────────────
  ChartEngine.Line = (canvas, datasets, labels, options = {}) => {
    if (!canvas) return;
    const { ctx, width, height } = setupCanvas(canvas);
    ctx.clearRect(0, 0, width, height);

    const pad = { top: 24, right: 24, bottom: 44, left: 56 };
    const cw  = width  - pad.left - pad.right;
    const ch  = height - pad.top  - pad.bottom;
    const colors = getThemeColors();

    // Max value
    let maxVal = 0;
    datasets.forEach(ds => { maxVal = Math.max(maxVal, ...ds.data); });
    maxVal = maxVal * 1.15 || 10;

    // Grid + Y labels
    ctx.font = '11px Inter, sans-serif';
    ctx.lineWidth = 1;
    const ySteps = 5;
    for (let i = 0; i <= ySteps; i++) {
      const yVal = (maxVal / ySteps) * i;
      const y    = pad.top + ch - (i / ySteps) * ch;
      ctx.strokeStyle = colors.gridColor;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      let fmt = yVal >= 1000 ? (yVal / 1000).toFixed(1) + 'k' : yVal.toFixed(options.decimals ?? 0);
      if (options.currency) fmt = '$' + fmt;
      ctx.fillStyle  = colors.textSecondary;
      ctx.textAlign  = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(fmt, pad.left - 8, y);
    }

    // X labels
    const labelStep = Math.max(1, Math.floor(labels.length / 7));
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle    = colors.textSecondary;
    labels.forEach((label, idx) => {
      if (idx % labelStep !== 0) return;
      const x = pad.left + (idx / Math.max(labels.length - 1, 1)) * cw;
      let clean = label;
      if (label && label.includes('-')) {
        const p = label.split('-');
        clean = `${p[1]}/${p[2]}`;
      }
      ctx.fillText(clean, x, pad.top + ch + 10);
    });

    // Datasets
    datasets.forEach(ds => {
      const color = ds.color || '#6366f1';
      const pts = ds.data.map((val, idx) => ({
        x: pad.left + (idx / Math.max(ds.data.length - 1, 1)) * cw,
        y: pad.top + ch - (val / maxVal) * ch
      }));

      // Line
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth   = 2.5;
      ctx.lineCap     = 'round';
      ctx.lineJoin    = 'round';
      pts.forEach((pt, idx) => {
        if (idx === 0) { ctx.moveTo(pt.x, pt.y); return; }
        const prev = pts[idx - 1];
        const cpX1 = prev.x + (pt.x - prev.x) / 3;
        const cpX2 = prev.x + 2 * (pt.x - prev.x) / 3;
        ctx.bezierCurveTo(cpX1, prev.y, cpX2, pt.y, pt.x, pt.y);
      });
      ctx.stroke();

      // Area fill
      if (pts.length > 0) {
        ctx.lineTo(pts[pts.length - 1].x, pad.top + ch);
        ctx.lineTo(pts[0].x, pad.top + ch);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + ch);
        grad.addColorStop(0, color + '28');
        grad.addColorStop(1, color + '00');
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // Data points (only when there are few)
      if (pts.length <= 35) {
        pts.forEach(pt => {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
          ctx.fillStyle   = color;
          ctx.strokeStyle = colors.borderColor;
          ctx.lineWidth   = 2;
          ctx.fill();
          ctx.stroke();
        });
      }
    });
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Donut Chart
  // ─────────────────────────────────────────────────────────────────────────
  ChartEngine.Donut = (canvas, categories, options = {}) => {
    if (!canvas) return;
    const { ctx, width, height } = setupCanvas(canvas);
    ctx.clearRect(0, 0, width, height);

    const cx = width  / 2;
    const cy = height / 2;
    const r  = Math.min(cx, cy) * 0.88;
    const ri = r * 0.62;
    const colors = getThemeColors();
    const total  = categories.reduce((s, c) => s + c.value, 0);

    if (total === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = colors.emptySegColor;
      ctx.fill();
      return;
    }

    let angle = -Math.PI / 2;
    categories.forEach(cat => {
      const sweep = (cat.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r,  angle, angle + sweep);
      ctx.arc(cx, cy, ri, angle + sweep, angle, true);
      ctx.closePath();
      ctx.fillStyle   = cat.color || '#6366f1';
      ctx.fill();
      ctx.strokeStyle = colors.borderColor;
      ctx.lineWidth   = 2;
      ctx.stroke();
      angle += sweep;
    });

    // Center label
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle    = colors.textSecondary;
    ctx.font         = 'bold 15px Inter, sans-serif';
    const label = total >= 1000 ? (total / 1000).toFixed(1) + 'k' : total;
    ctx.fillText(label, cx, cy - 7);
    ctx.font      = '10px Inter, sans-serif';
    ctx.fillStyle = colors.textSecondary;
    ctx.fillText(options.label || 'TOTAL', cx, cy + 11);
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Bar Chart
  // ─────────────────────────────────────────────────────────────────────────
  ChartEngine.Bar = (canvas, categories, values, options = {}) => {
    if (!canvas) return;
    const { ctx, width, height } = setupCanvas(canvas);
    ctx.clearRect(0, 0, width, height);

    const pad = { top: 24, right: 24, bottom: 48, left: 64 };
    const cw  = width  - pad.left - pad.right;
    const ch  = height - pad.top  - pad.bottom;
    const colors = getThemeColors();
    const maxVal = Math.max(...values) * 1.15 || 10;
    const barColors = options.colors || ['#818cf8', '#f87171', '#34d399', '#fbbf24'];

    // Grid + Y labels
    ctx.font  = '11px Inter, sans-serif';
    const ySteps = 4;
    for (let i = 0; i <= ySteps; i++) {
      const yVal = (maxVal / ySteps) * i;
      const y    = pad.top + ch - (i / ySteps) * ch;
      ctx.strokeStyle = colors.gridColor;
      ctx.lineWidth   = 1;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      ctx.fillStyle    = colors.textSecondary;
      ctx.textAlign    = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(yVal.toFixed(1) + (options.unit || ''), pad.left - 8, y);
    }

    // Bars
    const barCount     = categories.length;
    const slotWidth    = cw / barCount;
    const barWidth     = slotWidth * 0.55;
    const barOffset    = (slotWidth - barWidth) / 2;

    categories.forEach((cat, idx) => {
      const val  = values[idx] || 0;
      const x    = pad.left + idx * slotWidth + barOffset;
      const bh   = (val / maxVal) * ch;
      const y    = pad.top + ch - bh;
      const color = barColors[idx % barColors.length];

      // Gradient bar
      const grad = ctx.createLinearGradient(x, y, x, pad.top + ch);
      grad.addColorStop(0, color);
      grad.addColorStop(1, color + '55');
      ctx.fillStyle = grad;
      // Rounded top corners
      const r = Math.min(6, barWidth / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + barWidth - r, y);
      ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + r);
      ctx.lineTo(x + barWidth, pad.top + ch);
      ctx.lineTo(x, pad.top + ch);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fill();

      // Category label
      ctx.fillStyle    = colors.textSecondary;
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'top';
      ctx.font         = '10px Inter, sans-serif';
      ctx.fillText(cat, x + barWidth / 2, pad.top + ch + 8);

      // Value above bar
      ctx.fillStyle    = colors.textSecondary;
      ctx.textBaseline = 'bottom';
      ctx.font         = 'bold 11px Inter, sans-serif';
      ctx.fillText(val.toFixed(2) + (options.unit || ''), x + barWidth / 2, y - 4);
    });
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Activity Heatmap
  // ─────────────────────────────────────────────────────────────────────────
  ChartEngine.Heatmap = (canvas, matrix) => {
    if (!canvas || !matrix) return;
    const { ctx, width, height } = setupCanvas(canvas);
    ctx.clearRect(0, 0, width, height);

    const pad = { top: 14, right: 10, bottom: 22, left: 36 };
    const gw  = width  - pad.left - pad.right;
    const gh  = height - pad.top  - pad.bottom;
    const colors = getThemeColors();
    const days   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const cw     = gw / 24;
    const ch     = gh / 7;

    let maxVal = 1;
    for (let d = 0; d < 7; d++)
      for (let h = 0; h < 24; h++)
        maxVal = Math.max(maxVal, matrix[d][h]);

    // Y labels
    ctx.font         = '9px Inter, sans-serif';
    ctx.fillStyle    = colors.textSecondary;
    ctx.textAlign    = 'right';
    ctx.textBaseline = 'middle';
    days.forEach((day, i) => {
      ctx.fillText(day, pad.left - 6, pad.top + i * ch + ch / 2);
    });

    // Cells
    for (let d = 0; d < 7; d++) {
      for (let h = 0; h < 24; h++) {
        const val = matrix[d][h];
        const x   = pad.left + h * cw;
        const y   = pad.top  + d * ch;
        ctx.beginPath();
        ctx.rect(x + 1, y + 1, cw - 2, ch - 2);
        if (val === 0) {
          ctx.fillStyle = colors.emptySegColor;
        } else {
          const i = val / maxVal;
          ctx.fillStyle = `rgba(249,115,22,${Math.max(0.12, i * 0.92)})`;
        }
        ctx.fill();
      }
    }

    // X labels
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle    = colors.textSecondary;
    for (let h = 0; h < 24; h += 4) {
      ctx.fillText(h + 'h', pad.left + h * cw + cw / 2, pad.top + gh + 5);
    }
  };

  window.VectorWatchCharts = ChartEngine;
})();
