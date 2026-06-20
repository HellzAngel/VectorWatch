// VectorWatch AI Observability — Traces Page Controller

(function() {
  const Page = {
    selectedTrace: null,
    selectedSpan: null,
    currentPageIndex: 1,
    rowsPerPage: 10,
    activeFilters: {
      search: '',
      status: 'all',
      model: 'all',
      user: 'all'
    }
  };

  Page.mount = (container, paramId) => {
    // Page Shell with split pane
    container.innerHTML = `
      <div class="page-wrapper" style="height: 100%;">
        <div class="page-header">
          <div class="page-title-area">
            <h1 class="page-title">Trace Observability Logs</h1>
            <p class="page-subtitle">Inspect transaction steps, LLM calls, embeddings, cost structures, and agent evaluations.</p>
          </div>
        </div>

        <div class="split-pane">
          <!-- Left Pane (Search, Filters, and Table list) -->
          <div class="pane-list glass-panel" style="padding: var(--space-md);">
            <!-- Filter controls -->
            <div class="filter-bar">
              <div class="filter-group">
                <input type="text" id="trace-search" class="form-control" placeholder="Search Trace ID/Name..." style="width: 200px;">
                
                <select id="filter-status" class="form-control" style="width: 110px; padding: 4px 8px;">
                  <option value="all">Status: All</option>
                  <option value="success">Success</option>
                  <option value="error">Errors</option>
                </select>

                <select id="filter-model" class="form-control" style="width: 140px; padding: 4px 8px;">
                  <option value="all">Model: All</option>
                  <option value="gpt-4o">GPT-4o</option>
                  <option value="claude-3-5-sonnet">Claude 3.5 Sonnet</option>
                  <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                  <option value="llama-3-70b">Llama 3 70B</option>
                </select>

                <select id="filter-user" class="form-control" style="width: 120px; padding: 4px 8px;">
                  <option value="all">User: All</option>
                  <option value="usr_8f2a1b9">usr_8f2a1b9</option>
                  <option value="usr_3c5e8d9">usr_3c5e8d9</option>
                  <option value="usr_1a9b2c3">usr_1a9b2c3</option>
                </select>
              </div>
              <button id="reset-filters" class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.8rem;">Reset</button>
            </div>

            <!-- Table viewport -->
            <div id="traces-table-mount" style="flex-grow: 1; overflow-y: auto;"></div>

            <!-- Pagination bar -->
            <div class="pagination">
              <div class="pagination-info" id="pagination-text">Showing 0-0 of 0</div>
              <div class="pagination-controls">
                <button id="prev-page" class="pagination-btn" disabled>Prev</button>
                <button id="next-page" class="pagination-btn" disabled>Next</button>
              </div>
            </div>
          </div>

          <!-- Right Pane (Detailed Trace visualizer) -->
          <div class="pane-detail" id="trace-detail-pane">
            <div style="height:100%; display:flex; flex-direction:column; justify-content:center; align-items:center; color:var(--text-muted); text-align:center;">
              <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" stroke-width="1.5" fill="none" style="margin-bottom:var(--space-md); opacity:0.4;">
                <circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>
              </svg>
              <h3>No Trace Selected</h3>
              <p style="font-size:0.9rem; max-width:280px; margin-top:4px;">Select a trace run from the list to display intermediate steps and span detail logs.</p>
            </div>
          </div>
        </div>
      </div>
    `;

    // Bind event listeners for filter inputs
    document.getElementById('trace-search').addEventListener('input', (e) => {
      Page.activeFilters.search = e.target.value;
      Page.currentPageIndex = 1;
      Page.renderList();
    });
    document.getElementById('filter-status').addEventListener('change', (e) => {
      Page.activeFilters.status = e.target.value;
      Page.currentPageIndex = 1;
      Page.renderList();
    });
    document.getElementById('filter-model').addEventListener('change', (e) => {
      Page.activeFilters.model = e.target.value;
      Page.currentPageIndex = 1;
      Page.renderList();
    });
    document.getElementById('filter-user').addEventListener('change', (e) => {
      Page.activeFilters.user = e.target.value;
      Page.currentPageIndex = 1;
      Page.renderList();
    });
    document.getElementById('reset-filters').addEventListener('click', () => {
      document.getElementById('trace-search').value = '';
      document.getElementById('filter-status').value = 'all';
      document.getElementById('filter-model').value = 'all';
      document.getElementById('filter-user').value = 'all';
      Page.activeFilters = { search: '', status: 'all', model: 'all', user: 'all' };
      Page.currentPageIndex = 1;
      Page.renderList();
    });

    document.getElementById('prev-page').addEventListener('click', () => {
      if (Page.currentPageIndex > 1) {
        Page.currentPageIndex--;
        Page.renderList();
      }
    });
    document.getElementById('next-page').addEventListener('click', () => {
      Page.currentPageIndex++;
      Page.renderList();
    });

    // Render list initially
    Page.renderList();

    // If ID parameter supplied, select trace immediately
    if (paramId) {
      const trace = window.VectorWatchData.traces.find(t => t.id === paramId);
      if (trace) {
        Page.selectTrace(trace);
      }
    }
  };

  Page.renderList = () => {
    let filtered = window.VectorWatchData.traces;

    // Apply active filters
    if (Page.activeFilters.search) {
      const q = Page.activeFilters.search.toLowerCase();
      filtered = filtered.filter(t => t.id.toLowerCase().includes(q) || t.name.toLowerCase().includes(q));
    }
    if (Page.activeFilters.status !== 'all') {
      filtered = filtered.filter(t => t.status === Page.activeFilters.status);
    }
    if (Page.activeFilters.model !== 'all') {
      filtered = filtered.filter(t => t.model === Page.activeFilters.model);
    }
    if (Page.activeFilters.user !== 'all') {
      filtered = filtered.filter(t => t.userId === Page.activeFilters.user);
    }

    // Paginate
    const totalCount = filtered.length;
    const maxPageIndex = Math.max(1, Math.ceil(totalCount / Page.rowsPerPage));
    if (Page.currentPageIndex > maxPageIndex) Page.currentPageIndex = maxPageIndex;

    const startIdx = (Page.currentPageIndex - 1) * Page.rowsPerPage;
    const endIdx = Math.min(startIdx + Page.rowsPerPage, totalCount);
    const paginatedRows = filtered.slice(startIdx, endIdx);

    // Update Pagination UI
    const prevBtn = document.getElementById('prev-page');
    const nextBtn = document.getElementById('next-page');
    const textInfo = document.getElementById('pagination-text');

    prevBtn.disabled = Page.currentPageIndex === 1;
    nextBtn.disabled = Page.currentPageIndex === maxPageIndex || totalCount === 0;
    textInfo.textContent = totalCount === 0 ? 'Showing 0-0 of 0' : `Showing ${startIdx + 1}-${endIdx} of ${totalCount}`;

    // Render Data Table
    const tableMount = document.getElementById('traces-table-mount');
    const columns = [
      {
        label: 'ID',
        key: 'id',
        width: '75px',
        render: (val, row) => `<span class="mono ${row.id === (Page.selectedTrace ? Page.selectedTrace.id : '') ? 'gradient-text' : ''}" style="font-weight:600;">${val}</span>`
      },
      {
        label: 'Name',
        key: 'name',
        render: (val) => `<strong style="font-size:0.85rem;">${val}</strong>`
      },
      {
        label: 'Latency',
        key: 'duration',
        render: (val) => `<span class="mono">${val.toFixed(2)}s</span>`
      },
      {
        label: 'Cost',
        key: 'cost',
        render: (val) => `<span class="mono" style="color:var(--color-success); font-size:0.8rem;">$${val.toFixed(4)}</span>`
      },
      {
        label: 'Status',
        key: 'status',
        render: (val) => {
          const badgeClass = val === 'success' ? 'badge-success' : 'badge-danger';
          return `<span class="badge ${badgeClass}" style="padding:2px 6px; font-size:0.7rem;">${val.toUpperCase()}</span>`;
        }
      }
    ];

    window.VectorWatchComponents.DataTable(tableMount, {
      columns,
      rows: paginatedRows,
      onRowClick: (row) => {
        Page.selectTrace(row);
      }
    });
  };

  Page.selectTrace = (trace) => {
    Page.selectedTrace = trace;
    
    // Auto-select root span initially
    const rootSpan = trace.spans.find(s => s.parentId === null);
    Page.selectedSpan = rootSpan;

    // Redraw list to highlight active row
    Page.renderList();

    const paneDetail = document.getElementById('trace-detail-pane');
    paneDetail.innerHTML = `
      <div class="trace-detail-header">
        <div>
          <h2 style="font-size:1.35rem; font-weight:700;">${trace.name}</h2>
          <p style="color:var(--text-muted); font-size:0.8rem; margin-top:2px;">
            ID: <span class="mono">${trace.id}</span> | Executed: ${new Date(trace.timestamp).toLocaleString()}
          </p>
        </div>
        <span class="badge ${trace.status === 'success' ? 'badge-success' : 'badge-danger'}" style="font-size:0.8rem; padding: 4px 10px;">
          ${trace.status.toUpperCase()}
        </span>
      </div>

      <!-- Quick Metrics row -->
      <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:var(--space-md);">
        <div class="glass-panel" style="padding:10px; text-align:center;">
          <div style="font-size:0.75rem; color:var(--text-muted); margin-bottom:4px;">Latency</div>
          <div class="mono" style="font-size:1.1rem; font-weight:700;">${trace.duration.toFixed(3)}s</div>
        </div>
        <div class="glass-panel" style="padding:10px; text-align:center;">
          <div style="font-size:0.75rem; color:var(--text-muted); margin-bottom:4px;">Total Cost</div>
          <div class="mono" style="font-size:1.1rem; font-weight:700; color:var(--color-success);">$${trace.cost.toFixed(5)}</div>
        </div>
        <div class="glass-panel" style="padding:10px; text-align:center;">
          <div style="font-size:0.75rem; color:var(--text-muted); margin-bottom:4px;">Token Count</div>
          <div class="mono" style="font-size:1.1rem; font-weight:700;">${trace.tokens}</div>
        </div>
        <div class="glass-panel" style="padding:10px; text-align:center;">
          <div style="font-size:0.75rem; color:var(--text-muted); margin-bottom:4px;">Evaluation</div>
          <div class="mono" style="font-size:1.1rem; font-weight:700; color:#818cf8;">
            ${trace.scores.relevance ? trace.scores.relevance.toFixed(2) : 'N/A'}
          </div>
        </div>
      </div>

      <!-- Waterfall Timeline mount -->
      <h3 style="font-size:1rem; font-weight:600; margin-bottom:var(--space-sm);">Execution Waterfall Spans</h3>
      <div id="waterfall-timeline-mount" style="margin-bottom:var(--space-md);"></div>

      <!-- Span Input / Output Details Card -->
      <div class="span-detail-card" id="span-detail-view-mount"></div>
    `;

    // Render timeline
    window.VectorWatchComponents.Timeline(
      document.getElementById('waterfall-timeline-mount'),
      trace.spans,
      Page.selectedSpan.id,
      (clickedSpan) => {
        Page.selectSpan(clickedSpan);
      }
    );

    // Show span inputs/outputs
    Page.renderSpanDetails();
  };

  Page.selectSpan = (span) => {
    Page.selectedSpan = span;

    // Rerender timeline to update active span background
    window.VectorWatchComponents.Timeline(
      document.getElementById('waterfall-timeline-mount'),
      Page.selectedTrace.spans,
      Page.selectedSpan.id,
      (clickedSpan) => {
        Page.selectSpan(clickedSpan);
      }
    );

    Page.renderSpanDetails();
  };

  Page.renderSpanDetails = () => {
    const mount = document.getElementById('span-detail-view-mount');
    const span = Page.selectedSpan;
    if (!span) return;

    mount.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-color); padding-bottom:8px; margin-bottom:12px;">
        <h4 style="font-size:0.95rem; font-weight:700; color:var(--text-primary);">${span.name}</h4>
        <div style="display:flex; gap:8px; align-items:center;">
          <span class="badge badge-neutral mono" style="font-size:0.7rem;">${span.type.toUpperCase()}</span>
          <span class="mono" style="font-size:0.8rem; color:var(--text-muted);">${span.duration.toFixed(3)}s</span>
        </div>
      </div>
      
      <!-- Grid for side-by-side JSON views -->
      <div class="form-row">
        <div>
          <div class="form-label" style="margin-bottom:4px;">Span Input</div>
          <div id="span-input-json"></div>
        </div>
        <div>
          <div class="form-label" style="margin-bottom:4px;">Span Output</div>
          <div id="span-output-json"></div>
        </div>
      </div>

      <!-- Metadata fields -->
      ${Object.keys(span.metadata || {}).length > 0 ? `
        <div style="margin-top:12px; border-top: 1px solid var(--border-color); padding-top:12px;">
          <div class="form-label" style="margin-bottom:6px;">Metadata Variables</div>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${Object.entries(span.metadata).map(([key, val]) => `
              <span class="badge badge-neutral" style="font-family:var(--font-mono); font-size:0.75rem;">${key}: ${val}</span>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;

    // Render Input/Output Code Blocks
    window.VectorWatchComponents.CodeBlock(document.getElementById('span-input-json'), span.input);
    window.VectorWatchComponents.CodeBlock(document.getElementById('span-output-json'), span.output);
  };

  // Register page
  window.VectorWatchPages.traces = Page;
})();
