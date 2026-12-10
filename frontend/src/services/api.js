const RAW_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
export const API_URL = String(RAW_API_URL).replace(/\/+$/, '');

function construirQueryString(params = {}) {
  const entries = Object.entries(params).filter(
    ([, valor]) => valor !== undefined && valor !== null && String(valor).trim() !== ''
  );
  if (entries.length === 0) return '';
  return `?${new URLSearchParams(entries).toString()}`;
}

export function obterToken(tokenOverride) {
  if (tokenOverride && typeof tokenOverride === 'string') {
    const limpo = tokenOverride.trim();
    if (limpo && limpo !== 'undefined' && limpo !== 'null') return limpo;
  }
  try {
    const salvo = (localStorage.getItem('token') || '').trim();
    return salvo && salvo !== 'undefined' && salvo !== 'null' ? salvo : '';
  } catch {
    return '';
  }
}

export function montarHeaders(tokenOverride, extraHeaders = {}, temBody = true) {
  const token = obterToken(tokenOverride);
  return {
    ...(temBody ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extraHeaders,
  };
}

export async function request(path, options = {}) {
  const { token, headers: customHeaders, body, ...rest } = options;

  const temBody = body !== undefined && body !== null;
  const ehFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const headers = {
    ...(!ehFormData && temBody ? { 'Content-Type': 'application/json' } : {}),
    ...(obterToken(token) ? { Authorization: `Bearer ${obterToken(token)}` } : {}),
    ...customHeaders,
  };

  const caminhoNormalizado = path.startsWith('/') ? path : `/${path}`;
  const corpoFinal = !temBody
    ? undefined
    : ehFormData || typeof body === 'string'
      ? body
      : JSON.stringify(body);

  const response = await fetch(`${API_URL}${caminhoNormalizado}`, {
    ...rest,
    headers,
    ...(corpoFinal !== undefined ? { body: corpoFinal } : {}),
  });

  if (response.status === 204) {
    return null;
  }

  const textoResposta = await response.text().catch(() => '');
  let data = null;
  if (textoResposta) {
    try {
      data = JSON.parse(textoResposta);
    } catch {
      data = textoResposta;
    }
  }

  if (!response.ok) {
    const mensagem =
      (typeof data === 'object' && data !== null && (data.erro || data.message)) ||
      (typeof data === 'string' && data.trim() && !data.trim().startsWith('<')
        ? data.trim()
        : `Erro na requisição (${response.status}).`);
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
  listar: (params = {}, token) =>
    request(`/servicos${construirQueryString(params)}`, { token }),
  obter: (id, token) =>
    request(`/servicos/${id}`, { token }),
  criar: (dados, token) =>
    request('/servicos', { method: 'POST', body: dados, token }),
  atualizar: (id, dados, token) =>
    request(`/servicos/${id}`, { method: 'PUT', body: dados, token }),
  remover: (id, token) =>
    request(`/servicos/${id}`, { method: 'DELETE', token }),
};

export const profissionaisApi = {
  listar: (params = {}, token) =>
    request(`/profissionais${construirQueryString(params)}`, { token }),
  obter: (id, token) =>
    request(`/profissionais/${id}`, { token }),
  horariosDisponiveis: (id, { data, servicoId, servico_id } = {}, token) => {
    const qs = construirQueryString({
      data,
      servico_id: servico_id ?? servicoId,
    });
    return request(`/profissionais/${id}/horarios-disponiveis${qs}`, { token });
  },
  criar: (dados, token) =>
    request('/profissionais', { method: 'POST', body: dados, token }),
  atualizar: (id, dados, token) =>
    request(`/profissionais/${id}`, { method: 'PUT', body: dados, token }),
  remover: (id, token) =>
    request(`/profissionais/${id}`, { method: 'DELETE', token }),
};

export const agendamentosApi = {
  listar: (token, params = {}) =>
    request(`/agendamentos${construirQueryString(params)}`, { token }),
  disponibilidade: ({ profissionalId, servicoId, data } = {}, token) => {
    const qs = construirQueryString({ profissionalId, servicoId, data });
    return request(`/agendamentos/disponibilidade${qs}`, { token });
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
  buscarCep: (cep) =>
    request(`/clientes/cep/${String(cep || '').replace(/\D/g, '')}`),
  listar: (token) =>
    request('/clientes', { token }),
  obter: (id, token) =>
    request(`/clientes/${id}`, { token }),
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