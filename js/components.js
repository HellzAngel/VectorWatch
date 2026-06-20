// VectorWatch AI Observability — Component Library Rendering Logic

(function() {
  const Components = {};

  // Render Metric Card
  Components.MetricCard = (container, { title, value, change, isUp, sparklineData, iconHtml }) => {
    if (!container) return;
    
    const card = document.createElement('div');
    card.className = 'glass-panel metric-card anim-slide-up';
    
    const changeClass = isUp ? 'up' : 'down';
    const changeIcon = isUp ? '↑' : '↓';
    
    card.innerHTML = `
      <div class="metric-header">
        <span>${title}</span>
        ${iconHtml || ''}
      </div>
      <div class="metric-value-container">
        <div>
          <div class="metric-value">${value}</div>
          ${change !== undefined ? `
            <span class="metric-change ${changeClass}">
              <span>${changeIcon} ${Math.abs(change)}%</span>
            </span>
          ` : ''}
        </div>
        ${sparklineData ? `
          <canvas class="metric-sparkline" width="90" height="35"></canvas>
        ` : ''}
      </div>
    `;
    
    container.appendChild(card);
    
    // Draw sparkline if data provided
    if (sparklineData) {
      const canvas = card.querySelector('canvas');
      // Delay slightly for render bounding boxes to compute properly
      setTimeout(() => {
        window.VectorWatchCharts.Sparkline(canvas, sparklineData, isUp ? '#10b981' : '#ef4444');
      }, 50);
    }
  };

  // Render Data Table with pagination, custom rendering, and row clicking
  Components.DataTable = (container, { columns, rows, onRowClick, emptyMessage = 'No items found.' }) => {
    if (!container) return;
    container.innerHTML = '';

    if (rows.length === 0) {
      container.innerHTML = `
        <div style="padding: var(--space-xl); text-align: center; color: var(--text-secondary);">
          ${emptyMessage}
        </div>
      `;
      return;
    }

    const tableWrapper = document.createElement('div');
    tableWrapper.className = 'table-container';

    const table = document.createElement('table');
    table.className = 'custom-table';

    // Header
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    columns.forEach(col => {
      const th = document.createElement('th');
      th.textContent = col.label;
      if (col.width) th.style.width = col.width;
      headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);

    // Body
    const tbody = document.createElement('tbody');
    rows.forEach((row, rowIdx) => {
      const tr = document.createElement('tr');
      if (onRowClick) {
        tr.addEventListener('click', () => onRowClick(row, rowIdx));
      }
      
      columns.forEach(col => {
        const td = document.createElement('td');
        if (col.render) {
          const val = col.render(row[col.key], row);
          if (val instanceof HTMLElement) {
            td.appendChild(val);
          } else {
            td.innerHTML = val;
          }
        } else {
          td.textContent = row[col.key] !== undefined ? row[col.key] : '';
        }
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    tableWrapper.appendChild(table);
    container.appendChild(tableWrapper);
  };

  // Toast Notification Trigger
  Components.showToast = (message, type = 'success') => {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = type === 'success' ? 
      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>` : 
      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;

    toast.innerHTML = `
      ${icon}
      <span>${message}</span>
    `;
    container.appendChild(toast);

    // Trigger animate-in
    setTimeout(() => toast.classList.add('show'), 50);

    // Auto-remove toast
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 3500);
  };

  // Render trace spans timeline (waterfall chart)
  Components.Timeline = (container, spans, activeSpanId, onSpanClick) => {
    if (!container) return;
    container.innerHTML = '';

    const rootSpan = spans.find(s => s.parentId === null);
    if (!rootSpan) return;

    const totalDuration = rootSpan.duration;
    const rootStart = new Date(rootSpan.startTime).getTime();

    const waterfall = document.createElement('div');
    waterfall.className = 'waterfall-container';

    // Header
    const header = document.createElement('div');
    header.className = 'waterfall-header';
    header.innerHTML = `
      <div>Span Activity</div>
      <div>Type</div>
      <div>Duration</div>
      <div>Timeline (Total: ${totalDuration.toFixed(2)}s)</div>
    `;
    waterfall.appendChild(header);

    // Sort spans depth-first (recursively build tree)
    const sortedSpans = [];
    const buildTree = (parentId, depth) => {
      const children = spans.filter(s => s.parentId === parentId);
      children.forEach(child => {
        sortedSpans.push({ ...child, depth });
        buildTree(child.id, depth + 1);
      });
    };

    sortedSpans.push({ ...rootSpan, depth: 0 });
    buildTree(rootSpan.id, 1);

    sortedSpans.forEach(span => {
      const row = document.createElement('div');
      row.className = `waterfall-row ${span.id === activeSpanId ? 'active' : ''}`;
      row.style.setProperty('--depth', span.depth);
      
      row.addEventListener('click', () => onSpanClick(span));

      // Calculate bar offsets relative to root
      const spanStart = new Date(span.startTime).getTime();
      const relativeStart = ((spanStart - rootStart) / 1000) / totalDuration;
      const relativeWidth = span.duration / totalDuration;
      
      const leftPct = Math.max(0, Math.min(100, relativeStart * 100));
      const widthPct = Math.max(1, Math.min(100 - leftPct, relativeWidth * 100));

      const typeBadge = span.type === 'llm' ? 'badge-success' : 
                         span.type === 'embedding' ? 'badge-info' : 
                         span.type === 'tool' ? 'badge-warning' : 'badge-neutral';

      row.innerHTML = `
        <div class="waterfall-name">
          <svg class="waterfall-arrow" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"></polyline></svg>
          <span style="font-weight: 550; color: var(--text-primary); text-overflow: ellipsis; white-space: nowrap; overflow: hidden;">${span.name}</span>
        </div>
        <div>
          <span class="badge ${typeBadge}">${span.type.toUpperCase()}</span>
        </div>
        <div class="mono">${span.duration.toFixed(3)}s</div>
        <div class="waterfall-bar-cell">
          <div class="waterfall-bar ${span.type}" style="left: ${leftPct}%; width: ${widthPct}%;" data-tooltip="${span.duration.toFixed(3)}s"></div>
        </div>
      `;

      waterfall.appendChild(row);
    });

    container.appendChild(waterfall);
  };

  // Reusable JSON Pre-formatter
  Components.CodeBlock = (container, codeData) => {
    if (!container) return;
    container.innerHTML = '';

    const preContainer = document.createElement('div');
    preContainer.className = 'code-block-container';

    const pre = document.createElement('pre');
    pre.className = 'code-block';
    
    let formattedText = '';
    if (typeof codeData === 'object') {
      formattedText = JSON.stringify(codeData, null, 2);
    } else {
      formattedText = String(codeData);
    }

    pre.textContent = formattedText;
    
    // Copy button
    const copyBtn = document.createElement('button');
    copyBtn.className = 'code-copy-btn';
    copyBtn.textContent = 'Copy';
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(formattedText).then(() => {
        copyBtn.textContent = 'Copied!';
        Components.showToast('Copied content to clipboard!');
        setTimeout(() => copyBtn.textContent = 'Copy', 2000);
      });
    });

    preContainer.appendChild(pre);
    preContainer.appendChild(copyBtn);
    container.appendChild(preContainer);
  };

  // Bind to Window
  window.VectorWatchComponents = Components;
})();
