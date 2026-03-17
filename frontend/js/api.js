/**
 * api.js (REAL FASTAPI VERSION)
 * 
 * Connects the frontend to the KeyForge FastAPI backend.
 */

const BASE_URL = 'http://localhost:5001';

class RealApi {
    
    // --- Core Methods ---
    async get(path, params = {}) {
        // Security check: Never allow credentials in query params
        const sensitiveKeys = ['password', 'passwd', 'secret', 'token', 'api_key', 'apikey'];
        for (const key of sensitiveKeys) {
            if (params.hasOwnProperty(key)) {
                throw new Error(`Security error: Cannot send ${key} in query parameters. Use POST instead.`);
            }
        }

        const qs = Object.keys(params).length ? '?' + new URLSearchParams(params).toString() : '';

        return this._fetch(path + qs, { method: 'GET' });
    }

    async post(path, body = {}) {
        if (path === '/auth/logout') {
            localStorage.removeItem('kf_token');
            localStorage.removeItem('kf_user');
            return { success: true };
        }

        const res = await this._fetch(path, {
            method: 'POST',
            body: JSON.stringify(body)
        });

        // Special handling for auth to save the token
        if (path === '/auth/signup' || path === '/auth/login') {
            localStorage.setItem('kf_token', res.access_token);
            localStorage.setItem('kf_user', JSON.stringify(res.user));
            // Ensure setup mark is saved locally too
            localStorage.setItem('kf_setup_completed', 'true');
        }

        return res;
    }

    async patch(path, body = {}) {
        return this._fetch(path, {
            method: 'PATCH',
            body: JSON.stringify(body)
        });
    }

    async del(path) {
        return this._fetch(path, { method: 'DELETE' });
    }

    // --- Internal Helpers ---
    async _fetch(path, options = {}) {
        const url = `${BASE_URL}${path}`;
        
        const headers = {
            'Content-Type': 'application/json',
        };

        // Attach authorization token if present
        const token = localStorage.getItem('kf_token');
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        if (options.headers) {
            Object.assign(headers, options.headers);
        }

        const res = await fetch(url, { ...options, headers });
        
        let data;
        try {
            data = await res.json();
        } catch(e) {
            data = null;
        }

        if (res.status === 401) {
            localStorage.removeItem('kf_token');
            localStorage.removeItem('kf_user');
            if (!window.location.pathname.includes('index.html') && !window.location.pathname.includes('signup.html')) {
                window.location.assign('index.html');
            }
        }

        if (!res.ok) {
            const err = new Error(data && data.detail ? (typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail)) : "API Error");
            err.status = res.status;
            throw err;
        }

        return data;
    }
}

// Export a singleton instance
export const api = new RealApi();
