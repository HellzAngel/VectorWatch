// VectorWatch AI Observability — Project Settings Controller

(function() {
  const Page = {
    apiKeyRevealed: false
  };

  Page.mount = (container, paramId) => {
    container.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div class="page-title-area">
            <h1 class="page-title">Project Settings</h1>
            <p class="page-subtitle">Configure workspace metadata parameters, generate API authorization tokens, and invite team members.</p>
          </div>
        </div>

        <div style="display:grid; grid-template-columns: 1.5fr 1fr; gap:var(--space-lg); align-items: flex-start;">
          
          <!-- Left settings panel -->
          <div style="display:flex; flex-direction:column; gap:var(--space-lg);">
            <!-- Project profile form -->
            <div class="glass-panel" style="padding:var(--space-lg);">
              <h3 style="font-size:1.05rem; font-weight:700; margin-bottom:var(--space-md); border-bottom:1px solid var(--border-color); padding-bottom:8px;">Workspace Profile</h3>
              
              <div class="form-group">
                <label class="form-label">Project Name</label>
                <input type="text" id="set-proj-name" class="form-control" value="VectorWatch-Prod">
              </div>

              <div class="form-group">
                <label class="form-label">Project Description</label>
                <textarea id="set-proj-desc" class="form-control" style="height:80px;">Production AI telemetry observability platform for VectorWatch LLM agent pipelines.</textarea>
              </div>

              <button id="save-settings-btn" class="btn btn-primary" style="margin-top:var(--space-xs);">Save Profile</button>
            </div>

            <!-- API Keys management -->
            <div class="glass-panel" style="padding:var(--space-lg);">
              <h3 style="font-size:1.05rem; font-weight:700; margin-bottom:var(--space-md); border-bottom:1px solid var(--border-color); padding-bottom:8px;">Workspace API Authorization Keys</h3>
              <p style="font-size:0.8rem; color:var(--text-muted); margin-bottom:var(--space-md);">Use these security tokens inside your application header requests to push trace telemetries to VectorWatch endpoint.</p>
              
              <div style="display:flex; flex-direction:column; gap:var(--space-sm);">
                <div class="glass-panel" style="padding:var(--space-md); display:flex; justify-content:space-between; align-items:center; background:var(--bg-secondary);">
                  <div style="display:flex; flex-direction:column; gap:4px;">
                    <span style="font-size:0.85rem; font-weight:600;">VectorWatch Production Telemetry Key</span>
                    <span id="api-key-display" class="mono" style="font-size:0.75rem; color:var(--text-muted);">vw_pk_••••••••••••••••••••••••••••••••3d5f</span>
                  </div>
                  <div style="display:flex; gap:6px;">
                    <button id="toggle-key-visibility" class="btn btn-secondary" style="padding:4px 10px; font-size:0.75rem;">Reveal</button>
                    <button id="copy-api-key" class="btn btn-secondary" style="padding:4px 10px; font-size:0.75rem;">Copy</button>
                  </div>
                </div>
              </div>

              <button id="generate-key-btn" class="btn btn-secondary" style="margin-top:var(--space-md);">Generate Secret Token</button>
            </div>

            <!-- Team Invite Table -->
            <div class="glass-panel" style="padding:var(--space-lg);">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-md);">
                <h3 style="font-size:1.05rem; font-weight:700;">Workspace Collaborators</h3>
                <button id="invite-member-btn" class="btn btn-primary" style="padding:6px 12px; font-size:0.8rem;">Invite Member</button>
              </div>
              <div id="settings-team-table"></div>
            </div>
          </div>

          <!-- Right tier metrics panel -->
          <div class="glass-panel" style="padding:var(--space-lg); display:flex; flex-direction:column; gap:var(--space-md);">
            <h3 style="font-size:1.05rem; font-weight:700; margin-bottom:var(--space-sm); border-bottom:1px solid var(--border-color); padding-bottom:8px;">Plan Consumption Limits</h3>
            
            <div style="display:flex; flex-direction:column; gap:var(--space-md);">
              
              <!-- Tier type -->
              <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.9rem;">
                <span style="color:var(--text-secondary);">Subscription Plan:</span>
                <span class="badge badge-success" style="font-size:0.75rem; padding: 4px 8px;">Pro Tier Tier ($49/mo)</span>
              </div>

              <!-- Traces limits bar -->
              <div style="display:flex; flex-direction:column; gap:6px;">
                <div style="display:flex; justify-content:space-between; font-size:0.8rem;">
                  <span style="color:var(--text-secondary);">Monthly Trace Quota</span>
                  <span class="mono" style="color:var(--text-primary); font-weight:600;">24,310 / 100,000 runs</span>
                </div>
                <div style="background:var(--bg-tertiary); height:6px; border-radius:var(--radius-full); overflow:hidden;">
                  <div style="background:var(--grad-cyan-blue); width:24.3%; height:100%;"></div>
                </div>
              </div>

              <!-- Token limits bar -->
              <div style="display:flex; flex-direction:column; gap:6px;">
                <div style="display:flex; justify-content:space-between; font-size:0.8rem;">
                  <span style="color:var(--text-secondary);">Monthly Token Limit</span>
                  <span class="mono" style="color:var(--text-primary); font-weight:600;">4.8M / 50.0M tokens</span>
                </div>
                <div style="background:var(--bg-tertiary); height:6px; border-radius:var(--radius-full); overflow:hidden;">
                  <div style="background:var(--grad-primary); width:9.6%; height:100%;"></div>
                </div>
              </div>

              <!-- Storage rentention -->
              <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.85rem; border-top:1px solid var(--border-color); padding-top:12px;">
                <span style="color:var(--text-secondary);">Telemetry Retention:</span>
                <span style="color:var(--text-primary); font-weight:600;">90 Days SLA Archive</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    `;

    // Render team list
    Page.renderTeamTable();

    // Bind keys actions
    document.getElementById('toggle-key-visibility').addEventListener('click', () => {
      Page.apiKeyRevealed = !Page.apiKeyRevealed;
      const keySpan = document.getElementById('api-key-display');
      const btn = document.getElementById('toggle-key-visibility');

      if (Page.apiKeyRevealed) {
        keySpan.textContent = 'vw_pk_live_a3d5ff6c2b1897d4efb56ccb9012678f4a3d5f';
        btn.textContent = 'Hide';
      } else {
        keySpan.textContent = 'vw_pk_••••••••••••••••••••••••••••••••3d5f';
        btn.textContent = 'Reveal';
      }
    });

    document.getElementById('copy-api-key').addEventListener('click', () => {
      const keyValue = Page.apiKeyRevealed ? 'vw_pk_live_a3d5ff6c2b1897d4efb56ccb9012678f4a3d5f' : 'vw_pk_••••••••••••••••••••••••••••••••3d5f';
      navigator.clipboard.writeText(keyValue).then(() => {
        window.VectorWatchComponents.showToast('API secret key copied to clipboard!');
      });
    });

    document.getElementById('generate-key-btn').addEventListener('click', () => {
      window.VectorWatchComponents.showToast('New secret API token successfully generated.');
    });

    document.getElementById('save-settings-btn').addEventListener('click', () => {
      window.VectorWatchComponents.showToast('Workspace profile settings successfully saved.');
    });

    document.getElementById('invite-member-btn').addEventListener('click', Page.showInviteModal);
  };

  Page.renderTeamTable = () => {
    const members = [
      { name: 'John Doe', email: 'john@vectorwatch.ai', role: 'Workspace Owner', status: 'active' },
      { name: 'Anant Sharma', email: 'anant@vectorwatch.ai', role: 'Developer', status: 'active' },
      { name: 'Sarah Jenkins', email: 'sarah@vectorwatch.ai', role: 'Data Analyst', status: 'pending' }
    ];

    const columns = [
      {
        label: 'Member Name',
        key: 'name',
        render: (val) => `<strong style="font-size:0.85rem;">${val}</strong>`
      },
      {
        label: 'Email',
        key: 'email',
        render: (val) => `<span style="color:var(--text-secondary);">${val}</span>`
      },
      {
        label: 'System Access Role',
        key: 'role',
        render: (val) => `<span class="badge badge-neutral">${val}</span>`
      },
      {
        label: 'Invitation Status',
        key: 'status',
        render: (val) => {
          const badgeClass = val === 'active' ? 'badge-success' : 'badge-warning';
          return `<span class="badge ${badgeClass}">${val.toUpperCase()}</span>`;
        }
      }
    ];

    window.VectorWatchComponents.DataTable(document.getElementById('settings-team-table'), {
      columns,
      rows: members
    });
  };

  Page.showInviteModal = () => {
    const html = `
      <div class="form-group">
        <label class="form-label">Collaborator Email</label>
        <input type="email" id="invite-email" class="form-control" placeholder="e.g. engineering@vectorwatch.ai">
      </div>
      <div class="form-group">
        <label class="form-label">Permission Role</label>
        <select id="invite-role" class="form-control">
          <option value="Admin">Administrator (Read / Write / Settings)</option>
          <option value="Developer" selected>Developer (Read / Write prompts)</option>
          <option value="Viewer">Viewer (Read Only)</option>
        </select>
      </div>
    `;

    window.VectorWatchApp.showModal('Invite Team Member', html, {
      closeText: 'Cancel',
      actions: [
        {
          text: 'Send Invitation Link',
          class: 'btn-primary',
          callback: () => {
            const email = document.getElementById('invite-email').value.trim();
            if (!email) {
              window.VectorWatchComponents.showToast('Collaborator email is required.', 'error');
              return;
            }

            window.VectorWatchApp.closeModal();
            window.VectorWatchComponents.showToast(`Collaborator invitation successfully sent to ${email}`);
          }
        }
      ]
    });
  };

  // Register page
  window.VectorWatchPages.settings = Page;
})();
