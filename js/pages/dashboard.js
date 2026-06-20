// VectorWatch AI Observability — Dashboard Page Controller

(function() {
  const Page = {};

  Page.mount = (container, params) => {
    // Fetch stats
    const stats = window.VectorWatchData.getAggregatedStats(30);

    // Build Page Structure
    container.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div class="page-title-area">
            <h1 class="page-title">Workspace Dashboard</h1>
            <p class="page-subtitle">Real-time overview of your LLM application metrics, latencies, and total expenditures.</p>
          </div>
          <div class="page-actions">
            <select id="dashboard-days" class="project-selector">
              <option value="7">Last 7 Days</option>
              <option value="30" selected>Last 30 Days</option>
            </select>
          </div>
        </div>

        <!-- Metric Cards Row -->
        <div class="metrics-row" id="dashboard-metrics"></div>

        <!-- Grid of charts -->
        <div class="dashboard-grid">
          <!-- Traces Over Time -->
          <div class="glass-panel chart-card anim-slide-up">
            <div class="chart-title-area">
              <h3 class="chart-title">Trace Executions Over Time</h3>
              <span style="font-size: 0.8rem; color: var(--text-muted);">Traces vs Errors</span>
            </div>
            <div class="chart-container">
              <canvas id="chart-traces-time"></canvas>
            </div>
          </div>

          <!-- Model Usage -->
          <div class="glass-panel chart-card anim-slide-up">
            <div class="chart-title-area">
              <h3 class="chart-title">Model Volume Distribution</h3>
            </div>
            <div class="chart-container" style="display:flex; flex-direction:column; justify-content:center; align-items:center;">
              <canvas id="chart-models-distribution" style="max-height:160px; max-width:160px; margin-bottom: 20px;"></canvas>
              <div id="models-legend" style="display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:0.75rem; width:100%;"></div>
            </div>
          </div>

          <!-- Latency Distribution -->
          <div class="glass-panel chart-card anim-slide-up">
            <div class="chart-title-area">
              <h3 class="chart-title">Response Latency Percentiles</h3>
            </div>
            <div class="chart-container">
              <canvas id="chart-latency-percentiles"></canvas>
            </div>
          </div>

          <!-- Cost Accumulation -->
          <div class="glass-panel chart-card anim-slide-up">
            <div class="chart-title-area">
              <h3 class="chart-title">Expenditures Accumulated</h3>
            </div>
            <div class="chart-container">
              <canvas id="chart-cost-accumulation"></canvas>
            </div>
          </div>

          <!-- Heatmap -->
          <div class="glass-panel chart-card dashboard-full-width anim-slide-up">
            <div class="chart-title-area">
              <h3 class="chart-title">System Request Activity Heatmap</h3>
              <span style="font-size: 0.8rem; color: var(--text-muted);">Hours (0-23) vs Days (Sun-Sat)</span>
            </div>
            <div class="chart-container" style="height:150px;">
              <canvas id="chart-activity-heatmap"></canvas>
            </div>
          </div>

          <!-- Recent Traces Table -->
          <div class="glass-panel dashboard-full-width anim-slide-up" style="padding: var(--space-lg); display: flex; flex-direction: column; gap: var(--space-md);">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <h3 class="chart-title">Recent Run Executions</h3>
              <a href="#/traces" class="btn btn-secondary" style="padding: 4px 10px; font-size:0.8rem;">View All Traces</a>
            </div>
            <div id="recent-traces-table-mount"></div>
          </div>
        </div>
      </div>
    `;

    // Render Metrics
    Page.renderMetrics(stats);

    // Render Charts
    Page.renderCharts(stats);

    // Render Recent Traces Table
    Page.renderRecentTable();

    // Event listener for time frame filter
    document.getElementById('dashboard-days').addEventListener('change', (e) => {
      const days = parseInt(e.target.value);
      const newStats = window.VectorWatchData.getAggregatedStats(days);
      Page.renderMetrics(newStats);
      Page.renderCharts(newStats);
    });
  };

  Page.renderMetrics = (stats) => {
    const container = document.getElementById('dashboard-metrics');
    container.innerHTML = '';

    // Convert dates into array for sparkline rendering
    const traceDailyCounts = Object.values(stats.dailyData).map(d => d.count);
    const latencyDailyMeans = Object.values(stats.dailyData).map(d => d.count > 0 ? d.durationSum / d.count : 0);
    const costDailySums = Object.values(stats.dailyData).map(d => d.cost);
    const errorDailyRates = Object.values(stats.dailyData).map(d => d.count > 0 ? (d.errors / d.count) * 100 : 0);

    // Sparkline data
    window.VectorWatchComponents.MetricCard(container, {
      title: 'Total Traces',
      value: stats.totalTraces.toLocaleString(),
      change: 14.2,
      isUp: true,
      sparklineData: traceDailyCounts,
      iconHtml: `<svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path></svg>`
    });

    window.VectorWatchComponents.MetricCard(container, {
      title: 'Average Latency',
      value: stats.avgLatency.toFixed(2) + 's',
      change: -4.8,
      isUp: true, // down is up for latency improvement!
      sparklineData: latencyDailyMeans,
      iconHtml: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`
    });

    window.VectorWatchComponents.MetricCard(container, {
      title: 'Total Expenditure',
      value: '$' + stats.totalCost.toFixed(4),
      change: 8.5,
      isUp: false, // cost going up is negative
      sparklineData: costDailySums,
      iconHtml: `<svg viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`
    });

    window.VectorWatchComponents.MetricCard(container, {
      title: 'Error Rate',
      value: stats.errorRate.toFixed(2) + '%',
      change: 12.3,
      isUp: false, // error rate up is bad
      sparklineData: errorDailyRates,
      iconHtml: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`
    });
  };

  Page.renderCharts = (stats) => {
    // 1. Traces Over Time (Line Chart)
    const dates = Object.keys(stats.dailyData);
    const traceCounts = dates.map(d => stats.dailyData[d].count);
    const errorCounts = dates.map(d => stats.dailyData[d].errors);

    window.VectorWatchCharts.Line(
      document.getElementById('chart-traces-time'),
      [
        { name: 'Total Traces', data: traceCounts, color: '#818cf8' },
        { name: 'Errors', data: errorCounts, color: '#f87171' }
      ],
      dates,
      { decimals: 0 }
    );

    // 2. Model breakdown (Donut Chart)
    const modelColors = {
      'gpt-4o': '#8b5cf6',
      'gpt-3.5-turbo': '#a78bfa',
      'claude-3-5-sonnet': '#06b6d4',
      'claude-3-haiku': '#22d3ee',
      'llama-3-70b': '#f59e0b',
      'gemini-1.5-pro': '#ec4899'
    };
    
    const donutData = Object.keys(stats.modelCounts).map(model => ({
      name: model,
      value: stats.modelCounts[model],
      color: modelColors[model] || '#64748b'
    }));

    window.VectorWatchCharts.Donut(
      document.getElementById('chart-models-distribution'),
      donutData,
      { label: 'TRACES' }
    );

    // Donut Legend Render
    const legend = document.getElementById('models-legend');
    legend.innerHTML = donutData.map(c => `
      <div style="display:flex; align-items:center; gap:6px; color:var(--text-secondary);">
        <span style="width:10px; height:10px; border-radius:50%; background-color:${c.color}; display:inline-block;"></span>
        <span style="text-overflow:ellipsis; white-space:nowrap; overflow:hidden; font-weight:500;">${c.name}: ${c.value}</span>
      </div>
    `).join('');

    // 3. Latency Percentiles (Bar Chart)
    window.VectorWatchCharts.Bar(
      document.getElementById('chart-latency-percentiles'),
      ['p50 (Median)', 'p90 (90th %)', 'p99 (99th %)'],
      [stats.latencyDistribution.p50, stats.latencyDistribution.p90, stats.latencyDistribution.p99],
      { colors: ['#06b6d4', '#8b5cf6', '#ec4899'], unit: 's' }
    );

    // 4. Cost Accumulation (Line Chart)
    let cumulativeSum = 0;
    const cumulativeCosts = dates.map(d => {
      cumulativeSum += stats.dailyData[d].cost;
      return cumulativeSum;
    });

    window.VectorWatchCharts.Line(
      document.getElementById('chart-cost-accumulation'),
      [
        { name: 'Cumulative Cost ($)', data: cumulativeCosts, color: '#10b981' }
      ],
      dates,
      { decimals: 4, currency: true }
    );

    // 5. Activity Heatmap
    window.VectorWatchCharts.Heatmap(
      document.getElementById('chart-activity-heatmap'),
      stats.heatmap
    );
  };

  Page.renderRecentTable = () => {
    const recentTraces = window.VectorWatchData.traces.slice(0, 8);
    const tableMount = document.getElementById('recent-traces-table-mount');

    const columns = [
      {
        label: 'ID',
        key: 'id',
        width: '80px',
        render: (val) => `<span class="mono" style="color: var(--text-secondary);">${val}</span>`
      },
      {
        label: 'Trace Name',
        key: 'name',
        render: (val) => `<strong style="color:var(--text-primary);">${val}</strong>`
      },
      {
        label: 'Model',
        key: 'model',
        render: (val) => `<span class="mono" style="font-size:0.75rem; color:var(--text-muted);">${val}</span>`
      },
      {
        label: 'Latency',
        key: 'duration',
        render: (val) => `<span class="mono">${val.toFixed(2)}s</span>`
      },
      {
        label: 'Cost',
        key: 'cost',
        render: (val) => `<span class="mono" style="color:var(--color-success);">$${val.toFixed(4)}</span>`
      },
      {
        label: 'Status',
        key: 'status',
        render: (val) => {
          const badgeClass = val === 'success' ? 'badge-success' : 'badge-danger';
          return `<span class="badge ${badgeClass}">${val.toUpperCase()}</span>`;
        }
      },
      {
        label: 'Time',
        key: 'timestamp',
        render: (val) => {
          const d = new Date(val);
          return `<span style="color:var(--text-muted); font-size:0.8rem;">${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>`;
        }
      }
    ];

    window.VectorWatchComponents.DataTable(tableMount, {
      columns,
      rows: recentTraces,
      onRowClick: (row) => {
        window.location.hash = `#/traces/${row.id}`;
      }
    });
  };

  // Register in window
  window.VectorWatchPages.dashboard = Page;
})();
