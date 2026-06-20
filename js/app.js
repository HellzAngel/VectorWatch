// VectorWatch AI Observability — Core Router and App Controller

(function() {
  const App = {
    currentRoute: '',
    currentPage: null,
    loadedPages: {},
    elements: {}
  };

  // Page Registry
  window.VectorWatchPages = {};

  // Init App Shell
  App.init = () => {
    // Cache UI elements
    App.elements.sidebar          = document.getElementById('sidebar');
    App.elements.collapseBtn      = document.getElementById('sidebar-collapse-btn');
    App.elements.projSelector     = document.getElementById('proj-selector');
    App.elements.breadcrumbCurrent= document.getElementById('breadcrumb-current');
    App.elements.bellBtn          = document.getElementById('bell-btn');
    App.elements.bellBadge        = document.getElementById('bell-badge');
    App.elements.pageContent      = document.getElementById('page-content');
    App.elements.themeToggleBtn   = document.getElementById('theme-toggle-btn');
    App.elements.searchInput      = document.getElementById('topbar-search-input');
    App.elements.searchDropdown   = document.getElementById('topbar-search-dropdown');

    // Global Modal
    App.elements.modal       = document.getElementById('global-modal');
    App.elements.modalTitle  = document.getElementById('modal-title');
    App.elements.modalBody   = document.getElementById('modal-body');
    App.elements.modalClose  = document.getElementById('modal-close-btn');
    App.elements.modalConfirm= document.getElementById('modal-confirm-btn');
    App.elements.modalFooter = document.getElementById('modal-footer');

    // Sidebar Collapsing
    const collapsed = localStorage.getItem('sidebar_collapsed') === 'true';
    if (collapsed) App.elements.sidebar.classList.add('collapsed');
    App.elements.collapseBtn.addEventListener('click', () => {
      App.elements.sidebar.classList.toggle('collapsed');
      localStorage.setItem('sidebar_collapsed', App.elements.sidebar.classList.contains('collapsed'));
    });

    // Theme Initial State
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
      document.body.classList.add('dark-mode');
      App.updateThemeIcon(true);
    } else {
      App.updateThemeIcon(false);
    }

    App.elements.themeToggleBtn.addEventListener('click', () => {
      const isDark = document.body.classList.toggle('dark-mode');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
      App.updateThemeIcon(isDark);

      // Re-mount the current page so all canvas charts repaint with new theme colors.
      if (App.currentPage && App.currentPage.mount) {
        requestAnimationFrame(() => {
          const hash = window.location.hash || '#/dashboard';
          const parts = hash.split('/');
          const paramId = parts[2] || null;
          App.elements.pageContent.innerHTML = '';
          App.currentPage.mount(App.elements.pageContent, paramId);
        });
      }
    });

    // Hash Router
    window.addEventListener('hashchange', App.handleRoute);
    window.addEventListener('load', App.handleRoute);

    // ⌘K / Ctrl+K focuses the inline search
    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        App.elements.searchInput.focus();
        App.elements.searchInput.select();
      }
      if (e.key === 'Escape') {
        App.closeSearchDropdown();
        App.closeModal();
        App.elements.searchInput.blur();
      }
    });

    // Inline search — wire up input events
    App.elements.searchInput.addEventListener('input', App.handleSearchInput);
    App.elements.searchInput.addEventListener('focus', App.handleSearchInput);

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (!document.getElementById('topbar-search-wrap').contains(e.target)) {
        App.closeSearchDropdown();
      }
    });

    App.elements.bellBtn.addEventListener('click', App.openNotifications);
    App.elements.modalClose.addEventListener('click', App.closeModal);
    App.elements.modalConfirm.addEventListener('click', App.closeModal);

    // Sync monitors active alarm count to notifications bell
    App.updateAlertBadge();
  };

  // Route parser
  App.handleRoute = () => {
    const hash = window.location.hash || '#/dashboard';
    const parts = hash.split('/');
    const pageName = parts[1] || 'dashboard';
    const paramId = parts[2] || null;

    // Highlight current nav item in sidebar
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
      if (item.getAttribute('data-page') === pageName) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Breadcrumb Update
    const capName = pageName.charAt(0).toUpperCase() + pageName.slice(1);
    App.elements.breadcrumbCurrent.textContent = capName;

    // Lazy load Page script
    App.loadPageScript(pageName, () => {
      const pageController = window.VectorWatchPages[pageName];
      if (pageController && pageController.mount) {
        // Unmount previous if exists
        if (App.currentPage && App.currentPage.unmount) {
          App.currentPage.unmount();
        }
        
        App.elements.pageContent.innerHTML = '';
        App.currentPage = pageController;
        
        // Handle loading transition
        App.elements.pageContent.className = 'anim-fade';
        pageController.mount(App.elements.pageContent, paramId);
      } else {
        App.elements.pageContent.innerHTML = `
          <div style="padding: 100px; text-align: center;">
            <h2>Page Not Found</h2>
            <p>The page "${pageName}" is not registered in window.VectorWatchPages.</p>
          </div>
        `;
      }
    });
  };

  // Dynamic script loader
  App.loadPageScript = (pageName, callback) => {
    if (App.loadedPages[pageName]) {
      callback();
      return;
    }

    const script = document.createElement('script');
    script.src = `js/pages/${pageName}.js?v=5`;
    script.onload = () => {
      App.loadedPages[pageName] = true;
      callback();
    };
    script.onerror = () => {
      console.error(`Failed to load page script: js/pages/${pageName}.js`);
      callback(); // call it anyway to display the fallback view
    };
    document.head.appendChild(script);
  };

  // Update Notification Badge count based on active incidents
  App.updateAlertBadge = () => {
    const activeAlerts = window.VectorWatchData.monitors.filter(m => m.status === 'critical' || m.status === 'warning').length;
    if (activeAlerts > 0) {
      App.elements.bellBadge.style.display = 'block';
    } else {
      App.elements.bellBadge.style.display = 'none';
    }
  };

  // Sync SVG path of theme icon
  App.updateThemeIcon = (isDark) => {
    const icon = document.getElementById('theme-icon');
    if (!icon) return;
    if (isDark) {
      // Sun icon
      icon.innerHTML = `
        <circle cx="12" cy="12" r="5"></circle>
        <line x1="12" y1="1" x2="12" y2="3"></line>
        <line x1="12" y1="21" x2="12" y2="23"></line>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
        <line x1="1" y1="12" x2="3" y2="12"></line>
        <line x1="21" y1="12" x2="23" y2="12"></line>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
      `;
    } else {
      // Moon icon
      icon.innerHTML = `
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
      `;
    }
  };

  // Global Modal APIs
  App.showModal = (title, bodyHtml, options = {}) => {
    App.elements.modalTitle.textContent = title;
    App.elements.modalBody.innerHTML = bodyHtml;
    
    // Clear footer by default and add action button
    App.elements.modalFooter.innerHTML = '';
    const closeBtn = document.createElement('button');
    closeBtn.className = 'btn btn-secondary';
    closeBtn.textContent = options.closeText || 'Close';
    closeBtn.addEventListener('click', App.closeModal);
    App.elements.modalFooter.appendChild(closeBtn);

    if (options.actions) {
      options.actions.forEach(action => {
        const actionBtn = document.createElement('button');
        actionBtn.className = `btn ${action.class || 'btn-primary'}`;
        actionBtn.textContent = action.text;
        actionBtn.addEventListener('click', () => {
          action.callback(App.elements.modalBody);
        });
        App.elements.modalFooter.appendChild(actionBtn);
      });
    }

    App.elements.modal.classList.add('active');
  };

  App.closeModal = () => {
    App.elements.modal.classList.remove('active');
  };

  // ── Inline Search ─────────────────────────────────────────────
  App.handleSearchInput = () => {
    const query = App.elements.searchInput.value.trim().toLowerCase();
    const dropdown = App.elements.searchDropdown;

    if (!query) {
      App.closeSearchDropdown();
      return;
    }

    // Search across data
    const traceMatches = window.VectorWatchData.traces.filter(t =>
      t.id.toLowerCase().includes(query) ||
      t.name.toLowerCase().includes(query) ||
      t.model.toLowerCase().includes(query)
    ).slice(0, 5);

    const promptMatches = window.VectorWatchData.prompts.filter(p =>
      p.name.toLowerCase().includes(query)
    ).slice(0, 3);

    const monitorMatches = window.VectorWatchData.monitors.filter(m =>
      m.name.toLowerCase().includes(query) || m.metric.toLowerCase().includes(query)
    ).slice(0, 3);

    const hasResults = traceMatches.length || promptMatches.length || monitorMatches.length;
    dropdown.innerHTML = '';

    if (!hasResults) {
      dropdown.innerHTML = `<div class="search-dropdown-empty">No results for "${query}"</div>`;
      dropdown.classList.remove('hidden');
      return;
    }

    const renderSection = (label, items) => {
      const sec = document.createElement('div');
      const lbl = document.createElement('div');
      lbl.className = 'search-dropdown-section-label';
      lbl.textContent = label;
      sec.appendChild(lbl);
      items.forEach(item => sec.appendChild(item));
      dropdown.appendChild(sec);
    };

    if (traceMatches.length) {
      renderSection('Traces', traceMatches.map(t => {
        const el = document.createElement('div');
        el.className = 'search-dropdown-item';
        el.innerHTML = `
          <span class="search-dropdown-item-name">${t.name} <span style="color:var(--text-muted);font-size:0.73rem;font-family:var(--font-mono)">${t.id}</span></span>
          <span class="badge ${t.status === 'success' ? 'badge-success' : 'badge-danger'}">${t.status.toUpperCase()}</span>
        `;
        el.addEventListener('mousedown', (e) => {
          e.preventDefault();
          App.closeSearchDropdown();
          App.elements.searchInput.value = '';
          window.location.hash = `#/traces/${t.id}`;
        });
        return el;
      }));
    }

    if (promptMatches.length) {
      renderSection('Prompts', promptMatches.map(p => {
        const el = document.createElement('div');
        el.className = 'search-dropdown-item';
        el.innerHTML = `
          <span class="search-dropdown-item-name">${p.name}</span>
          <span class="search-dropdown-item-meta">v${p.activeVersion}</span>
        `;
        el.addEventListener('mousedown', (e) => {
          e.preventDefault();
          App.closeSearchDropdown();
          App.elements.searchInput.value = '';
          window.location.hash = '#/prompts';
        });
        return el;
      }));
    }

    if (monitorMatches.length) {
      renderSection('Monitors', monitorMatches.map(m => {
        const el = document.createElement('div');
        el.className = 'search-dropdown-item';
        el.innerHTML = `
          <span class="search-dropdown-item-name">${m.name}</span>
          <span class="badge ${m.status === 'healthy' ? 'badge-success' : m.status === 'warning' ? 'badge-warning' : 'badge-danger'}">${m.status.toUpperCase()}</span>
        `;
        el.addEventListener('mousedown', (e) => {
          e.preventDefault();
          App.closeSearchDropdown();
          App.elements.searchInput.value = '';
          window.location.hash = '#/monitors';
        });
        return el;
      }));
    }

    dropdown.classList.remove('hidden');
  };

  App.closeSearchDropdown = () => {
    App.elements.searchDropdown.classList.add('hidden');
  };

  // Open Alert Notifications Modal
  App.openNotifications = () => {
    const activeMonitors = window.VectorWatchData.monitors.filter(m => m.status === 'critical' || m.status === 'warning');
    
    let logsHtml = '';
    if (activeMonitors.length === 0) {
      logsHtml = `<p style="text-align: center; color: var(--text-muted); padding: var(--space-md);">All system monitors are operating normally.</p>`;
    } else {
      logsHtml = `
        <div style="display: flex; flex-direction: column; gap: var(--space-sm);">
          <p style="font-size:0.9rem; color:var(--text-secondary); margin-bottom: var(--space-sm);">The following monitoring rule violations require immediate attention:</p>
          ${activeMonitors.map(m => `
            <div class="glass-panel" style="padding: 16px; border-left: 4px solid var(--color-${m.status === 'critical' ? 'danger' : 'warning'});">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <h4 style="font-weight:700;">${m.name}</h4>
                <span class="badge badge-${m.status === 'critical' ? 'danger' : 'warning'}">${m.status.toUpperCase()}</span>
              </div>
              <p style="font-size:0.85rem; color:var(--text-secondary); margin-bottom:6px;">Metric: <span class="mono">${m.metric}</span> | Value violates: ${m.condition}</p>
              <p style="font-size:0.8rem; color:var(--text-muted);">Threshold: ${m.threshold} | Last Checked: ${new Date(m.lastChecked).toLocaleTimeString()}</p>
            </div>
          `).join('')}
        </div>
      `;
    }

    App.showModal('System Incidents Notification', logsHtml, { closeText: 'Close' });
  };

  // Expose global App context
  window.VectorWatchApp = App;

  // Initialize on page load
  document.addEventListener('DOMContentLoaded', App.init);
})();
