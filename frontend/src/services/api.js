const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

const TOKEN_KEY = 'dataplus_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      credentials: 'include',
      ...options,
      headers,
    });
  } catch (networkErr) {
    throw new Error(`Falha de rede ao comunicar com o servidor (${API_BASE}): ${networkErr.message}`);
  }

  if (options.responseType === 'blob') {
    if (!response.ok) {
      throw new Error(`Falha ao exportar dados (HTTP ${response.status}).`);
    }
    return response.blob();
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json().catch(() => ({}))
    : {};

  if (!response.ok) {
    const err = new Error(
      payload?.error?.message || `Erro HTTP ${response.status} na comunicação com o servidor.`
    );
    err.status = response.status;
    err.code = payload?.error?.code;
    err.details = payload?.error?.details;
    throw err;
  }

  if (!contentType.includes('application/json')) {
    throw new Error('Resposta inválida do servidor (esperado JSON). Verifique a variável VITE_API_URL.');
  }

  return payload.data;
}

export function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}
