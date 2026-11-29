const API_BASE = '/api';

async function request(path) {
  const response = await fetch(`${API_BASE}${path}`);
  if (!response.ok) {
    let detail = `Error HTTP ${response.status}`;
    try {
      const body = await response.json();
      if (body?.detail) {
        detail = body.detail;
      }
    } catch {
      // Ignorar si no es JSON
    }
    throw new Error(detail);
  }
  return response.json();
}

export async function checkHealth() {
  return request('/health');
}

export async function searchDocuments({ q = '', mode = 'hybrid', alpha = 0.85, limit = 10 } = {}) {
  const params = new URLSearchParams({
    q,
    mode,
    alpha: String(alpha),
    limit: String(limit),
  });
  return request(`/search?${params.toString()}`);
}

export async function getDocumentDetail(docId) {
  return request(`/documents/${encodeURIComponent(docId)}`);
}

export async function getStats() {
  return request('/stats');
}

export async function getGraph() {
  return request('/graph');
}

export async function evaluateEngine({ alpha = 0.7, beta = 1.0, k = 5 } = {}) {
  const params = new URLSearchParams({
    alpha: String(alpha),
    beta: String(beta),
    k: String(k),
  });
  return request(`/evaluate?${params.toString()}`);
}
