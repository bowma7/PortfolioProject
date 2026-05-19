/* ========================================
   Secure Auth Demo - JavaScript
   ======================================== */

document.addEventListener('DOMContentLoaded', function () {

  // ==========================================
  // Global State
  // ==========================================

  const state = {
    securityMode: localStorage.getItem('securityMode') || 'secure',
    sidebarCollapsed: localStorage.getItem('sidebarCollapsed') === 'true',
    sessionTimeoutMinutes: parseInt(localStorage.getItem('sessionTimeoutMinutes') || '60', 10)
  };

  // ==========================================
  // Helper Functions 
  // ==========================================

  function getCurrentUsernameFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get('username');
  }

  function getDashboardHref() {
    const username = getCurrentUsernameFromUrl();
    return username
      ? `/dashboard?username=${encodeURIComponent(username)}`
      : '/';
  }

  function getDatabaseHref() {
    const username = getCurrentUsernameFromUrl();
    return username
      ? `/database?username=${encodeURIComponent(username)}`
      : '/database';
  }

  function formatUtcToLocal(timestampString) {
    if (!timestampString || timestampString === 'Never') return timestampString;

    // Convert "YYYY-MM-DD HH:MM:SS" into ISO UTC format
    const isoUtc = timestampString.replace(' ', 'T') + 'Z';
    const date = new Date(isoUtc);

    if (isNaN(date.getTime())) return timestampString;

    return date.toLocaleString();
  }

  // ==========================================
  // Dev Tools Sidebar
  // ==========================================

  function initSidebar() {
    renderSidebar();
    updateMainContentMargin();
  }

  function renderSidebar() {
    const sidebar = document.getElementById('dev-sidebar');
    if (!sidebar) return;

    if (state.sidebarCollapsed) {
      sidebar.classList.add('collapsed');
      sidebar.innerHTML = renderCollapsedSidebar();
    } else {
      sidebar.classList.remove('collapsed');
      sidebar.innerHTML = renderExpandedSidebar();
    }

    attachSidebarEvents();
  }

  function renderCollapsedSidebar() {
    const modeIcons = {
      secure: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>`,
      insecure: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m12 8 0 4"/><path d="m12 16 .01 0"/></svg>`,
      worst_case: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 2 20 20"/><path d="M5 5a1 1 0 0 0-1 1v7c0 5 3.5 7.5 7.67 8.94a1 1 0 0 0 .67.01c.9-.3 1.73-.7 2.5-1.16"/><path d="M22 13V6a1 1 0 0 0-1-1c-2 0-4.5-1.2-6.24-2.72a1.17 1.17 0 0 0-1.52 0C12.4 3.05 11.56 3.6 10.7 4"/></svg>`
    };
    const modeColors = {
      secure: 'var(--primary)',
      insecure: 'var(--warning)',
      worst_case: 'var(--destructive)'
    };

    const currentPage = window.location.pathname;
    const databaseHref = getDatabaseHref();

    return `
      <div class="collapsed-sidebar-strip">
        <button class="collapsed-icon-btn" id="expand-sidebar-btn" title="Expand Dev Tools">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <div class="collapsed-separator"></div>
        <div class="collapsed-icon-btn" style="color: ${modeColors[state.securityMode]}; cursor: default;" title="Mode: ${state.securityMode}">
          ${modeIcons[state.securityMode]}
        </div>
        <button class="collapsed-icon-btn" id="collapsed-reset-btn" title="Reset Database">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
        </button>
        <a class="collapsed-icon-btn ${currentPage === '/database' ? 'active-page' : ''}" href="${databaseHref}" title="View Database" style="${currentPage === '/database' ? 'color: var(--primary);' : ''}">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/></svg>
        </a>
      </div>
    `;
  }

  function renderExpandedSidebar() {
    const modes = [
      {
        key: 'secure',
        label: 'Secure',
        desc: 'bcrypt hashing, parameterized queries, secure sessions',
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>`,
        iconClass: 'mode-icon-secure',
        badgeClass: 'badge-primary'
      },
      {
        key: 'insecure',
        label: 'Insecure',
        desc: 'Weak hashing, basic validation, predictable tokens',
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m12 8 0 4"/><path d="m12 16 .01 0"/></svg>`,
        iconClass: 'mode-icon-insecure',
        badgeClass: 'badge-warning'
      },
      {
        key: 'worst_case',
        label: 'Worst Case',
        desc: 'Plaintext passwords, no validation, no security',
        icon: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 2 20 20"/><path d="M5 5a1 1 0 0 0-1 1v7c0 5 3.5 7.5 7.67 8.94a1 1 0 0 0 .67.01c.9-.3 1.73-.7 2.5-1.16"/><path d="M22 13V6a1 1 0 0 0-1-1c-2 0-4.5-1.2-6.24-2.72a1.17 1.17 0 0 0-1.52 0C12.4 3.05 11.56 3.6 10.7 4"/></svg>`,
        iconClass: 'mode-icon-worst',
        badgeClass: 'badge-destructive'
      }
    ];

    const modeInfo = {
      secure: { hashing: 'bcrypt', validation: 'strict', sessions: 'secure token', color: 'text-primary' },
      insecure: { hashing: 'MD5', validation: 'basic', sessions: 'predictable', color: 'text-warning' },
      worst_case: { hashing: 'plaintext', validation: 'none', sessions: 'none', color: 'text-destructive' }
    };

    const currentPage = window.location.pathname;
    const databaseHref = getDatabaseHref();
    const info = modeInfo[state.securityMode];
    const activeMode = modes.find(m => m.key === state.securityMode);

    let modeButtonsHtml = modes.map(m => `
      <button class="mode-btn ${state.securityMode === m.key ? 'active' : ''}" data-mode="${m.key}">
        <span class="${m.iconClass}">${m.icon}</span>
        <div>
          <div class="mode-btn-label">
            ${m.label}
            ${state.securityMode === m.key ? `<span class="badge ${m.badgeClass}">Active</span>` : ''}
          </div>
          <div class="mode-btn-desc">${m.desc}</div>
        </div>
      </button>
    `).join('');

    return `
      <div class="sidebar-header">
        <div class="sidebar-header-title">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/></svg>
          <span>Dev Tools</span>
        </div>
        <button class="sidebar-collapse-btn" id="collapse-sidebar-btn" title="Collapse sidebar">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>

      <div class="sidebar-content">
        <div>
          <h3 class="sidebar-section-title">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>
            Security Mode
          </h3>
          <div style="display: flex; flex-direction: column; gap: 0.5rem;">
            ${modeButtonsHtml}
          </div>
        </div>

        <div class="sidebar-separator"></div>

        <div>
          <h3 class="sidebar-section-title">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>
            Actions
          </h3>
          <div style="display: flex; flex-direction: column; gap: 0.5rem;">
            <button class="sidebar-action-btn" id="reset-db-btn">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
              <span id="reset-btn-text">Reset Database</span>
            </button>
            <button class="sidebar-action-btn" id="cleanup-sessions-btn">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 6h18"/>
                <path d="M8 6V4h8v2"/>
                <path d="M19 6l-1 14H6L5 6"/>
                <path d="M10 11v6"/>
                <path d="M14 11v6"/>
              </svg>
              <span id="cleanup-btn-text">Clean Expired Sessions</span>
            </button>
            <div class="sidebar-timeout-box">
              <label for="session-timeout-input" class="sidebar-timeout-label">
                Session Timeout (min)
              </label>
              <div class="sidebar-timeout-row">
                <div class="sidebar-timeout-input-wrap">
                  <input
                    id="session-timeout-input"
                    type="number"
                    min="1"
                    max="1440"
                    step="1"
                    value="${state.sessionTimeoutMinutes}"
                    class="sidebar-timeout-input"
                  />
                  <div class="sidebar-timeout-spinner">
                    <button type="button" class="sidebar-timeout-spinner-btn" id="session-timeout-up" aria-label="Increase session timeout">
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="m18 15-6-6-6 6"/>
                      </svg>
                    </button>
                    <button type="button" class="sidebar-timeout-spinner-btn" id="session-timeout-down" aria-label="Decrease session timeout">
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="m6 9 6 6 6-6"/>
                      </svg>
                    </button>
                  </div>
                </div>

                <button class="sidebar-timeout-save-btn" id="save-session-timeout-btn">
                  Save
                </button>
              </div>
            </div>
            <a class="sidebar-action-btn ${currentPage === '/database' ? 'active-page' : ''}" href="${databaseHref}">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/></svg>
              View Database
            </a>
          </div>
        </div>

        <div class="sidebar-separator"></div>

        <div>
          <h3 class="sidebar-section-title">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
            Current State
          </h3>
          <div class="state-info-box">
            <div class="state-info-row">
              <span class="label">Mode</span>
              <span class="value ${info.color}">${activeMode.label}</span>
            </div>
            <div class="state-info-row">
              <span class="label">Hashing</span>
              <span class="value">${info.hashing}</span>
            </div>
            <div class="state-info-row">
              <span class="label">Validation</span>
              <span class="value">${info.validation}</span>
            </div>
            <div class="state-info-row">
              <span class="label">Sessions</span>
              <span class="value">${info.sessions}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="sidebar-footer">
        Secure Auth Demo v1.0
      </div>
    `;
  }

  function attachSidebarEvents() {
    // Collapse / Expand
    const collapseBtn = document.getElementById('collapse-sidebar-btn');
    const expandBtn = document.getElementById('expand-sidebar-btn');

    if (collapseBtn) {
      collapseBtn.addEventListener('click', function () {
        state.sidebarCollapsed = true;
        localStorage.setItem('sidebarCollapsed', 'true');
        renderSidebar();
        updateMainContentMargin();
      });
    }

    if (expandBtn) {
      expandBtn.addEventListener('click', function () {
        state.sidebarCollapsed = false;
        localStorage.setItem('sidebarCollapsed', 'false');
        renderSidebar();
        updateMainContentMargin();
      });
    }

    // Mode buttons
    document.querySelectorAll('.mode-btn[data-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.securityMode = this.getAttribute('data-mode');
        localStorage.setItem('securityMode', state.securityMode);
         fetch("/api/set-mode", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ mode: state.securityMode })
        });
        renderSidebar();
        // Dispatch event for other page components
        window.dispatchEvent(new CustomEvent('securityModeChanged', { detail: state.securityMode }));
      });
    });

    // Reset Database
    const resetBtn = document.getElementById('reset-db-btn');
    const collapsedResetBtn = document.getElementById('collapsed-reset-btn');

    function handleReset(btnTextEl) {
      if (btnTextEl) {
        btnTextEl.textContent = 'Database Reset!';
        setTimeout(function () {
          btnTextEl.textContent = 'Reset Database';
        }, 2000);
      }

      fetch('/api/reset-database', {
        method: 'POST'
      })
      .then(response => response.json())
      .then(data => {
        console.log(data);

        // 🔄 Refresh database view after reset
        if (typeof renderDbContent === 'function') {
          renderDbContent();
        }
      })
      .catch(error => {
        console.error('Reset failed:', error);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        handleReset(document.getElementById('reset-btn-text'));
      });
    }

    if (collapsedResetBtn) {
      collapsedResetBtn.addEventListener('click', function () {
        // Briefly show feedback via title
        this.title = 'Database Reset!';
        setTimeout(() => { this.title = 'Reset Database'; }, 2000);
      });
    }

    // Clean up sessions button.
    const cleanupBtn = document.getElementById('cleanup-sessions-btn');

    function handleCleanup(btnTextEl) {
      if (btnTextEl) {
        btnTextEl.textContent = 'Cleaning...';
      }

      fetch('/api/cleanup-sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ mode: state.securityMode })
      })
      .then(response => response.json())
      .then(data => {
        console.log(data);

        if (btnTextEl) {
          btnTextEl.textContent = `Removed ${data.deleted_count}`;
          setTimeout(function () {
            btnTextEl.textContent = 'Clean Expired Sessions';
          }, 2000);
        }

        window.dispatchEvent(new CustomEvent('sessionsCleaned'));
      })
      .catch(error => {
        console.error('Cleanup failed:', error);

        if (btnTextEl) {
          btnTextEl.textContent = 'Cleanup Failed';
          setTimeout(function () {
            btnTextEl.textContent = 'Clean Expired Sessions';
          }, 2000);
        }
      });
    }

    if (cleanupBtn) {
      cleanupBtn.addEventListener('click', function () {
        handleCleanup(document.getElementById('cleanup-btn-text'));
      });
    }

    const timeoutInput = document.getElementById('session-timeout-input');
    const saveTimeoutBtn = document.getElementById('save-session-timeout-btn');
    const timeoutUpBtn = document.getElementById('session-timeout-up');
    const timeoutDownBtn = document.getElementById('session-timeout-down');

    if (timeoutInput) {

      function clampTimeout(value) {
        if (!Number.isInteger(value)) return state.sessionTimeoutMinutes;
        if (value < 1) return 1;
        if (value > 1440) return 1440;
        return value;
      }

      if (saveTimeoutBtn) {
        saveTimeoutBtn.addEventListener('click', function () {
          const value = parseInt(timeoutInput.value, 10);

          if (!Number.isInteger(value) || value <= 0 || value > 1440) {
            timeoutInput.value = state.sessionTimeoutMinutes;
            return;
          }

          state.sessionTimeoutMinutes = value;
          localStorage.setItem('sessionTimeoutMinutes', String(value));

          const originalText = saveTimeoutBtn.textContent;
          saveTimeoutBtn.textContent = 'Saved';

          setTimeout(function () {
            saveTimeoutBtn.textContent = originalText;
          }, 1200);
        });
      }

      if (timeoutUpBtn) {
        timeoutUpBtn.addEventListener('click', function () {
          const current = parseInt(timeoutInput.value || state.sessionTimeoutMinutes, 10);
          timeoutInput.value = clampTimeout(current + 1);
        });
      }

      if (timeoutDownBtn) {
        timeoutDownBtn.addEventListener('click', function () {
          const current = parseInt(timeoutInput.value || state.sessionTimeoutMinutes, 10);
          timeoutInput.value = clampTimeout(current - 1);
        });
      }

    }
    
  }

  function updateMainContentMargin() {
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      if (state.sidebarCollapsed) {
        mainContent.classList.add('sidebar-collapsed');
      } else {
        mainContent.classList.remove('sidebar-collapsed');
      }
    }
  }

  // ==========================================
  // Login Form
  // ==========================================

  function initLoginForm() {
    const form = document.getElementById('login-form');
    if (!form) return;

    const passwordInput = document.getElementById('login-password');
    const toggleBtn = document.getElementById('toggle-login-password');
    const submitBtn = document.getElementById('login-submit-btn');
    const feedbackEl = document.getElementById('login-feedback');

    if (toggleBtn && passwordInput) {
      toggleBtn.addEventListener('click', function () {
        const isPassword = passwordInput.type === 'password';
        passwordInput.type = isPassword ? 'text' : 'password';
        this.innerHTML = isPassword
          ? `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>`
          : `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>`;
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const username = document.getElementById('login-username').value.trim();
      const password = passwordInput.value;
      const passwordBytes = new TextEncoder().encode(password).length;

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner"></span> Authenticating...';

      if (feedbackEl) {
        feedbackEl.style.display = 'none';
      }

      if (!username || !password) {
        if (feedbackEl) {
          feedbackEl.className = 'feedback feedback-error';
          feedbackEl.textContent = 'Please fill in all fields.';
          feedbackEl.style.display = 'block';
        }
        submitBtn.disabled = false;
        submitBtn.innerHTML = `Sign In`;
        return;
      }

      if (state.securityMode === 'secure' && passwordBytes > 72) {
        if (feedbackEl) {
          feedbackEl.className = 'feedback feedback-error';
          feedbackEl.textContent = 'Secure mode passwords must be 72 bytes or fewer.';
          feedbackEl.style.display = 'block';
        }
        submitBtn.disabled = false;
        submitBtn.innerHTML = `Sign In`;
        return;
      }

      fetch("/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
          username: username,
          password: password,
          mode: state.securityMode,
          session_duration: String(state.sessionTimeoutMinutes)
        })
      })
      .then(response => {
        if (response.redirected) {
          window.location.href = response.url;
        } else {
          return response.text().then(html => {
            document.open();
            document.write(html);
            document.close();
          });
        }
      })
      .catch(error => {
        console.error("Login error:", error);
        if (feedbackEl) {
          feedbackEl.className = 'feedback feedback-error';
          feedbackEl.textContent = 'Server error.';
          feedbackEl.style.display = 'block';
        }
      })
      .finally(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `Sign In`;
      });
    });
  }

  // ==========================================
  // Register Form
  // ==========================================

  function initRegisterForm() {
    const form = document.getElementById('register-form');
    if (!form) return;

    const passwordInput = document.getElementById('reg-password');
    const confirmInput = document.getElementById('reg-confirm');
    const togglePwBtn = document.getElementById('toggle-reg-password');
    const toggleConfirmBtn = document.getElementById('toggle-reg-confirm');
    const submitBtn = document.getElementById('register-submit-btn');
    const feedbackEl = document.getElementById('register-feedback');
    const strengthContainer = document.getElementById('password-strength');
    const mismatchEl = document.getElementById('password-mismatch');

    function bindToggle(btn, input) {
      if (!btn || !input) return;
      btn.addEventListener('click', function () {
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        this.innerHTML = isPassword
          ? `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>`
          : `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>`;
      });
    }

    bindToggle(togglePwBtn, passwordInput);
    bindToggle(toggleConfirmBtn, confirmInput);

    if (passwordInput && strengthContainer) {
      passwordInput.addEventListener('input', function () {
        const pw = this.value;
        const passwordBytes = new TextEncoder().encode(pw).length;

        if (pw.length === 0) {
          strengthContainer.style.display = 'none';
          return;
        }

        strengthContainer.style.display = 'block';

        const checks = [
          { label: 'At least 8 characters', met: pw.length >= 8 },
          { label: 'Contains uppercase', met: /[A-Z]/.test(pw) },
          { label: 'Contains lowercase', met: /[a-z]/.test(pw) },
          { label: 'Contains number', met: /\d/.test(pw) },
          { label: 'Contains special character', met: /[!@#$%^&*(),.?":{}|<>]/.test(pw) },
          { label: 'Within Secure mode length limit', met: state.securityMode !== 'secure' || passwordBytes <= 72 }
        ];

        const strength = checks.filter(c => c.met).length;
        const strengthClass = strength <= 2 ? 'filled-weak' : strength <= 3 ? 'filled-medium' : 'filled-strong';

        let barHtml = '<div class="strength-bar">';
        for (let i = 0; i < 5; i++) {
          barHtml += `<div class="strength-segment ${i < strength ? strengthClass : ''}"></div>`;
        }
        barHtml += '</div>';

        let checksHtml = '<div class="strength-checks">';
        checks.forEach(function (c) {
          const icon = c.met
            ? `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`
            : `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;
          checksHtml += `<div class="strength-check ${c.met ? 'met' : 'unmet'}">${icon} ${c.label}</div>`;
        });
        checksHtml += '</div>';

        let limitHtml = '';
        if (state.securityMode === 'secure' && passwordBytes > 72) {
          limitHtml = `<p class="password-mismatch" style="display: block;">Secure mode passwords must be 72 bytes or fewer.</p>`;
        }

        strengthContainer.innerHTML = barHtml + checksHtml + limitHtml;
      });
    }

    if (confirmInput && mismatchEl) {
      confirmInput.addEventListener('input', function () {
        if (this.value.length > 0 && passwordInput.value !== this.value) {
          mismatchEl.style.display = 'block';
        } else {
          mismatchEl.style.display = 'none';
        }
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const username = document.getElementById('reg-username').value.trim();
      const password = passwordInput.value;
      const confirm = confirmInput.value;
      const passwordBytes = new TextEncoder().encode(password).length;

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner"></span> Creating account...';

      if (feedbackEl) {
        feedbackEl.style.display = 'none';
      }

      if (!username || !password || !confirm) {
        if (feedbackEl) {
          feedbackEl.className = 'feedback feedback-error';
          feedbackEl.textContent = 'Please fill in all fields.';
          feedbackEl.style.display = 'block';
        }
        submitBtn.disabled = false;
        submitBtn.innerHTML = `Create Account`;
        return;
      }

      if (password !== confirm) {
        if (feedbackEl) {
          feedbackEl.className = 'feedback feedback-error';
          feedbackEl.textContent = 'Passwords do not match.';
          feedbackEl.style.display = 'block';
        }
        submitBtn.disabled = false;
        submitBtn.innerHTML = `Create Account`;
        return;
      }

      if (state.securityMode === 'secure' && passwordBytes > 72) {
        if (feedbackEl) {
          feedbackEl.className = 'feedback feedback-error';
          feedbackEl.textContent = 'Secure mode passwords must be 72 bytes or fewer.';
          feedbackEl.style.display = 'block';
        }
        submitBtn.disabled = false;
        submitBtn.innerHTML = `Create Account`;
        return;
      }

      fetch("/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
          username: username,
          password: password,
          mode: state.securityMode
        })
      })
      .then(response => {
        if (response.redirected) {
          window.location.href = response.url;
          form.reset();
          if (strengthContainer) strengthContainer.style.display = 'none';
          if (mismatchEl) mismatchEl.style.display = 'none';
        } else {
          return response.text().then(html => {
            document.open();
            document.write(html);
            document.close();
          });
        }
      })
      .catch(error => {
        console.error("Register error:", error);
        if (feedbackEl) {
          feedbackEl.className = 'feedback feedback-error';
          feedbackEl.textContent = 'Server error.';
          feedbackEl.style.display = 'block';
        }
      })
      .finally(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `Create Account`;
      });
    });
  }

  // ==========================================
  // Database Page
  // ==========================================

  function initDatabasePage() {
    const dbPage = document.getElementById('database-page');
    if (!dbPage) return;

        const username = getCurrentUsernameFromUrl();
    const backLink = document.querySelector('#database-page .back-link');

    if (backLink) {
      if (username) {
        backLink.href = `/dashboard?username=${encodeURIComponent(username)}`;
        backLink.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
          Back to dashboard
        `;
      } else {
        backLink.href = '/';
        backLink.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
          Back to home
        `;
      }
    }

    let viewMode = state.securityMode;

    let activeTab = 'users';

    function renderDbContent() {

      Promise.all([
        fetch(`/api/users?mode=${viewMode}`).then(r => r.json()),
        fetch(`/api/sessions?mode=${viewMode}`).then(r => r.json())
      ]).then(([users, sessions ]) => { 

        // Mode selector UI (unchanged)
        document.querySelectorAll('.mode-selector-btn').forEach(function (btn) {
          btn.className = 'mode-selector-btn';
          if (btn.dataset.mode === viewMode) {
            btn.classList.add(
              viewMode === 'secure' ? 'active-secure' :
              viewMode === 'insecure' ? 'active-insecure' : 'active-worst'
            );
          }
        });

        // Warning banner (unchanged logic)
        const bannerEl = document.getElementById('db-warning-banner');
        if (bannerEl) {
          if (viewMode === 'secure') {
            bannerEl.style.display = 'none';
          } else {
            bannerEl.style.display = 'flex';
            bannerEl.className =
              viewMode === 'insecure'
                ? 'warning-banner warn-yellow'
                : 'warning-banner warn-red';

            bannerEl.innerHTML = `
              <div>
                <div class="warning-banner-title">
                  ${viewMode === 'insecure'
                    ? 'Insecure Mode Active'
                    : 'Worst Case Mode Active'}
                </div>
              </div>`;
          }
        }

        // Update tab counts
        const usersCount = document.getElementById('users-count');
        const sessionsCount = document.getElementById('sessions-count');

        if (usersCount) usersCount.textContent = users.length;
        if (sessionsCount) sessionsCount.textContent = sessions.length;

        // ======================
        // USERS TABLE
        // ======================

        const usersBody = document.getElementById('users-table-body');

        if (usersBody) {
          usersBody.innerHTML = users.map(function (u) {
            return `
              <tr>
                <td>${u.id}</td>
                <td>${u.username}</td>
                <td><code>${u.password_hash}</code></td>
                <td>${u.storage_mode || 'N/A'}</td>
              </tr>
            `;
          }).join('');
        }

        // ======================
        // SESSIONS TABLE
        // ======================

        const sessionsContent = document.getElementById('sessions-content');

        if (sessionsContent) {

          if (sessions.length === 0) {
            sessionsContent.innerHTML = `
              <div class="empty-state">
                <p>No sessions found</p>
              </div>`;
          } else {

            sessionsContent.innerHTML = `
              <div class="warning-banner warn-yellow" style="margin-bottom: 1rem;">
                <div>
                  <div class="warning-banner-title">Session Hijack Demo</div>
                  <p style="margin: 0.25rem 0 0; font-size: 0.85rem;">
                    Clicking “Simulate Hijack” uses the selected session token as if it were stolen.
                  </p>
                  <p style="margin: 0.25rem 0 0; font-size: 0.85rem;">
                    Secure mode makes tokens harder to guess and adds expiration, but a valid stolen token can still grant access until it expires.
                  </p>
                </div>
              </div>
              <table class="data-table">
                <thead>
                  <tr>
                    <th>id</th>
                    <th>user_id</th>
                    <th>session_token</th>
                    <th>expires_at</th>
                    <th>actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${sessions.map(function (s) {
                    return `
                      <tr>
                        <td>${s.id}</td>
                        <td>${s.user_id}</td>
                        <td><code>${s.session_token}</code></td>
                        <td>${formatUtcToLocal(s.expires_at)}</td>
                        <td>
                          <button class="btn-hijack" onclick="hijackSession('${s.session_token}')">
                             Simulate Hijack
                          </button>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            `;
          }
        }

      });
    }

    function attachCopyButtons() {
      document.querySelectorAll('.copy-btn[data-copy]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const text = this.getAttribute('data-copy');
          navigator.clipboard.writeText(text);
          const origHtml = this.innerHTML;
          this.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;
          setTimeout(() => { this.innerHTML = origHtml; }, 1500);
        });
      });
    }

    // Mode selector buttons
    document.querySelectorAll('.mode-selector-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        viewMode = this.dataset.mode;
        renderDbContent();
      });
    });

    // Tab buttons
    document.querySelectorAll('.tab-btn[data-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTab = this.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        document.getElementById('tab-' + activeTab).classList.add('active');
      });
    });

    // Refresh button
    const refreshBtn = document.getElementById('db-refresh-btn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', function () {
        const icon = this.querySelector('svg');
        if (icon) {
          icon.style.animation = 'spin 0.6s linear';
          setTimeout(() => { icon.style.animation = ''; }, 600);
        }
        renderDbContent();
      });
    }

    // Listen for mode changes from sidebar
    window.addEventListener('securityModeChanged', function (e) {
      viewMode = e.detail;
      renderDbContent();
    });

    window.addEventListener('sessionsCleaned', function () {
      renderDbContent();
    });

    renderDbContent();
  }

  // ==========================================
  // Dashboard Page
  // ==========================================

