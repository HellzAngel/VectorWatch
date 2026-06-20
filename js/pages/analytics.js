// VectorWatch AI Observability — Analytics Page Controller

(function() {
  const Page = {};

  Page.mount = (container, paramId) => {
    // Fetch stats
    const stats = window.VectorWatchData.getAggregatedStats(30);

    container.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div class="page-title-area">
            <h1 class="page-title">Deep Metrics Analytics</h1>
            <p class="page-subtitle">Granular performance charts, model comparisons, cost structures, and failure patterns.</p>
          </div>
          <div class="page-actions">
            <select id="analytics-days" class="project-selector">
              <option value="7">Last 7 Days</option>
              <option value="30" selected>Last 30 Days</option>
            </select>
          </div>
        </div>

        <!-- Analytics Grid -->
        <div class="analytics-grid">
          <!-- Latency Percentiles Line -->
          <div class="glass-panel chart-card anim-slide-up">
            <div class="chart-title-area">
              <h3 class="chart-title">Latency Tracking over Time (Seconds)</h3>
            </div>
            <div class="chart-container">
              <canvas id="chart-latency-trends"></canvas>
            </div>
          </div>

          <!-- Token usage distribution -->
          <div class="glass-panel chart-card anim-slide-up">
            <div class="chart-title-area">
              <h3 class="chart-title">Token Distribution (Inputs vs Outputs)</h3>
            </div>
            <div class="chart-container">
              <canvas id="chart-token-trends"></canvas>
            </div>
          </div>

          <!-- Error Frequency -->
          <div class="glass-panel chart-card anim-slide-up">
            <div class="chart-title-area">
              <h3 class="chart-title">Error Incidences Frequency</h3>
            </div>
            <div class="chart-container">
              <canvas id="chart-error-trends"></canvas>
            </div>
          </div>

          <!-- Cost by Model -->
          <div class="glass-panel chart-card anim-slide-up">
            <div class="chart-title-area">
              <h3 class="chart-title">Average Cost Comparison by Model Type</h3>
            </div>
            <div class="chart-container">
              <canvas id="chart-cost-bar-model"></canvas>
            </div>
          </div>

          <!-- User Consumption leaderboard -->
          <div class="glass-panel dashboard-full-width anim-slide-up" style="padding: var(--space-lg); display:flex; flex-direction:column; gap:var(--space-md);">
            <h3 class="chart-title">User Transaction Volume Leaderboard</h3>
            <div id="analytics-leaderboard-mount"></div>
          </div>
        </div>
      </div>
    `;

    // Render charts
    Page.renderCharts(stats);

    // Render leaderboard
    Page.renderLeaderboard();

    // Hook filter change
    document.getElementById('analytics-days').addEventListener('change', (e) => {
      const days = parseInt(e.target.value);
      const newStats = window.VectorWatchData.getAggregatedStats(days);
      Page.renderCharts(newStats);
    });
  };

  Page.renderCharts = (stats) => {
    const dates = Object.keys(stats.dailyData);

    // 1. Latency percentiles over time (multi-series simulation)
    const p50Data = dates.map(d => stats.dailyData[d].count > 0 ? (stats.dailyData[d].durationSum / stats.dailyData[d].count) * 0.75 : 0);
    const p90Data = dates.map(d => stats.dailyData[d].count > 0 ? (stats.dailyData[d].durationSum / stats.dailyData[d].count) * 1.3 : 0);
    const p99Data = dates.map(d => stats.dailyData[d].count > 0 ? (stats.dailyData[d].durationSum / stats.dailyData[d].count) * 2.1 : 0);

    window.VectorWatchCharts.Line(
      document.getElementById('chart-latency-trends'),
      [
        { name: 'P50 (Median)', data: p50Data, color: '#06b6d4' },
        { name: 'P90', data: p90Data, color: '#8b5cf6' },
        { name: 'P99', data: p99Data, color: '#ec4899' }
      ],
      dates,
      { decimals: 2 }
    );

    // 2. Token distribution (Inputs vs Outputs)
    const inputTokens = dates.map(d => stats.dailyData[d].tokens * 0.65);
    const outputTokens = dates.map(d => stats.dailyData[d].tokens * 0.35);

    window.VectorWatchCharts.Line(
      document.getElementById('chart-token-trends'),
      [
        { name: 'Input Tokens', data: inputTokens, color: '#6366f1' },
        { name: 'Output Tokens', data: outputTokens, color: '#a855f7' }
      ],
      dates,
      { decimals: 0 }
    );

    // 3. Error incidents count
    const errorDailyCounts = dates.map(d => stats.dailyData[d].errors);
    window.VectorWatchCharts.Line(
      document.getElementById('chart-error-trends'),
      [
        { name: 'Failed Traces', data: errorDailyCounts, color: '#ef4444' }
      ],
      dates,
      { decimals: 0 }
    );

    // 4. Cost Comparison by Model Type (Bar chart)
    const modelKeys = Object.keys(stats.modelCounts);
    // Simulate cost weighting factors
    const costsPerModel = modelKeys.map(model => {
      const counts = stats.modelCounts[model];
      const weight = model.includes('gpt-4o') || model.includes('sonnet') ? 0.045 : 0.002;
      return counts * weight;
    });

    window.VectorWatchCharts.Bar(
      document.getElementById('chart-cost-bar-model'),
      modelKeys,
      costsPerModel,
      { colors: ['#8b5cf6', '#a78bfa', '#06b6d4', '#22d3ee', '#f59e0b', '#ec4899'], unit: ' $' }
    );
  };

  Page.renderLeaderboard = () => {
    // Group traces by user
    const userGroups = {};
    window.VectorWatchData.traces.forEach(t => {
      if (!userGroups[t.userId]) {
        userGroups[t.userId] = {
          userId: t.userId,
          count: 0,
          cost: 0,
          tokens: 0,
          avgLatency: 0,
          latencySum: 0
        };
      }
      const u = userGroups[t.userId];
      u.count++;
      u.cost += t.cost;
      u.tokens += t.tokens;
      u.latencySum += t.duration;
    });

    const rows = Object.values(userGroups).sort((a, b) => b.count - a.count);
    
    // Compute averages
    rows.forEach(r => {
      r.avgLatency = r.latencySum / r.count;
    });

    const columns = [
      {
        label: 'User Reference',
        key: 'userId',
        render: (val) => `<span class="mono" style="font-weight:600; color:#818cf8;">${val}</span>`
      },
      {
        label: 'Trace Count (Requests)',
        key: 'count',
        render: (val) => `<span class="mono">${val.toLocaleString()}</span>`
      },
      {
        label: 'Total Spend',
        key: 'cost',
        render: (val) => `<span class="mono" style="color:var(--color-success); font-weight:600;">$${val.toFixed(4)}</span>`
      },
      {
        label: 'Average Latency',
        key: 'avgLatency',
        render: (val) => `<span class="mono">${val.toFixed(2)}s</span>`
      },
      {
        label: 'Cumulative Tokens',
        key: 'tokens',
        render: (val) => `<span class="mono">${val.toLocaleString()} tokens</span>`
      }
    ];

    window.VectorWatchComponents.DataTable(document.getElementById('analytics-leaderboard-mount'), {
      columns,
      rows
    });
  };

  // Register page
  window.VectorWatchPages.analytics = Page;
})();
