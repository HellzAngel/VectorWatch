// VectorWatch AI Observability — Datasets Page Controller

(function() {
  const Page = {
    selectedDatasetId: null
  };

  Page.mount = (container, paramId) => {
    const datasets = window.VectorWatchData.datasets;
    if (datasets.length > 0 && !Page.selectedDatasetId) {
      Page.selectedDatasetId = datasets[0].id;
    }

    const currentDataset = datasets.find(d => d.id === Page.selectedDatasetId);

    container.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div class="page-title-area">
            <h1 class="page-title">Dataset Benchmarks</h1>
            <p class="page-subtitle">Manage golden test cases, run prompt experiments, and evaluate model performance deviations.</p>
          </div>
          <div class="page-actions">
            <button id="new-dataset-btn" class="btn btn-primary">
              <svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              <span>Create Dataset</span>
            </button>
          </div>
        </div>

        <div class="split-pane">
          <!-- Left: Datasets List -->
          <div class="pane-list glass-panel" style="padding: var(--space-md);">
            <h3 style="font-size:0.9rem; font-weight:700; color:var(--text-secondary); text-transform:uppercase; margin-bottom:var(--space-md);">Datasets</h3>
            <div style="display:flex; flex-direction:column; gap:var(--space-sm); overflow-y:auto; flex-grow:1;">
              ${datasets.map(d => `
                <div class="glass-panel dataset-card-item ${d.id === Page.selectedDatasetId ? 'active' : ''}" data-dataset-id="${d.id}" style="padding:12px; cursor:pointer; transition:all var(--transition-fast);">
                  <h4 style="font-weight:600; margin-bottom:4px;">${d.name}</h4>
                  <p style="font-size:0.8rem; color:var(--text-muted); margin-bottom:8px; line-height:1.3; text-overflow:ellipsis; white-space:nowrap; overflow:hidden;">${d.description}</p>
                  <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.75rem;">
                    <span style="color:var(--text-secondary); font-weight:600;">${d.items.length} items</span>
                    <span style="color:var(--text-muted);">${new Date(d.lastUpdated).toLocaleDateString()}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Right: Dataset Items and Experiments -->
          <div class="pane-detail" id="dataset-detail-mount"></div>
        </div>
      </div>
    `;

    // Bind clicks for selecting dataset
    container.querySelectorAll('.dataset-card-item').forEach(card => {
      card.addEventListener('click', () => {
        Page.selectedDatasetId = card.getAttribute('data-dataset-id');
        Page.mount(container);
      });
    });

    document.getElementById('new-dataset-btn').addEventListener('click', Page.showCreateModal);

    if (currentDataset) {
      Page.renderDetail(currentDataset);
    }
  };

  Page.renderDetail = (dataset) => {
    const mount = document.getElementById('dataset-detail-mount');
    
    mount.innerHTML = `
      <div style="border-bottom:1px solid var(--border-color); padding-bottom:var(--space-md); margin-bottom:var(--space-lg); display:flex; justify-content:space-between; align-items:flex-start;">
        <div>
          <h2 style="font-size:1.25rem; font-weight:700;">${dataset.name}</h2>
          <p style="font-size:0.85rem; color:var(--text-muted); margin-top:2px;">${dataset.description}</p>
        </div>
        <div style="display:flex; gap:var(--space-sm);">
          <button id="add-item-btn" class="btn btn-secondary" style="padding:6px 12px; font-size:0.8rem;">Add Test Case</button>
          <button id="run-experiment-btn" class="btn btn-primary" style="padding:6px 12px; font-size:0.8rem;">Run Experiment</button>
        </div>
      </div>

      <!-- Items Table -->
      <h3 style="font-size:0.95rem; font-weight:700; margin-bottom:var(--space-sm); color:var(--text-secondary);">Benchmark Test Cases</h3>
      <div id="dataset-items-table" style="flex-grow:1; overflow-y:auto;"></div>
    `;

    // Render Table
    const columns = [
      {
        label: '#',
        key: '',
        width: '40px',
        render: (val, row, idx) => `<span style="color:var(--text-muted); font-size:0.8rem;">${idx + 1}</span>`
      },
      {
        label: 'Golden Inputs',
        key: 'input',
        render: (val) => `<div style="font-family:var(--font-mono); font-size:0.8rem; line-height:1.45; white-space:pre-wrap; max-width:300px; color:#e2e8f0;">${val}</div>`
      },
      {
        label: 'Expected Outputs',
        key: 'expected',
        render: (val) => `<div style="font-family:var(--font-sans); font-size:0.85rem; line-height:1.45; white-space:pre-wrap; max-width:350px; color:var(--text-secondary);">${val}</div>`
      }
    ];

    window.VectorWatchComponents.DataTable(document.getElementById('dataset-items-table'), {
      columns,
      rows: dataset.items
    });

    // Hook action clicks
    document.getElementById('add-item-btn').addEventListener('click', () => Page.showAddItemModal(dataset));
    document.getElementById('run-experiment-btn').addEventListener('click', () => Page.showRunExperimentModal(dataset));
  };

  Page.showCreateModal = () => {
    const html = `
      <div class="form-group">
        <label class="form-label">Dataset Name</label>
        <input type="text" id="new-dataset-name" class="form-control" placeholder="e.g. Chatbot E2E Golden Set">
      </div>
      <div class="form-group">
        <label class="form-label">Dataset Description</label>
        <textarea id="new-dataset-desc" class="form-control" placeholder="e.g. golden datasets for verification of prompt v3 changes..."></textarea>
      </div>
    `;

    window.VectorWatchApp.showModal('Create Benchmark Dataset', html, {
      closeText: 'Cancel',
      actions: [
        {
          text: 'Create',
          class: 'btn-primary',
          callback: () => {
            const name = document.getElementById('new-dataset-name').value.trim();
            const description = document.getElementById('new-dataset-desc').value.trim();
            if (!name) {
              window.VectorWatchComponents.showToast('Name is required.', 'error');
              return;
            }

            const newId = `d_${name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
            window.VectorWatchData.datasets.push({
              id: newId,
              name,
              description,
              itemsCount: 0,
              lastUpdated: new Date().toISOString(),
              items: []
            });

            window.VectorWatchApp.closeModal();
            window.VectorWatchComponents.showToast(`Dataset "${name}" successfully registered.`);
            Page.selectedDatasetId = newId;
            Page.mount(document.getElementById('page-content'));
          }
        }
      ]
    });
  };

  Page.showAddItemModal = (dataset) => {
    const html = `
      <div class="form-group">
        <label class="form-label">Golden Input (Variables parameters)</label>
        <textarea id="new-item-input" class="form-control mono" placeholder="question: How do I link Slack alerts?"></textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Expected Output (Target answer)</label>
        <textarea id="new-item-expected" class="form-control" placeholder="To configure Slack alerts, edit the monitor..."></textarea>
      </div>
    `;

    window.VectorWatchApp.showModal('Add Benchmark Test Case', html, {
      closeText: 'Cancel',
      actions: [
        {
          text: 'Add Test Case',
          class: 'btn-primary',
          callback: () => {
            const input = document.getElementById('new-item-input').value.trim();
            const expected = document.getElementById('new-item-expected').value.trim();
            
            if (!input || !expected) {
              window.VectorWatchComponents.showToast('Inputs and expected outputs are required.', 'error');
              return;
            }

            dataset.items.push({ input, expected });
            dataset.lastUpdated = new Date().toISOString();

            window.VectorWatchApp.closeModal();
            window.VectorWatchComponents.showToast(`Test case added to ${dataset.name}`);
            Page.renderDetail(dataset);
          }
        }
      ]
    });
  };

  Page.showRunExperimentModal = (dataset) => {
    // Fetch available prompts
    const prompts = window.VectorWatchData.prompts;

    const html = `
      <div class="form-group">
        <label class="form-label">Select Prompt Template</label>
        <select id="exp-prompt-select" class="form-control">
          ${prompts.map(p => `
            <option value="${p.id}">${p.name} (Active v${p.activeVersion})</option>
          `).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Select Target Evaluator Model</label>
        <select id="exp-model-select" class="form-control">
          <option value="gpt-4o">GPT-4o (Accurate, Expensive)</option>
          <option value="claude-3-5-sonnet">Claude 3.5 Sonnet</option>
          <option value="gpt-3.5-turbo">GPT-3.5 Turbo (Fast, Low Cost)</option>
        </select>
      </div>
      <!-- Progress Bar (hidden initially) -->
      <div id="experiment-progress-panel" class="hidden" style="margin-top:var(--space-md);">
        <div class="form-label" style="display:flex; justify-content:space-between; margin-bottom:4px;">
          <span>Running Experiment Benchmark...</span>
          <span id="exp-pct-display" class="mono">0%</span>
        </div>
        <div style="background:var(--bg-tertiary); height:8px; border-radius:var(--radius-full); overflow:hidden; border:1px solid var(--border-color);">
          <div id="exp-progress-bar" style="background:var(--grad-primary); height:100%; width:0%; transition:width 0.2s ease;"></div>
        </div>
      </div>
    `;

    window.VectorWatchApp.showModal(`Run Experiment: ${dataset.name}`, html, {
      closeText: 'Cancel',
      actions: [
        {
          text: 'Start Experiment Run',
          class: 'btn-primary',
          callback: (modalBody) => {
            // Hide selection controls, show progress bar
            const selectFields = modalBody.querySelectorAll('.form-group');
            selectFields.forEach(f => f.classList.add('hidden'));

            const progressPanel = document.getElementById('experiment-progress-panel');
            progressPanel.classList.remove('hidden');

            const startBtn = modalBody.querySelector('.btn-primary');
            if (startBtn) startBtn.disabled = true;

            const progressBar = document.getElementById('exp-progress-bar');
            const pctDisplay = document.getElementById('exp-pct-display');

            let pct = 0;
            const timer = setInterval(() => {
              pct += 10;
              progressBar.style.width = pct + '%';
              pctDisplay.textContent = pct + '%';

              if (pct >= 100) {
                clearInterval(timer);
                window.VectorWatchApp.closeModal();
                
                // Show completion summary
                const scoreAccuracy = (Math.random() * 0.15 + 0.8).toFixed(2); // 80-95%
                const scoreCost = (Math.random() * 0.05 + 0.01).toFixed(4);
                
                const summaryHtml = `
                  <div style="text-align:center; padding: var(--space-md);">
                    <div style="width:50px; height:50px; border-radius:50%; background:var(--color-success-bg); color:var(--color-success); display:inline-flex; align-items:center; justify-content:center; margin-bottom:var(--space-md);">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    </div>
                    <h3>Experiment Benchmark Complete</h3>
                    <p style="font-size:0.9rem; color:var(--text-secondary); margin-top:6px; margin-bottom:var(--space-lg);">
                      Completed evaluation of <strong>${dataset.items.length} items</strong>. Here are the run metrics:
                    </p>
                    
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:var(--space-lg);">
                      <div class="glass-panel" style="padding:12px;">
                        <span style="font-size:0.8rem; color:var(--text-muted); display:block; margin-bottom:4px;">Average Accuracy</span>
                        <strong class="mono" style="font-size:1.4rem; color:var(--color-success);">${(scoreAccuracy * 100).toFixed(0)}%</strong>
                      </div>
                      <div class="glass-panel" style="padding:12px;">
                        <span style="font-size:0.8rem; color:var(--text-muted); display:block; margin-bottom:4px;">Simulated Cost</span>
                        <strong class="mono" style="font-size:1.4rem; color:var(--text-primary);">$${scoreCost}</strong>
                      </div>
                    </div>
                  </div>
                `;
                
                window.VectorWatchApp.showModal('Benchmark Report Summary', summaryHtml, { closeText: 'Close Report' });
                window.VectorWatchComponents.showToast('Experiment benchmark run completed successfully.');
              }
            }, 250);
          }
        }
      ]
    });
  };

  // Register page
  window.VectorWatchPages.datasets = Page;
})();
