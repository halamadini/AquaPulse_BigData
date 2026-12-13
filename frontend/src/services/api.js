
const API =
    import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        }
    });

    const payload = await response.json().catch(() => ({}));

    if (!response.ok || payload.success === false) {
        throw new Error(payload.message || `HTTP ${response.status}`);
    }

    return payload;
}

export const getReports = () => request('/reports');

export const getStatistics = () =>
    request('/analytics/statistics/latest');

export const getSummary = () =>
    request('/analytics/summary');

export const getAlerts = () =>
    request('/analytics/alerts');

export const postReports = reports =>
    request('/reports', {
        method: 'POST',
        body: JSON.stringify(reports)
    });

export const apiBase = API;
