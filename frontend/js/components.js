/**
 * components.js
 * Simple reusable DOM logic for the prototype
 */

export const Components = {
    // Shared shell template injected across authenticated pages
    initShell(activePage = 'dashboard') {
        const shell = document.createElement('div');
        shell.className = 'app-container';
        
        const instanceName = localStorage.getItem('kf_instance_name') || 'KeyForge Admin';
        const userStr = localStorage.getItem('kf_user');
        const user = userStr ? JSON.parse(userStr) : { email: 'Admin' };

        shell.innerHTML = `
            <aside class="sidebar">
                <div class="sidebar-brand">
                    <div class="sidebar-brand-icon">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path>
                        </svg>
                    </div>
                    ${instanceName}
                </div>
                
                <nav class="mt-8 flex-col gap-2">
                    <a href="dashboard.html" class="nav-item ${activePage === 'dashboard' ? 'active' : ''}">Overview</a>
                    <a href="keys.html" class="nav-item ${activePage === 'keys' ? 'active' : ''}">Virtual Keys</a>
                    <a href="providers.html" class="nav-item ${activePage === 'providers' ? 'active' : ''}">Provider Keys</a>
                    <a href="models.html" class="nav-item ${activePage === 'models' ? 'active' : ''}">Model Registry</a>
                    <a href="teams.html" class="nav-item ${activePage === 'teams' ? 'active' : ''}">Teams</a>
                    <a href="logs.html" class="nav-item ${activePage === 'logs' ? 'active' : ''}">Request Logs</a>
                </nav>

                <div class="sidebar-spacer"></div>

                <div class="nav-item mb-4" style="cursor: pointer" id="logoutBtn">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                    Sign Out
                </div>
                <div class="text-xs text-muted px-4">${user.email}</div>
            </aside>
            <main class="main-content">
                <header class="top-header">
                    <div class="font-medium text-secondary">Gateway Status: <span class="text-success ml-2">• Operational</span></div>
                    <div class="flex items-center gap-4">
                        <a href="settings.html" class="text-secondary hover:text-white">Settings</a>
                    </div>
                </header>
                <div class="page-content" id="page-content">
                    <!-- Page content rendered here -->
                </div>
            </main>
        `;
        
        document.body.appendChild(shell);

        const logoutBtn = document.getElementById('logoutBtn');
        logoutBtn.addEventListener('click', () => {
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
            // reset form if inside
            const form = modal.querySelector('form');
            if (form) form.reset();
        }
    },

    formatCurrency(val) {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
    },

    formatNumber(val) {
        return new Intl.NumberFormat('en-US').format(val);
    }
};

// Auto-bind modal closes
document.addEventListener('click', (e) => {
    if (e.target.matches('.modal-close') || e.target.closest('.modal-close')) {
        const modal = e.target.closest('.modal-overlay');
        if (modal) modal.classList.remove('active');
    }
});
