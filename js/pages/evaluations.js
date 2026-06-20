// VectorWatch AI Observability — Evaluations Controller

(function() {
  const Page = {};

  Page.mount = (container, paramId) => {
    // Gather traces that have scores
    const scoredTraces = window.VectorWatchData.traces.filter(t => Object.keys(t.scores || {}).length > 0);

    // Compute averages
    let accuracySum = 0, accuracyCount = 0;
    let relevanceSum = 0, relevanceCount = 0;
    let toxicitySum = 0, toxicityCount = 0;
    let hallucinationSum = 0, hallucinationCount = 0;

    scoredTraces.forEach(t => {
      if (t.scores.accuracy !== undefined) { accuracySum += t.scores.accuracy; accuracyCount++; }
      if (t.scores.relevance !== undefined) { relevanceSum += t.scores.relevance; relevanceCount++; }
      if (t.scores.toxicity !== undefined) { toxicitySum += t.scores.toxicity; toxicityCount++; }
      if (t.scores.hallucination !== undefined) { hallucinationSum += t.scores.hallucination; hallucinationCount++; }
    });

    const avgAccuracy = accuracyCount > 0 ? accuracySum / accuracyCount : 0;
    const avgRelevance = relevanceCount > 0 ? relevanceSum / relevanceCount : 0;
    const avgToxicity = toxicityCount > 0 ? toxicitySum / toxicityCount : 0;
    const avgHallucination = hallucinationCount > 0 ? hallucinationSum / hallucinationCount : 0;

    container.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div class="page-title-area">
            <h1 class="page-title">Evaluations & Quality Scores</h1>
            <p class="page-subtitle">Inspect automated model metrics, LLM-as-a-judge scores, and custom validation benchmarks.</p>
          </div>
          <div class="page-actions">
            <button id="add-evaluator-btn" class="btn btn-primary">
              <svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              <span>Add Evaluator</span>
            </button>
          </div>
        </div>

        <!-- Metrics cards row -->
        <div class="metrics-row" style="margin-bottom: var(--space-lg);">
          <!-- Accuracy -->
          <div class="glass-panel metric-card">
            <div class="metric-header">
              <span>Avg Fact Accuracy</span>
              <span class="badge badge-success">Target > 0.85</span>
            </div>
            <div class="metric-value-container">
              <div class="metric-value" style="color:var(--color-success);">${(avgAccuracy * 100).toFixed(1)}%</div>
            </div>
          </div>

          <!-- Relevance -->
          <div class="glass-panel metric-card">
            <div class="metric-header">
              <span>Context Relevance</span>
              <span class="badge badge-success">Target > 0.80</span>
            </div>
            <div class="metric-value-container">
              <div class="metric-value" style="color:#818cf8;">${avgRelevance.toFixed(2)}</div>
            </div>
          </div>

          <!-- Hallucination Index -->
          <div class="glass-panel metric-card">
            <div class="metric-header">
              <span>Hallucination Index</span>
              <span class="badge badge-warning">Target < 0.15</span>
            </div>
            <div class="metric-value-container">
              <div class="metric-value" style="color:var(--color-warning);">${avgHallucination.toFixed(2)}</div>
            </div>
          </div>

          <!-- Toxicity -->
          <div class="glass-panel metric-card">
            <div class="metric-header">
              <span>Toxicity Rate</span>
              <span class="badge badge-danger">Target < 0.02</span>
            </div>
            <div class="metric-value-container">
              <div class="metric-value" style="color:var(--color-danger);">${(avgToxicity * 100).toFixed(2)}%</div>
            </div>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1.5fr 1fr; gap:var(--space-lg);">
          
          <!-- Scored Traces Table -->
          <div class="glass-panel" style="padding:var(--space-lg); display:flex; flex-direction:column; gap:var(--space-md);">
            <h3 style="font-size:1rem; font-weight:600;">Trace Evaluation Scorecards</h3>
            <div id="evaluations-table-mount"></div>
          </div>

          <!-- Active Evaluators Configs -->
          <div class="glass-panel" style="padding:var(--space-lg); display:flex; flex-direction:column; gap:var(--space-md);">
            <h3 style="font-size:1rem; font-weight:600;">Active Evaluators</h3>
            
            <div style="display:flex; flex-direction:column; gap:var(--space-sm);">
              <!-- Evaluator 1 -->
              <div class="glass-panel" style="padding:12px; background:var(--bg-secondary);">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                  <strong style="font-size:0.9rem;">LLM relevance judge</strong>
                  <span class="badge badge-info">LLM-as-a-judge</span>
                </div>
                <p style="font-size:0.8rem; color:var(--text-secondary); margin-bottom:6px;">Runs gpt-4o judge prompt checking prompt relevance vs context alignment.</p>
                <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:var(--text-muted);">
                  <span>Frequency: 100% of logs</span>
                  <span>Model: GPT-4o</span>
                </div>
              </div>

              <!-- Evaluator 2 -->
              <div class="glass-panel" style="padding:12px; background:var(--bg-secondary);">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                  <strong style="font-size:0.9rem;">Toxicity Classifier</strong>
                  <span class="badge badge-neutral">Classifier</span>
                </div>
                <p style="font-size:0.8rem; color:var(--text-secondary); margin-bottom:6px;">Custom heuristic checking outputs against standard blacklist parameters.</p>
                <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:var(--text-muted);">
                  <span>Frequency: 100% of logs</span>
                  <span>Rule: Regex Filter</span>
                </div>
              </div>

              <!-- Evaluator 3 -->
              <div class="glass-panel" style="padding:12px; background:var(--bg-secondary);">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                  <strong style="font-size:0.9rem;">Factuality Check</strong>
                  <span class="badge badge-info">LLM-as-a-judge</span>
                </div>
                <p style="font-size:0.8rem; color:var(--text-secondary); margin-bottom:6px;">Validates output assertions strictly against input chunks.</p>
                <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:var(--text-muted);">
                  <span>Frequency: 10% sample</span>
                  <span>Model: Claude-3-Haiku</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    `;

    document.getElementById('add-evaluator-btn').addEventListener('click', Page.showAddModal);

    Page.renderTable(scoredTraces);
  };

  Page.renderTable = (rows) => {
    const mount = document.getElementById('evaluations-table-mount');

    const columns = [
      {
        label: 'Trace ID',
        key: 'id',
        width: '80px',
        render: (val) => `<span class="mono" style="font-weight:600; color:#818cf8;">${val}</span>`
      },
      {
        label: 'Trace Name',
        key: 'name',
        render: (val) => `<strong style="font-size:0.85rem;">${val}</strong>`
      },
      {
        label: 'Accuracy',
        key: 'scores',
        render: (val) => val.accuracy !== undefined ? `<span class="mono" style="color:var(--color-success); font-weight:600;">${(val.accuracy * 100).toFixed(0)}%</span>` : '<span style="color:var(--text-muted);">-</span>'
      },
      {
        label: 'Relevance',
        key: 'scores',
        render: (val) => val.relevance !== undefined ? `<span class="mono">${val.relevance.toFixed(2)}</span>` : '<span style="color:var(--text-muted);">-</span>'
      },
      {
        label: 'Hallucination',
        key: 'scores',
        render: (val) => val.hallucination !== undefined ? `<span class="mono" style="color:${val.hallucination > 0.1 ? 'var(--color-warning)' : 'var(--text-secondary)'};">${val.hallucination.toFixed(2)}</span>` : '<span style="color:var(--text-muted);">-</span>'
      },
      {
        label: 'Toxicity',
        key: 'scores',
        render: (val) => val.toxicity !== undefined ? `<span class="mono" style="color:${val.toxicity > 0.01 ? 'var(--color-danger)' : 'var(--text-secondary)'};">${val.toxicity.toFixed(2)}</span>` : '<span style="color:var(--text-muted);">-</span>'
      }
    ];

    window.VectorWatchComponents.DataTable(mount, {
      columns,
      rows,
      onRowClick: (row) => {
        window.location.hash = `#/traces/${row.id}`;
      }
    });
  };

  Page.showAddModal = () => {
    const html = `
      <div class="form-group">
        <label class="form-label">Evaluator Name</label>
        <input type="text" id="new-eval-name" class="form-control" placeholder="e.g. Grammar Quality Judge">
      </div>
      <div class="form-group">
        <label class="form-label">Evaluation Type</label>
        <select id="new-eval-type" class="form-control">
          <option value="llm">LLM-as-a-judge (GPT-4o)</option>
          <option value="regex">Regex / Rule-based Matching</option>
          <option value="sentiment">Sentiment Classifier</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Judge Guidelines / Prompt Template</label>
        <textarea id="new-eval-rules" class="form-control mono" placeholder="Rank the translation accuracy on a scale of 0.0 to 1.0..."></textarea>
      </div>
    `;

    window.VectorWatchApp.showModal('Configure Auto Evaluator', html, {
      closeText: 'Cancel',
      actions: [
        {
          text: 'Deploy Evaluator',
          class: 'btn-primary',
          callback: () => {
            const name = document.getElementById('new-eval-name').value.trim();
            if (!name) {
              window.VectorWatchComponents.showToast('Name is required.', 'error');
              return;
            }

            window.VectorWatchApp.closeModal();
            window.VectorWatchComponents.showToast(`Evaluator "${name}" successfully compiled and deployed to incoming trace pipeline!`);
          }
        }
      ]
    });
  };

  // Register page
  window.VectorWatchPages.evaluations = Page;
})();