function initDashboardPage() {
  const dashPage = document.getElementById('dashboard-page');
  if (!dashPage) return;

  const params = new URLSearchParams(window.location.search);
  const username = params.get('username');

  // No username passed from backend redirect -> go back to login
  if (!username) {
    window.location.href = '/login';
    return;
  }

  const modeLabels = {
    secure: 'Secure',
    insecure: 'Insecure',
    worst_case: 'Worst Case'
  };

  const modeColors = {
    secure: 'text-primary',
    insecure: 'text-warning',
    worst_case: 'text-destructive'
  };

  const hashClasses = {
    secure: 'hash-secure',
    insecure: 'hash-insecure',
    worst_case: 'hash-worst'
  };

  Promise.all([
    fetch('/api/users').then(r => r.json()),
    fetch('/api/sessions').then(r => r.json())
  ])
  .then(([users, sessions]) => {
    const user = users.find(u => u.username === username);

    if (!user) {
      window.location.href = '/login';
      return;
    }

    const dashboardDatabaseLink = document.querySelector('.dashboard-action-card[href="/database"]');
    if (dashboardDatabaseLink) {
      dashboardDatabaseLink.href = `/database?username=${encodeURIComponent(user.username)}`;
    }

    // Find this user's most recent session
    const userSessions = sessions
      .filter(s => String(s.user_id) === String(user.id))
      .sort((a, b) => Number(b.id) - Number(a.id));

    const latestSession = userSessions.length > 0 ? userSessions[0] : null;

    const usernameEl = document.getElementById('dashboard-username');
    if (usernameEl) usernameEl.textContent = user.username;

    const infoUsername = document.getElementById('dash-info-username');
    if (infoUsername) infoUsername.textContent = user.username;

    const infoMode = document.getElementById('dash-info-mode');
    if (infoMode) {
      infoMode.textContent = modeLabels[user.storage_mode] || user.storage_mode || '--';
      infoMode.className = 'dashboard-info-value ' + (modeColors[user.storage_mode] || '');
    }

    const infoHash = document.getElementById('dash-info-hash');
    if (infoHash) {
      if (user.storage_mode === 'secure') {
        infoHash.textContent = 'bcrypt';
      } else if (user.storage_mode === 'insecure') {
        infoHash.textContent = 'MD5';
      } else if (user.storage_mode === 'worst_case') {
        infoHash.textContent = 'plaintext';
      } else {
        infoHash.textContent = '--';
      }
    }

    const infoPwValue = document.getElementById('dash-info-pw-value');
    if (infoPwValue) {
      const cls = hashClasses[user.storage_mode] || 'hash-secure';
      const pw = user.password_hash || '--';
      const preview = pw.length > 28 ? pw.substring(0, 28) + '...' : pw;
      infoPwValue.innerHTML =
        '<code class="hash-value ' + cls + '" title="' + pw + '">' + preview + '</code>';
    }

    const infoToken = document.getElementById('dash-info-token');
    if (infoToken) {
      if (latestSession) {
        const cls = hashClasses[user.storage_mode] || 'hash-secure';
        const token = latestSession.session_token || '--';
        const preview = token.length > 28 ? token.substring(0, 28) + '...' : token;
        infoToken.innerHTML =
          '<code class="hash-value ' + cls + '" title="' + token + '">' + preview + '</code>';
      } else {
        infoToken.innerHTML =
          '<code class="hash-value hash-worst">No session</code>';
      }
    }

    const infoTokenType = document.getElementById('dash-info-token-type');
    if (infoTokenType) {
      if (latestSession) {
        if (user.storage_mode === 'secure') {
          infoTokenType.textContent = 'random secure token';
        } else if (user.storage_mode === 'insecure') {
          infoTokenType.textContent = 'predictable token';
        } else {
          infoTokenType.textContent = 'none';
        }
      } else {
        infoTokenType.textContent = 'none';
      }
    }

    const infoExpires = document.getElementById('dash-info-expires');
    if (infoExpires) {
      infoExpires.textContent = latestSession ? (formatUtcToLocal(latestSession.expires_at) || '--') : 'No session';
    }

    const infoStatus = document.getElementById('dash-info-status');
    if (infoStatus) {
      if (!latestSession) {
        infoStatus.className = 'badge badge-destructive';
        infoStatus.textContent = 'No Session';
      } else if (user.storage_mode === 'insecure') {
        infoStatus.className = 'badge badge-warning';
        infoStatus.textContent = 'Weak Session';
      } else if (user.storage_mode === 'secure') {
        infoStatus.className = 'badge badge-primary';
        infoStatus.textContent = 'Active';
      } else {
        infoStatus.className = 'badge badge-destructive';
        infoStatus.textContent = 'Unsafe';
      }
      infoStatus.style.marginLeft = '0';
    }

    const logoutBtn = document.getElementById('logout-action');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        window.location.href = '/';
      });
    }
  })
  .catch(error => {
    console.error('Dashboard load error:', error);
    window.location.href = '/login';
  });
}

  // ==========================================
  // Hijack Demo
  // ==========================================

  window.hijackSession = function (token) {
    const confirmed = confirm(
      "Simulate session hijacking?\n\n" +
      "This will use the selected session token as if it were stolen.\n\n" +
      "If the token is valid, the server will identify the user tied to that token and redirect to that user's dashboard."
    );

    if (!confirmed) return;

    fetch("/api/hijack-session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ token: token })
    })
    .then(res => res.json())
    .then(data => {
      if (data.redirect_url) {
        alert(
          "Hijack successful.\n\n" +
          "Token belongs to: " + (data.username || "unknown user") + "\n" +
          "User ID: " + data.user_id + "\n" +
          "Mode: " + (data.storage_mode || "unknown") + "\n\n" +
          "Redirecting to that user's dashboard."
        );

        window.location.href = data.redirect_url;
      } else {
        alert(data.error || "Hijack failed");
      }
    })
    .catch(error => {
      console.error("Hijack error:", error);
      alert("Hijack failed");
    });
  };

  // ==========================================
  // Init
  // ==========================================

  initSidebar();
  initLoginForm();
  initRegisterForm();
  initDatabasePage();
  initDashboardPage();
});
