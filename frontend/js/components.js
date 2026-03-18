/**
 * components.js
 * Reusable DOM shell for authenticated pages — FORGE design system
 */

const NAV_ITEMS = [
  {
    href: 'dashboard.html',
    id: 'dashboard',
    label: 'Overview',
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  },
  {
    href: 'keys.html',
    id: 'keys',
    label: 'Virtual Keys',
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>`,
  },
  {
    href: 'providers.html',
    id: 'providers',
    label: 'Provider Keys',
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  },
  {
    href: 'models.html',
    id: 'models',
    label: 'Model Registry',
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>`,
  },
  {
    href: 'teams.html',
    id: 'teams',
    label: 'Teams',
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  },
  {
    href: 'logs.html',
    id: 'logs',
    label: 'Request Logs',
    icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
  },
];

export const Components = {
  initShell(activePage = 'dashboard') {
    const shell = document.createElement('div');
    shell.className = 'app-container';

    const instanceName = localStorage.getItem('kf_instance_name') || 'Local Instance';
    const userStr = localStorage.getItem('kf_user');
    const user = userStr ? JSON.parse(userStr) : { email: 'admin' };

    const navHTML = NAV_ITEMS.map(item => `
      <a href="${item.href}" class="nav-item ${activePage === item.id ? 'active' : ''}">
        ${item.icon}
        ${item.label}
      </a>
    `).join('');

    shell.innerHTML = `
      <aside class="sidebar">
        <div class="sidebar-brand">
          <div class="sidebar-brand-icon">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0a0809" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
            </svg>
          </div>
          <div class="sidebar-brand-text">
            <div class="sidebar-brand-name">KeyForge</div>
            <div class="sidebar-brand-sub">${instanceName}</div>
          </div>
        </div>

        <nav class="sidebar-nav">
          ${navHTML}
        </nav>

        <div class="sidebar-footer">
          <div class="sidebar-user">${user.email}</div>
          <button
            class="nav-item"
            style="width:100%;background:none;border:none;cursor:pointer;text-align:left;"
            id="logoutBtn"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      <main class="main-content">
        <header class="top-header">
          <div class="header-status">
            <span class="status-dot"></span>
            Gateway Operational
          </div>
          <div style="display:flex;align-items:center;gap:1rem;">
            <a href="settings.html" style="font-size:0.7rem;color:var(--text-muted);letter-spacing:0.08em;font-family:var(--font-mono);text-transform:uppercase;">
              Settings
            </a>
          </div>
        </header>
        <div class="page-content" id="page-content">
          <!-- page content injected here -->
        </div>
      </main>
    `;

    document.body.appendChild(shell);

    document.getElementById('logoutBtn').addEventListener('click', () => {
      localStorage.removeItem('kf_token');
      localStorage.removeItem('kf_user');
      window.location.assign('index.html');
    });

    return document.getElementById('page-content');
  },

  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('active');
  },

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('active');
      const form = modal.querySelector('form');
      if (form) form.reset();
    }
  },

  formatCurrency(val) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  },

  formatNumber(val) {
    return new Intl.NumberFormat('en-US').format(val);
  },
};

// Auto-bind modal closes
document.addEventListener('click', (e) => {
  if (e.target.matches('.modal-close') || e.target.closest('.modal-close')) {
    const modal = e.target.closest('.modal-overlay');
    if (modal) modal.classList.remove('active');
  }
});
