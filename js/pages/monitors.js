// VectorWatch AI Observability — Monitors & Alerting Page Controller

(function() {
  const Page = {
    selectedMonitorId: null
  };

  Page.mount = (container, paramId) => {
    const monitors = window.VectorWatchData.monitors;
    if (monitors.length > 0 && !Page.selectedMonitorId) {
      Page.selectedMonitorId = monitors[0].id;
    }

    const currentMonitor = monitors.find(m => m.id === Page.selectedMonitorId);

    // Compute status counts
    let healthyCount = 0, warningCount = 0, criticalCount = 0, pausedCount = 0;
    monitors.forEach(m => {
      if (!m.active) pausedCount++;
      else if (m.status === 'healthy') healthyCount++;
      else if (m.status === 'warning') warningCount++;
      else if (m.status === 'critical') criticalCount++;
    });

    container.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div class="page-title-area">
            <h1 class="page-title">Alert Monitors</h1>
            <p class="page-subtitle">Configure real-time threshold monitors for response latencies, error surges, and LLM costs.</p>
          </div>
          <div class="page-actions">
            <button id="new-monitor-btn" class="btn btn-primary">
              <svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              <span>Add Monitor</span>
            </button>
          </div>
        </div>

        <!-- Monitor Overview Cards -->
        <div class="metrics-row" style="margin-bottom:var(--space-lg);">
          <div class="glass-panel metric-card">
            <div class="metric-header"><span>Healthy Rules</span></div>
            <div class="metric-value-container">
              <div class="metric-value" style="color:var(--color-success);">${healthyCount}</div>
            </div>
          </div>
          <div class="glass-panel metric-card">
            <div class="metric-header"><span>Warning Indicators</span></div>
            <div class="metric-value-container">
              <div class="metric-value" style="color:var(--color-warning);">${warningCount}</div>
            </div>
          </div>
          <div class="glass-panel metric-card">
            <div class="metric-header"><span>Critical Breaches</span></div>
            <div class="metric-value-container">
              <div class="metric-value" style="color:var(--color-danger);">${criticalCount}</div>
            </div>
          </div>
          <div class="glass-panel metric-card">
            <div class="metric-header"><span>Paused / Inactive</span></div>
            <div class="metric-value-container">
              <div class="metric-value" style="color:var(--text-muted);">${pausedCount}</div>
            </div>
          </div>
        </div>

        <div class="split-pane">
          <!-- Left Sidebar: Monitor Rules -->
          <div class="pane-list glass-panel" style="padding:var(--space-md);">
            <h3 style="font-size:0.9rem; font-weight:700; color:var(--text-secondary); text-transform:uppercase; margin-bottom:var(--space-md);">Alert Rules</h3>
            <div style="display:flex; flex-direction:column; gap:var(--space-sm); overflow-y:auto; flex-grow:1;">
              ${monitors.map(m => `
                <div class="glass-panel monitor-rule-item ${m.id === Page.selectedMonitorId ? 'active' : ''}" data-mon-id="${m.id}" style="padding:12px; cursor:pointer; transition:all var(--transition-fast);">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                    <strong style="font-size:0.875rem; text-overflow:ellipsis; white-space:nowrap; overflow:hidden; max-width:180px;">${m.name}</strong>
                    <span class="status-indicator ${m.active ? m.status : 'paused'}"></span>
                  </div>
                  <p style="font-size:0.75rem; color:var(--text-secondary); margin-bottom:4px;">Metric: <span class="mono">${m.metric}</span></p>
                  <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.7rem; color:var(--text-muted);">
                    <span>Window: ${m.window}</span>
                    <span>${m.active ? 'Active' : 'Muted'}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Right View: Selected Monitor details -->
          <div class="pane-detail" id="monitor-details-mount"></div>
        </div>
      </div>
    `;

    // Hook sidebar selection clicks
    container.querySelectorAll('.monitor-rule-item').forEach(card => {
      card.addEventListener('click', () => {
        Page.selectedMonitorId = card.getAttribute('data-mon-id');
        Page.mount(container);
      });
    });

    document.getElementById('new-monitor-btn').addEventListener('click', Page.showCreateModal);

    if (currentMonitor) {
      Page.renderDetails(currentMonitor);
    }
  };

  Page.renderDetails = (monitor) => {
    const mount = document.getElementById('monitor-details-mount');

    mount.innerHTML = `
      <div style="border-bottom:1px solid var(--border-color); padding-bottom:var(--space-md); margin-bottom:var(--space-lg); display:flex; justify-content:space-between; align-items:center;">
        <div>
          <h2 style="font-size:1.25rem; font-weight:700; display:flex; align-items:center; gap:8px;">
            <span>${monitor.name}</span>
            <span class="badge badge-${monitor.status === 'healthy' ? 'success' : monitor.status === 'warning' ? 'warning' : monitor.status === 'critical' ? 'danger' : 'neutral'}">
              ${monitor.status.toUpperCase()}
            </span>
          </h2>
          <p style="font-size:0.8rem; color:var(--text-muted); margin-top:2px;">Checked hourly | ID: <span class="mono">${monitor.id}</span></p>
        </div>
        
        <div style="display:flex; gap:var(--space-sm);">
          <button id="toggle-active-btn" class="btn btn-secondary" style="padding:6px 12px; font-size:0.8rem;">
            ${monitor.active ? 'Mute Alerts' : 'Unmute Alerts'}
          </button>
          <button id="test-alert-btn" class="btn btn-secondary" style="padding:6px 12px; font-size:0.8rem;" ${!monitor.active ? 'disabled' : ''}>
            Test Dispatch
          </button>
        </div>
      </div>

      <!-- Grid: Config & Incident Timeline -->
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:var(--space-lg); flex-grow:1;">
        <!-- Config Info Panel -->
        <div style="display:flex; flex-direction:column; gap:var(--space-md);">
          <div class="glass-panel" style="padding:var(--space-md);">
            <h4 style="font-size:0.9rem; font-weight:700; margin-bottom:10px;">Rule Configuration</h4>
            
            <div style="display:flex; flex-direction:column; gap:8px; font-size:0.85rem;">
              <div style="display:flex; justify-content:space-between;">
                <span style="color:var(--text-secondary);">Observed Metric:</span>
                <span class="mono">${monitor.metric}</span>
              </div>
              <div style="display:flex; justify-content:space-between;">
                <span style="color:var(--text-secondary);">Threshold condition:</span>
                <span class="mono" style="color:var(--color-warning); font-weight:600;">${monitor.condition}</span>
              </div>
              <div style="display:flex; justify-content:space-between;">
                <span style="color:var(--text-secondary);">Evaluation window:</span>
                <span>${monitor.window}</span>
              </div>
              <div style="display:flex; justify-content:space-between;">
                <span style="color:var(--text-secondary);">Trigger cooldown:</span>
                <span>${monitor.cooldown}</span>
              </div>
            </div>
          </div>

          <!-- Notification Channels -->
          <div class="glass-panel" style="padding:var(--space-md);">
            <h4 style="font-size:0.9rem; font-weight:700; margin-bottom:10px;">Notification Channels</h4>
            <div style="display:flex; flex-direction:column; gap:8px;">
              ${monitor.channels.map(c => `
                <div style="display:flex; align-items:center; gap:8px; font-size:0.85rem; color:var(--text-secondary);">
                  <!-- Check badge -->
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" stroke-width="3" style="flex-shrink:0;"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  <span>${c}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Incidents Timeline -->
        <div style="display:flex; flex-direction:column; gap:var(--space-sm);">
          <h4 style="font-size:0.95rem; font-weight:700; margin-bottom:4px; color:var(--text-primary);">Incidents Timeline Logs</h4>
          
          <div class="incident-timeline">
            ${monitor.incidents.length === 0 ? `
              <p style="color:var(--text-muted); font-size:0.85rem; padding:var(--space-md); text-align:center;">No incidents recorded for this monitor rule.</p>
            ` : monitor.incidents.map(inc => `
              <div class="incident-item">
                <span class="incident-marker ${inc.status === 'active' ? inc.severity : 'resolved'}"></span>
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong style="font-size:0.85rem; color:var(--text-primary);">${inc.text}</strong>
                  <span class="badge ${inc.status === 'active' ? 'badge-danger' : 'badge-success'}" style="font-size:0.65rem; padding:2px 4px;">
                    ${inc.status.toUpperCase()}
                  </span>
                </div>
                <span style="font-size:0.75rem; color:var(--text-muted);">
                  Triggered: ${new Date(inc.date).toLocaleDateString()} ${new Date(inc.date).toLocaleTimeString()}
                  ${inc.resolvedAt ? ` | Resolved: ${new Date(inc.resolvedAt).toLocaleTimeString()}` : ''}
                </span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    // Toggle active Muted state
    document.getElementById('toggle-active-btn').addEventListener('click', () => {
      monitor.active = !monitor.active;
      if (!monitor.active) {
        monitor.status = 'paused';
      } else {
        // Reevaluate mock state
        monitor.status = monitor.incidents.some(i => i.status === 'active') ? 'critical' : 'healthy';
      }
      window.VectorWatchApp.updateAlertBadge();
      window.VectorWatchComponents.showToast(`Monitor "${monitor.name}" is now ${monitor.active ? 'unmuted' : 'muted'}.`);
      Page.mount(document.getElementById('page-content'));
    });

    // Test alert dispatch
    document.getElementById('test-alert-btn').addEventListener('click', () => {
      window.VectorWatchComponents.showToast(`Test alert successfully dispatched to active channels: ${monitor.channels.join(', ')}`);
    });
  };

  Page.showCreateModal = () => {
    const html = `
      <div class="form-group">
        <label class="form-label">Alert Rule Name</label>
        <input type="text" id="new-mon-name" class="form-control" placeholder="e.g. Claude Latency SLA Breach">
      </div>

      <div class="form-group">
        <label class="form-label">Metric Source</label>
        <select id="new-mon-metric" class="form-control">
          <option value="Latency (p99)">Latency (p99)</option>
          <option value="Cost">Daily Spend ($)</option>
          <option value="Error Rate">Transaction Error Rate (%)</option>
          <option value="Trace Volume">Daily Trace Counts</option>
        </select>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Trigger Condition</label>
          <select id="new-mon-condition" class="form-control">
            <option value=">">Greater than</option>
            <option value="<">Less than</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Threshold Value</label>
          <input type="number" id="new-mon-threshold" class="form-control" placeholder="e.g. 5.0" step="0.1">
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Evaluation Window</label>
          <select id="new-mon-window" class="form-control">
            <option value="5 Minutes">5 Minutes</option>
            <option value="15 Minutes">15 Minutes</option>
            <option value="1 Hour">1 Hour</option>
            <option value="24 Hours">24 Hours</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Cooldown Delay</label>
          <select id="new-mon-cooldown" class="form-control">
            <option value="15 Minutes">15 Minutes</option>
            <option value="1 Hour">1 Hour</option>
            <option value="6 Hours">6 Hours</option>
          </select>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Notification Channels</label>
        <div style="display:flex; flex-direction:column; gap:6px;">
          <label class="form-checkbox-label">
            <input type="checkbox" class="mon-channel-checkbox" value="Slack Webhook" checked>
            <span>Slack channel (#alerts-observability)</span>
          </label>
          <label class="form-checkbox-label">
            <input type="checkbox" class="mon-channel-checkbox" value="Email Notification" checked>
            <span>Workspace email dispatch</span>
          </label>
          <label class="form-checkbox-label">
            <input type="checkbox" class="mon-channel-checkbox" value="PagerDuty Webhook">
            <span>PagerDuty on-call routing</span>
          </label>
        </div>
      </div>
    `;

    window.VectorWatchApp.showModal('Create Monitor Alert Rule', html, {
      closeText: 'Cancel',
      actions: [
        {
          text: 'Compile & Activate',
          class: 'btn-primary',
          callback: () => {
            const name = document.getElementById('new-mon-name').value.trim();
            const metric = document.getElementById('new-mon-metric').value;
            const operator = document.getElementById('new-mon-condition').value;
            const threshold = parseFloat(document.getElementById('new-mon-threshold').value);
            const windowVal = document.getElementById('new-mon-window').value;
            const cooldown = document.getElementById('new-mon-cooldown').value;

            // Checked checkboxes
            const channels = [];
            document.querySelectorAll('.mon-channel-checkbox:checked').forEach(cb => {
              channels.push(cb.value);
            });

            if (!name || isNaN(threshold)) {
              window.VectorWatchComponents.showToast('Name and Threshold must be specified.', 'error');
              return;
            }

            const newId = `m_${name.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
            window.VectorWatchData.monitors.push({
              id: newId,
              name,
              metric,
              condition: `${metric} ${operator} ${threshold}`,
              threshold,
              window: windowVal,
              cooldown,
              status: 'healthy',
              active: true,
              lastChecked: new Date().toISOString(),
              channels,
              incidents: []
            });

            window.VectorWatchApp.closeModal();
            window.VectorWatchComponents.showToast(`Monitor rule "${name}" compiled and successfully activated!`);
            Page.selectedMonitorId = newId;
            Page.mount(document.getElementById('page-content'));
          }
        }
      ]
    });
  };

  // Register page
  window.VectorWatchPages.monitors = Page;
})();
