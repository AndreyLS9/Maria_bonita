const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export function obterToken(tokenOverride) {
  if (tokenOverride) return tokenOverride;
  try {
    return localStorage.getItem('token') || '';
  } catch {
    return '';
  }
}

export function montarHeaders(tokenOverride, extraHeaders = {}) {
  const token = obterToken(tokenOverride);
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extraHeaders,
  };
}

export async function request(path, options = {}) {
  const { token, headers: customHeaders, body, ...rest } = options;

  const temBody = body !== undefined && body !== null;
  const headers = {
    ...(temBody ? { 'Content-Type': 'application/json' } : {}),
    ...(obterToken(token) ? { Authorization: `Bearer ${obterToken(token)}` } : {}),
    ...customHeaders,
  };

  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers,
    ...(temBody ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const mensagem =
      data?.erro || data?.message || `Erro na requisição (${response.status}).`;
    const erro = new Error(mensagem);
    erro.status = response.status;
    erro.data = data;
    throw erro;
  }

  return data;
}

export const authApi = {
  login: (credenciais) =>
    request('/auth/login', { method: 'POST', body: credenciais }),
  registrar: (dados) =>
    request('/auth/register', { method: 'POST', body: dados }),
  perfil: (token) =>
    request('/auth/me', { method: 'GET', token }),
};

export const servicosApi = {
  listar: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/servicos${qs ? `?${qs}` : ''}`);
  },
  obter: (id) => request(`/servicos/${id}`),
  criar: (dados, token) =>
    request('/servicos', { method: 'POST', body: dados, token }),
  atualizar: (id, dados, token) =>
    request(`/servicos/${id}`, { method: 'PUT', body: dados, token }),
  remover: (id, token) =>
    request(`/servicos/${id}`, { method: 'DELETE', token }),
};

export const profissionaisApi = {
  listar: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/profissionais${qs ? `?${qs}` : ''}`);
  },
  obter: (id) => request(`/profissionais/${id}`),
  horariosDisponiveis: (id, { data, servicoId }) => {
    const qs = new URLSearchParams({ data, servico_id: servicoId }).toString();
    return request(`/profissionais/${id}/horarios-disponiveis?${qs}`);
  },
  criar: (dados, token) =>
    request('/profissionais', { method: 'POST', body: dados, token }),
  atualizar: (id, dados, token) =>
    request(`/profissionais/${id}`, { method: 'PUT', body: dados, token }),
  remover: (id, token) =>
    request(`/profissionais/${id}`, { method: 'DELETE', token }),
};

export const agendamentosApi = {
  listar: (token, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/agendamentos${qs ? `?${qs}` : ''}`, { token });
  },
  disponibilidade: ({ profissionalId, servicoId, data }, token) => {
    const qs = new URLSearchParams({ profissionalId, servicoId, data }).toString();
    return request(`/agendamentos/disponibilidade?${qs}`, { token });
  },
  criar: (dados, token) =>
    request('/agendamentos', { method: 'POST', body: dados, token }),
  atualizar: (id, dados, token) =>
    request(`/agendamentos/${id}`, { method: 'PATCH', body: dados, token }),
  cancelar: (id, token) =>
    request(`/agendamentos/${id}`, { method: 'PATCH', body: { status: 'CANCELADO' }, token }),
  confirmar: (id, token) =>
    request(`/agendamentos/${id}`, { method: 'PATCH', body: { status: 'CONFIRMADO' }, token }),
  excluir: (id, token) =>
    request(`/agendamentos/${id}`, { method: 'DELETE', token }),
};

export const clientesApi = {
  buscarCep: (cep) => request(`/clientes/cep/${String(cep).replace(/\D/g, '')}`),
  listar: (token) => request('/clientes', { token }),
  obter: (id, token) => request(`/clientes/${id}`, { token }),
  atualizar: (id, dados, token) =>
    request(`/clientes/${id}`, { method: 'PATCH', body: dados, token }),
  excluir: (id, token) =>
    request(`/clientes/${id}`, { method: 'DELETE', token }),
};

export default {
  API_URL,
  obterToken,
  montarHeaders,
  request,
  auth: authApi,
  servicos: servicosApi,
  profissionais: profissionaisApi,
  agendamentos: agendamentosApi,
  clientes: clientesApi,
};