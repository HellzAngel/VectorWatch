// VectorWatch AI Observability — Prompts Version Control Controller

(function() {
  const Page = {
    selectedPromptId: null,
    activeVersionIndex: 0,
    compareMode: false,
    compareVersionIndex: 0
  };

  Page.mount = (container, paramId) => {
    const prompts = window.VectorWatchData.prompts;
    if (prompts.length > 0 && !Page.selectedPromptId) {
      Page.selectedPromptId = prompts[0].id;
    }

    const currentPrompt = prompts.find(p => p.id === Page.selectedPromptId);
    
    // Safety check for active version bounds
    if (currentPrompt) {
      if (Page.activeVersionIndex >= currentPrompt.versions.length) {
        Page.activeVersionIndex = currentPrompt.versions.length - 1;
      }
      if (Page.compareVersionIndex >= currentPrompt.versions.length) {
        Page.compareVersionIndex = 0;
      }
    }

    container.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div class="page-title-area">
            <h1 class="page-title">Prompt Management Engine</h1>
            <p class="page-subtitle">Centralize version control for LLM prompts. Edit templates, adjust hyperparameters, and compare side-by-side changes.</p>
          </div>
          <div class="page-actions">
            <button id="create-prompt-btn" class="btn btn-primary">
              <svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              <span>New Prompt</span>
            </button>
          </div>
        </div>

        <div class="prompt-grid">
          <!-- Sidebar: Prompt Lists -->
          <div class="prompt-list-sidebar">
            <h3 style="font-size:0.9rem; font-weight:700; color:var(--text-secondary); text-transform:uppercase; margin-bottom:var(--space-sm);">Prompt Templates</h3>
            ${prompts.map(p => `
              <div class="glass-panel prompt-item-card ${p.id === Page.selectedPromptId ? 'active' : ''}" data-prompt-id="${p.id}">
                <h4 style="font-weight:600; margin-bottom:6px;">${p.name}</h4>
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.75rem;">
                  <span style="color:var(--text-muted);">v${p.activeVersion} active</span>
                  <div style="display:flex; gap:4px;">
                    ${p.tags.map(t => `<span class="badge badge-neutral" style="font-size:0.6rem; padding: 2px 4px;">${t}</span>`).join('')}
                  </div>
                </div>
              </div>
            `).join('')}
          </div>

          <!-- Main Workspace: Editor and Stats -->
          <div class="prompt-main-area" id="prompt-workspace-mount"></div>
        </div>
      </div>
    `;

    // Hook list selection listeners
    container.querySelectorAll('.prompt-item-card').forEach(card => {
      card.addEventListener('click', () => {
        Page.selectedPromptId = card.getAttribute('data-prompt-id');
        Page.activeVersionIndex = 0;
        Page.compareMode = false;
        Page.mount(container);
      });
    });

    document.getElementById('create-prompt-btn').addEventListener('click', Page.showCreateModal);

    if (currentPrompt) {
      Page.renderWorkspace(currentPrompt);
    }
  };

  Page.renderWorkspace = (prompt) => {
    const mount = document.getElementById('prompt-workspace-mount');
    const ver = prompt.versions[Page.activeVersionIndex];
    const latestVerNum = prompt.versions[prompt.versions.length - 1].version;

    mount.innerHTML = `
      <div class="glass-panel" style="padding:var(--space-lg); display:flex; flex-direction:column; gap:var(--space-md);">
        
        <!-- Header -->
        <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:1px solid var(--border-color); padding-bottom:var(--space-md);">
          <div>
            <h2 style="font-size:1.25rem; font-weight:700;">${prompt.name}</h2>
            <p style="color:var(--text-muted); font-size:0.8rem; margin-top:2px;">Registry ID: <span class="mono">${prompt.id}</span></p>
          </div>
          
          <div style="display:flex; gap:var(--space-sm); align-items:center;">
            <button id="toggle-compare" class="btn btn-secondary" style="padding: 6px 12px; font-size:0.8rem;">
              ${Page.compareMode ? 'Exit Diff View' : 'Compare Versions'}
            </button>
            <button id="save-prompt-version" class="btn btn-primary" style="padding: 6px 12px; font-size:0.8rem;">Save as v${latestVerNum + 1}</button>
          </div>
        </div>

        <!-- Versions Bar -->
        <div style="display:flex; gap:8px; align-items:center;">
          <span style="font-size:0.85rem; font-weight:600; color:var(--text-secondary);">Select Version:</span>
          <div style="display:flex; gap:4px;">
            ${prompt.versions.map((v, idx) => `
              <button class="prompt-version-pill ${idx === Page.activeVersionIndex ? 'active' : ''}" data-ver-idx="${idx}">
                v${v.version} ${v.version === prompt.activeVersion ? '(Active)' : ''}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Editor Workspace / Diff View toggler -->
        ${Page.compareMode ? `
          <!-- Comparison View -->
          <div>
            <div style="display:flex; gap: var(--space-md); margin-bottom: var(--space-sm); align-items:center;">
              <span style="font-size:0.85rem; font-weight:600; color:var(--text-secondary);">Compare with:</span>
              <select id="compare-ver-selector" class="form-control" style="width:120px; padding:2px 6px; font-size:0.8rem;">
                ${prompt.versions.map((v, idx) => `
                  <option value="${idx}" ${idx === Page.compareVersionIndex ? 'selected' : ''}>Version v${v.version}</option>
                `).join('')}
              </select>
            </div>
            <div class="diff-view">
              <div>
                <h4 style="font-size:0.85rem; margin-bottom:4px; color:var(--text-muted);">v${ver.version} Template</h4>
                <div class="diff-pane">${Page.escapeHtml(ver.template)}</div>
              </div>
              <div>
                <h4 style="font-size:0.85rem; margin-bottom:4px; color:var(--text-muted);">v${prompt.versions[Page.compareVersionIndex].version} Template</h4>
                <div class="diff-pane">${Page.escapeHtml(prompt.versions[Page.compareVersionIndex].template)}</div>
              </div>
            </div>
          </div>
        ` : `
          <!-- Single Text Editor -->
          <div class="form-group">
            <label class="form-label">Template Body (Variables wrapped in {{brackets}} are highlighted)</label>
            <textarea id="prompt-template-text" class="form-control mono" style="height:180px; line-height:1.45; font-size:0.9rem;">${ver.template}</textarea>
          </div>
        `}

        <!-- Configuration Settings & Stats -->
        <div style="display:grid; grid-template-columns:1.2fr 1fr; gap:var(--space-lg); border-top:1px solid var(--border-color); padding-top:var(--space-md);">
          <!-- Model hyperparameters -->
          <div style="display:flex; flex-direction:column; gap:var(--space-sm);">
            <h4 style="font-size:0.9rem; font-weight:700; margin-bottom:4px;">Model Hyperparameters</h4>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Model Provider</label>
                <select id="prompt-model" class="form-control" style="padding:4px 8px;">
                  <option value="gpt-4o" ${ver.model === 'gpt-4o' ? 'selected' : ''}>GPT-4o</option>
                  <option value="claude-3-5-sonnet" ${ver.model === 'claude-3-5-sonnet' ? 'selected' : ''}>Claude 3.5 Sonnet</option>
                  <option value="gpt-3.5-turbo" ${ver.model === 'gpt-3.5-turbo' ? 'selected' : ''}>GPT-3.5 Turbo</option>
                  <option value="llama-3-70b" ${ver.model === 'llama-3-70b' ? 'selected' : ''}>Llama 3 70B</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Max Token Length</label>
                <input type="number" id="prompt-max-tokens" class="form-control" value="${ver.maxTokens}" style="padding:4px 8px;">
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" style="display:flex; justify-content:space-between;">
                <span>Temperature</span>
                <span id="temp-val-display" class="mono">${ver.temp}</span>
              </label>
              <input type="range" id="prompt-temp" min="0" max="1.5" step="0.1" value="${ver.temp}" style="accent-color:var(--accent-violet);">
            </div>
          </div>

          <!-- Usage metrics summary -->
          <div style="display:flex; flex-direction:column; gap:var(--space-sm); border-left:1px solid var(--border-color); padding-left:var(--space-lg);">
            <h4 style="font-size:0.9rem; font-weight:700; margin-bottom:4px;">Usage Summary (This Version)</h4>
            
            <div style="display:flex; flex-direction:column; gap:10px;">
              <div style="display:flex; justify-content:space-between; font-size:0.85rem;">
                <span style="color:var(--text-secondary);">Total Executions:</span>
                <strong class="mono" style="color:var(--text-primary);">${ver.tracesCount} traces</strong>
              </div>
              <div style="display:flex; justify-content:space-between; font-size:0.85rem;">
                <span style="color:var(--text-secondary);">Average Latency:</span>
                <strong class="mono" style="color:var(--text-primary);">${ver.latencyAvg.toFixed(2)}s</strong>
              </div>
              <div style="display:flex; justify-content:space-between; font-size:0.85rem;">
                <span style="color:var(--text-secondary);">Version Created:</span>
                <span style="color:var(--text-muted);">${new Date(ver.created).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    `;

    // Hook version selection button clicks
    mount.querySelectorAll('.prompt-version-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        Page.activeVersionIndex = parseInt(pill.getAttribute('data-ver-idx'));
        Page.renderWorkspace(prompt);
      });
    });

    // Handle slider updating
    const slider = document.getElementById('prompt-temp');
    if (slider) {
      slider.addEventListener('input', (e) => {
        document.getElementById('temp-val-display').textContent = e.target.value;
      });
    }

    // Toggle Compare Mode
    document.getElementById('toggle-compare').addEventListener('click', () => {
      Page.compareMode = !Page.compareMode;
      Page.renderWorkspace(prompt);
    });

    if (Page.compareMode) {
      document.getElementById('compare-ver-selector').addEventListener('change', (e) => {
        Page.compareVersionIndex = parseInt(e.target.value);
        Page.renderWorkspace(prompt);
      });
    }

    // Handle Save Click
    document.getElementById('save-prompt-version').addEventListener('click', () => {
      const templateVal = Page.compareMode ? ver.template : document.getElementById('prompt-template-text').value;
      const modelVal = document.getElementById('prompt-model').value;
      const maxTokensVal = parseInt(document.getElementById('prompt-max-tokens').value);
      const tempVal = parseFloat(document.getElementById('prompt-temp').value);

      const newVerNum = latestVerNum + 1;
      
      // Save locally to session
      prompt.versions.push({
        version: newVerNum,
        template: templateVal,
        model: modelVal,
        temp: tempVal,
        maxTokens: maxTokensVal,
        created: new Date().toISOString(),
        tracesCount: 0,
        latencyAvg: 0.0
      });
      prompt.activeVersion = newVerNum;

      window.VectorWatchComponents.showToast(`Prompt version v${newVerNum} published successfully!`);
      Page.activeVersionIndex = prompt.versions.length - 1;
      Page.compareMode = false;
      Page.mount(document.getElementById('page-content'));
    });
  };

  Page.showCreateModal = () => {
    const html = `
      <div class="form-group">
        <label class="form-label">Prompt Name</label>
        <input type="text" id="new-prompt-name" class="form-control" placeholder="e.g. Chat Summarizer">
      </div>
      <div class="form-group">
        <label class="form-label">Tags (comma separated)</label>
        <input type="text" id="new-prompt-tags" class="form-control" placeholder="e.g. prod, marketing">
      </div>
      <div class="form-group">
        <label class="form-label">Initial Prompt Template</label>
        <textarea id="new-prompt-template" class="form-control mono" placeholder="You are an expert system... {{input}}"></textarea>
      </div>
    `;

    window.VectorWatchApp.showModal('Create New Prompt Registry', html, {
      closeText: 'Cancel',
      actions: [
        {
          text: 'Create Registry',
          class: 'btn-primary',
          callback: (modalBody) => {
            const name = document.getElementById('new-prompt-name').value.trim();
            const tags = document.getElementById('new-prompt-tags').value.split(',').map(t => t.trim()).filter(Boolean);
            const template = document.getElementById('new-prompt-template').value;

            if (!name || !template) {
              window.VectorWatchComponents.showToast('Name and template body are required fields!', 'error');
              return;
            }

            const newId = `p_${name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
            window.VectorWatchData.prompts.push({
              id: newId,
              name,
              tags,
              activeVersion: 1,
              versions: [
                {
                  version: 1,
                  template,
                  model: 'gpt-4o',
                  temp: 0.7,
                  maxTokens: 1024,
                  created: new Date().toISOString(),
                  tracesCount: 0,
                  latencyAvg: 0.0
                }
              ]
            });

            window.VectorWatchApp.closeModal();
            window.VectorWatchComponents.showToast(`Prompt "${name}" successfully registered.`);
            Page.selectedPromptId = newId;
            Page.activeVersionIndex = 0;
            Page.mount(document.getElementById('page-content'));
          }
        }
      ]
    });
  };

  Page.escapeHtml = (text) => {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  };

  // Register page
  window.VectorWatchPages.prompts = Page;
})();
