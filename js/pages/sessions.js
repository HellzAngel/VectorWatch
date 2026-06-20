// VectorWatch AI Observability — Sessions Page Controller

(function() {
  const Page = {
    selectedSessionId: null
  };

  Page.mount = (container, paramId) => {
    // Collect sessions from mock data
    const sessionsMap = {};
    window.VectorWatchData.traces.forEach(t => {
      if (t.sessionId) {
        if (!sessionsMap[t.sessionId]) {
          sessionsMap[t.sessionId] = {
            id: t.sessionId,
            userId: t.userId,
            traces: [],
            totalCost: 0,
            totalDuration: 0,
            errorsCount: 0
          };
        }
        sessionsMap[t.sessionId].traces.push(t);
        sessionsMap[t.sessionId].totalCost += t.cost;
        sessionsMap[t.sessionId].totalDuration += t.duration;
        if (t.status === 'error') sessionsMap[t.sessionId].errorsCount++;
      }
    });

    const sessions = Object.values(sessionsMap).sort((a, b) => b.traces.length - a.traces.length);

    // Initial Selection
    if (sessions.length > 0 && !Page.selectedSessionId) {
      Page.selectedSessionId = sessions[0].id;
    }

    container.innerHTML = `
      <div class="page-wrapper">
        <div class="page-header">
          <div class="page-title-area">
            <h1 class="page-title">Conversation Sessions</h1>
            <p class="page-subtitle">Inspect multi-turn chat interactions, user feedback loops, and token costs grouped by session.</p>
          </div>
        </div>

        <div class="split-pane">
          <!-- Sidebar: Sessions List -->
          <div class="pane-list glass-panel" style="padding: var(--space-md);">
            <h3 style="font-size:0.95rem; font-weight:700; margin-bottom:var(--space-md); color:var(--text-secondary); text-transform:uppercase;">Active Sessions (${sessions.length})</h3>
            <div style="display:flex; flex-direction:column; gap:var(--space-sm); overflow-y:auto; flex-grow:1;">
              ${sessions.map(s => `
                <div class="glass-panel session-card-item ${s.id === Page.selectedSessionId ? 'active' : ''}" data-sess-id="${s.id}" style="padding:12px; cursor:pointer; border-left:3px solid ${s.errorsCount > 0 ? 'var(--color-danger)' : 'transparent'}; transition:all var(--transition-fast);">
                  <div style="display:flex; justify-content:between; align-items:center; width:100%; margin-bottom:6px;">
                    <strong class="mono" style="font-size:0.85rem; color:#818cf8; flex-grow:1;">${s.id}</strong>
                    <span class="badge badge-neutral" style="font-size:0.7rem; font-weight:bold;">${s.traces.length} turns</span>
                  </div>
                  <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:var(--text-muted);">
                    <span>User: ${s.userId}</span>
                    <span style="color:var(--color-success); font-family:var(--font-mono);">$${s.totalCost.toFixed(4)}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Main Viewport: Chat Dialogue -->
          <div class="pane-detail" id="session-dialogue-mount"></div>
        </div>
      </div>
    `;

    // Attach click events to session cards
    container.querySelectorAll('.session-card-item').forEach(card => {
      card.addEventListener('click', () => {
        Page.selectedSessionId = card.getAttribute('data-sess-id');
        container.querySelectorAll('.session-card-item').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        Page.renderDialogue(sessionsMap[Page.selectedSessionId]);
      });
    });

    // Render dialogue for initially selected session
    if (Page.selectedSessionId && sessionsMap[Page.selectedSessionId]) {
      Page.renderDialogue(sessionsMap[Page.selectedSessionId]);
    }
  };

  Page.renderDialogue = (session) => {
    const mount = document.getElementById('session-dialogue-mount');
    if (!session) return;

    // Sort session traces chronologically
    const sortedTraces = [...session.traces].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    mount.innerHTML = `
      <div style="border-bottom:1px solid var(--border-color); padding-bottom:var(--space-md); margin-bottom:var(--space-lg); display:flex; justify-content:space-between; align-items:center;">
        <div>
          <h2 style="font-size:1.25rem; font-weight:700;">Session Details: <span class="mono" style="color:#818cf8;">${session.id}</span></h2>
          <p style="font-size:0.8rem; color:var(--text-muted); margin-top:2px;">User ID: <span class="mono">${session.userId}</span> | Cumulative Cost: <span style="color:var(--color-success); font-weight:600;">$${session.totalCost.toFixed(4)}</span></p>
        </div>
        <span class="badge ${session.errorsCount > 0 ? 'badge-danger' : 'badge-success'}">
          ${session.errorsCount > 0 ? `${session.errorsCount} Errors` : 'Healthy'}
        </span>
      </div>

      <!-- Dialogue conversation stack -->
      <div style="display:flex; flex-direction:column; gap:var(--space-lg); overflow-y:auto; flex-grow:1; padding-bottom: var(--space-xl);">
        ${sortedTraces.map((trace, idx) => {
          // Parse inputs/outputs for Chat display
          const promptSpan = trace.spans.find(s => s.type === 'llm');
          let userPrompt = JSON.stringify(trace.spans.find(s => s.parentId === null).input);
          let botReply = trace.errorDetails || JSON.stringify(promptSpan ? promptSpan.output : trace.spans[0].output);

          if (promptSpan && promptSpan.input && typeof promptSpan.input === 'object') {
            userPrompt = promptSpan.input.question || promptSpan.input.request || JSON.stringify(promptSpan.input);
          }
          if (promptSpan && promptSpan.output && typeof promptSpan.output === 'object') {
            botReply = promptSpan.output.answer || promptSpan.output.sql || promptSpan.output.error || JSON.stringify(promptSpan.output);
          }

          return `
            <div style="display:flex; flex-direction:column; gap:var(--space-xs); animation:fadeIn var(--transition-normal);">
              <div style="font-size:0.75rem; color:var(--text-muted); display:flex; justify-content:space-between; padding: 0 4px;">
                <span>Turn #${idx + 1} (${trace.model})</span>
                <span class="mono">${trace.duration.toFixed(2)}s | $${trace.cost.toFixed(4)}</span>
              </div>
              
              <!-- User prompt bubble (Right aligned color) -->
              <div class="glass-panel" style="align-self:flex-end; max-width:85%; background:rgba(99, 102, 241, 0.1); border-color:rgba(99, 102, 241, 0.2); padding:12px 16px; border-radius: var(--radius-md) var(--radius-md) 0 var(--radius-md);">
                <p style="font-size:0.9rem; white-space:pre-wrap; color:#e2e8f0; line-height:1.4;">${userPrompt}</p>
              </div>

              <!-- Assistant response bubble (Left aligned color) -->
              <div class="glass-panel" style="align-self:flex-start; max-width:85%; background:var(--bg-secondary); padding:12px 16px; border-radius: var(--radius-md) var(--radius-md) var(--radius-md) 0; border-left: 3px solid ${trace.status === 'error' ? 'var(--color-danger)' : 'var(--accent-cyan)'};">
                <p style="font-size:0.9rem; white-space:pre-wrap; color:#f8fafc; line-height:1.4; font-family:${trace.name === 'Agentic SQL Writer' ? 'var(--font-mono)' : 'inherit'};">${botReply}</p>
                
                <!-- Metrics row inside response -->
                <div style="display:flex; gap:10px; align-items:center; margin-top:10px; border-top:1px solid var(--border-color); padding-top:8px; font-size:0.75rem; color:var(--text-muted);">
                  <span>Tokens: ${trace.tokens}</span>
                  ${trace.scores.relevance ? `
                    <span style="display:flex; align-items:center; gap:3px;">
                      Relevance: <strong style="color:#818cf8;">${trace.scores.relevance}</strong>
                    </span>
                  ` : ''}
                  <a href="#/traces/${trace.id}" style="margin-left:auto; color:var(--accent-cyan); text-decoration:none; font-weight:600;">View Trace Waterfall →</a>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  };

  // Register page
  window.VectorWatchPages.sessions = Page;
})();
