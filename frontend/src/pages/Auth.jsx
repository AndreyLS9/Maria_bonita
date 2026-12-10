import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const BANNER_DESKTOP =
  'https://lh3.googleusercontent.com/aida/ALJJyrDpfgnk9KVzqQN0M3qfu-N_cXiM6mIy9ZObk9XmlfhRUofI418Fc291vOSgpL6W0Ng6MwW0t2rXSo_hNuWt4pu5ugu5GyWMr-_ZaLZa8O8blmxs4FzadlbM0spMgpLW2_Yo6YsZq2kasoGe_1-xh5HfxBs4UZprzVnR00Jjt3DJM-skEUPuHFoOl9olUT40ToZOI8fDVfSckgPjYnYghHMCEuaUP-hJGJJGDSsv1gz1M5u6aybv1A';

const BANNER_MOBILE =
  'https://lh3.googleusercontent.com/aida/ALJJyrBtfAPdir42H8TsRqoGWKqtE5aBk0kYEoRhi9LzCQBXORFvo8VvuPIPn--9mDSdZHDKd8iNIO0BIR3VTEGp3nwQuWBqV3ZmrumUdn0Lp9QoyOYCizIyEm7w4woHAkIuMkrUKNZJEALqXL6IC04qS2pwfIq3BheRbc6Qf4yRWqqzw-woQt5WFgjwM5yr3tIqYEuhUrCogNUG5kHvKs9qt_HJBrqnZIt26hEoFqFswNqwyl51UHpJPA';

const LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDD0nPfE8lmilhQ_eBTg7XowM-HL2PV9CgQ5op1e5Moe_3T8MnM1-bCF7FILDBUtSJg3MbHYDaJIYV-G9ku6loYUvZbuDkm-6SvxcpmuIEgxTsX5geKHuqoHf8I9MeaZsDqNC4o-C6dRxObgcK6jwWvIjR4Etu7hljqAwAOCnHlXr2bvx5SlIK5qoSnT20YHp7-xgxCva5GeeFiZYu6yWR8qxSftepejcP8HVLXsaizno4-q-qzHo4G3P4';

function formatarCep(valor) {
  const digitos = String(valor || '').replace(/\D/g, '').slice(0, 8);
  if (digitos.length <= 5) return digitos;
  return `${digitos.slice(0, 5)}-${digitos.slice(5)}`;
}

export default function Auth({ onNavigate, onAuthSuccess, token: tokenProp, initialTab = 'entrar' }) {
  const [abaAtiva, setAbaAtiva] = useState(initialTab === 'criar' ? 'criar' : 'entrar');
  const [menuAberto, setMenuAberto] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginSenha, setLoginSenha] = useState('');
  const [mostrarSenhaLogin, setMostrarSenhaLogin] = useState(false);

  const [cadNome, setCadNome] = useState('');
  const [cadEmail, setCadEmail] = useState('');
  const [cadTelefone, setCadTelefone] = useState('');
  const [cadSenha, setCadSenha] = useState('');
  const [mostrarSenhaCad, setMostrarSenhaCad] = useState(false);

  const [cadCep, setCadCep] = useState('');
  const [cadRua, setCadRua] = useState('');
  const [cadBairro, setCadBairro] = useState('');
  const [cadCidade, setCadCidade] = useState('');
  const [cadUf, setCadUf] = useState('');
  const [cepStatus, setCepStatus] = useState('idle');
  const [cepMensagem, setCepMensagem] = useState('');

  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const token = tokenProp || localStorage.getItem('token');

  useEffect(() => {
    const digitos = cadCep.replace(/\D/g, '');
    if (digitos.length === 0) {
      setCepStatus('idle');
      setCepMensagem('');
      return;
    }
    if (digitos.length < 8) {
      setCepStatus('idle');
      setCepMensagem('Digite os 8 dígitos do CEP');
      return;
    }

    let ativo = true;
    const controller = new AbortController();

    async function consultarCep() {
      setCepStatus('loading');
      setCepMensagem('Buscando endereço...');

      try {
        const headers = {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        };
        const resp = await fetch(`https://viacep.com.br/ws/${digitos}/json/`, {
          headers,
          signal: controller.signal,
        });
        if (!resp.ok) throw new Error('Falha ao consultar o ViaCEP.');
        const dados = await resp.json();
        if (!ativo) return;

        if (dados.erro) {
          setCepStatus('error');
          setCepMensagem('CEP não encontrado');
          return;
        }

        setCadRua(dados.logradouro || '');
        setCadBairro(dados.bairro || '');
        setCadCidade(dados.localidade || '');
        setCadUf((dados.uf || '').toUpperCase());
        setCepStatus('success');
        setCepMensagem('Endereço preenchido');
      } catch (err) {
        if (err.name === 'AbortError' || !ativo) return;
        setCepStatus('error');
        setCepMensagem('Não foi possível buscar o CEP');
      }
    }

    consultarCep();

    return () => {
      ativo = false;
      controller.abort();
    };
  }, [cadCep, token]);

  function trocarAba(novaAba) {
    setAbaAtiva(novaAba);
    setErro('');
    setSucesso('');
  }

  function irPara(destino) {
    setMenuAberto(false);
    if (typeof onNavigate === 'function') {
      onNavigate(destino);
    }
  }

  function concluirAutenticacao(dados, destinoPadrao = '/agendar') {
    if (dados?.token) {
      localStorage.setItem('token', dados.token);
    }
    if (dados?.usuario) {
      localStorage.setItem('usuario', JSON.stringify(dados.usuario));
    }
    if (typeof onAuthSuccess === 'function') {
      onAuthSuccess(dados);
    }
    if (typeof onNavigate === 'function') {
      const destino = dados?.usuario?.perfil === 'ADMIN' ? '/admin' : destinoPadrao;
      onNavigate(destino);
    }
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    setErro('');
    setSucesso('');

    if (!loginEmail.trim() || !loginSenha.trim()) {
      setErro('Informe seu e-mail e sua senha para entrar.');
      return;
    }

    setLoading(true);
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      const resp = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          email: loginEmail.trim(),
          senha: loginSenha,
        }),
      });

      const dados = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setErro(dados.erro || 'E-mail ou senha incorretos. Confira seus dados e tente novamente.');
        return;
      }

      setSucesso('Login realizado com sucesso! Redirecionando...');
      concluirAutenticacao(dados, '/agendar');
    } catch {
      setErro('Não foi possível conectar ao servidor. Tente novamente em instantes.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCadastroSubmit(e) {
    e.preventDefault();
    setErro('');
    setSucesso('');

    if (!cadNome.trim() || !cadEmail.trim() || !cadSenha) {
      setErro('Preencha nome completo, e-mail e senha para criar sua conta.');
      return;
    }
    if (cadSenha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      const resp = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          nome: cadNome.trim(),
          email: cadEmail.trim(),
          telefone: cadTelefone.trim() || null,
          senha: cadSenha,
          cep: cadCep.replace(/\D/g, '') || null,
          logradouro: cadRua.trim() || null,
          bairro: cadBairro.trim() || null,
          cidade: cadCidade.trim() || null,
          uf: cadUf.trim() || null,
        }),
      });

      const dados = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setErro(dados.erro || 'Não foi possível criar a conta. Verifique os dados informados.');
        return;
      }

      setSucesso('Conta criada com sucesso! Redirecionando...');
      concluirAutenticacao(dados, '/agendar');
    } catch {
      setErro('Não foi possível conectar ao servidor. Tente novamente em instantes.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body antialiased selection:bg-primary-container selection:text-on-primary-container">
      {/* Barra superior apenas no mobile */}
      <header className="sticky top-0 z-30 md:hidden bg-surface border-b border-outline-variant">
        <div className="px-gutter-md h-16 flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              onClick={() => setMenuAberto(true)}
              aria-label="Abrir menu"
              aria-expanded={menuAberto}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container shrink-0 transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">menu</span>
            </button>

            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                irPara('/');
              }}
              className="flex items-center gap-gutter-xs min-w-0"
            >
              <img src={LOGO_URL} alt="Logo Studio Maria Bonita" className="h-9 w-auto object-contain shrink-0" />
              <span className="font-headline text-title-md text-on-surface truncate">Studio Maria Bonita</span>
            </a>
          </div>

          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              irPara('/');
            }}
            className="inline-flex items-center gap-gutter-xs font-body text-label-md text-on-surface-muted hover:text-on-surface shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
            <span>Início</span>
          </a>
        </div>
      </header>

      {/* Menu lateral (drawer) no mobile */}
      {menuAberto && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label="Menu de navegação">
          <div onClick={() => setMenuAberto(false)} className="fixed inset-0 bg-on-surface/40" />
          <nav className="relative z-10 w-80 max-w-full min-h-screen bg-surface border-r border-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-xl shadow-xl">
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between pb-gutter-md border-b border-outline-variant">
                <span className="font-headline text-title-lg text-on-surface">Studio Maria Bonita</span>
                <button
                  type="button"
                  onClick={() => setMenuAberto(false)}
                  aria-label="Fechar menu"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">close</span>
                </button>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => irPara('/')}
                  className="w-full text-left px-gutter-md py-3 rounded-md font-body text-label-lg text-on-surface-muted hover:bg-surface-container-low hover:text-on-surface"
                >
                  Início
                </button>
                <button
                  type="button"
                  onClick={() => irPara('/agendar')}
                  className="w-full text-left px-gutter-md py-3 rounded-md font-body text-label-lg text-on-surface-muted hover:bg-surface-container-low hover:text-on-surface"
                >
                  Agendar horário
                </button>
                <button
                  type="button"
                  onClick={() => irPara('/meus-agendamentos')}
                  className="w-full text-left px-gutter-md py-3 rounded-md font-body text-label-lg text-on-surface-muted hover:bg-surface-container-low hover:text-on-surface"
                >
                  Meus agendamentos
                </button>
              </div>
            </div>
            <div className="pt-gutter-md border-t border-outline-variant">
              <button
                type="button"
                onClick={() => setMenuAberto(false)}
                className="w-full inline-flex items-center justify-center px-gutter-lg py-3 rounded-full bg-primary text-on-primary font-body text-label-lg"
              >
                <span>Entrar ou criar conta</span>
              </button>
            </div>
          </nav>
        </div>
      )}

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Coluna esquerda (desktop): imagem elegante em altura total */}
        <section className="hidden lg:flex lg:col-span-6 bg-surface-container-low p-gutter-lg lg:p-gutter-xl flex-col justify-center">
          <div className="relative w-full h-full min-h-[680px] rounded-xl overflow-hidden border border-outline-variant shadow-[0_24px_60px_-15px_rgba(35,9,3,0.12)] bg-on-surface">
            <img
              src={BANNER_DESKTOP}
              alt="Estação de atendimento elegante e iluminada do Studio Maria Bonita"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 p-gutter-xl pt-28 bg-gradient-to-t from-on-surface/95 via-on-surface/75 to-transparent flex flex-col gap-gutter-xs">
              <div className="inline-flex items-center gap-gutter-xs text-surface">
                <span className="material-symbols-outlined text-title-md text-accent" aria-hidden="true">spa</span>
                <span className="font-body text-label-md text-surface">Studio Maria Bonita</span>
              </div>
              <h2 className="font-headline text-headline-md text-surface text-balance">
                Seu momento de cuidado começa aqui
              </h2>
              <p className="font-body text-body-md text-outline text-pretty max-w-lg">
                Acesse sua conta para agendar horários, acompanhar atendimentos e salvar suas preferências.
              </p>
            </div>
          </div>
        </section>

        {/* Coluna direita (desktop) / container principal (mobile) */}
        <section className="lg:col-span-6 px-gutter-md py-gutter-lg md:p-gutter-xl flex flex-col justify-between gap-gutter-lg md:gap-gutter-xl bg-surface">
          {/* Topo no desktop */}
          <div className="hidden md:flex max-w-md w-full mx-auto items-center justify-between gap-gutter-md">
            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                irPara('/');
              }}
              className="flex items-center gap-gutter-sm shrink-0"
            >
              <img src={LOGO_URL} alt="Logo Studio Maria Bonita" className="h-10 w-auto object-contain shrink-0" />
              <span className="font-headline text-title-md text-on-surface">Studio Maria Bonita</span>
            </a>
            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                irPara('/');
              }}
              className="inline-flex items-center gap-gutter-xs font-body text-label-md text-on-surface-muted hover:text-on-surface transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
              <span>Voltar ao início</span>
            </a>
          </div>

          <div className="max-w-md w-full mx-auto my-auto flex flex-col gap-gutter-lg">
            {/* Banner compacto apenas no mobile */}
            <div className="relative h-44 md:hidden rounded-lg overflow-hidden border border-outline-variant bg-on-surface">
              <img src={BANNER_MOBILE} alt="Studio Maria Bonita" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-on-surface/90 via-on-surface/50 to-transparent p-gutter-md flex flex-col justify-end gap-gutter-xs">
                <span className="font-headline text-title-lg text-surface text-balance">
                  Seu momento de cuidado começa aqui
                </span>
                <span className="font-body text-body-sm text-outline">
                  Acesse sua conta ou cadastre-se em segundos.
                </span>
              </div>
            </div>

            <article className="bg-surface-container-high border border-outline-variant rounded-lg p-gutter-lg md:p-gutter-xl shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col gap-gutter-md md:gap-gutter-lg">
              <header className="hidden md:flex flex-col gap-gutter-xs text-center">
                <h1 className="font-headline text-headline-md text-on-surface">Bem-vinda de volta</h1>
                <p className="font-body text-body-sm text-on-surface-muted text-pretty">
                  Entre na sua conta ou faça seu cadastro em menos de um minuto.
                </p>
              </header>

              <div role="tablist" aria-label="Tipo de acesso" className="grid grid-cols-2 gap-gutter-xs p-1 rounded-full bg-surface-container-low border border-outline-variant">
                <button
                  type="button"
                  role="tab"
                  aria-selected={abaAtiva === 'entrar'}
                  onClick={() => trocarAba('entrar')}
                  className={`py-2 md:py-2.5 px-gutter-md rounded-full font-body text-label-md transition-colors duration-state-change ease-state-change ${
                    abaAtiva === 'entrar'
                      ? 'bg-surface-container-high text-on-surface shadow-sm'
                      : 'text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  <span>Entrar</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={abaAtiva === 'criar'}
                  onClick={() => trocarAba('criar')}
                  className={`py-2 md:py-2.5 px-gutter-md rounded-full font-body text-label-md transition-colors duration-state-change ease-state-change ${
                    abaAtiva === 'criar'
                      ? 'bg-surface-container-high text-on-surface shadow-sm'
                      : 'text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  <span>Criar conta</span>
                </button>
              </div>

              {erro && (
                <div
                  role="alert"
                  className="p-gutter-md rounded-md bg-primary-container border border-primary flex items-start gap-gutter-sm text-on-primary-container"
                >
                  <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">error_outline</span>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-label-md">
                      {abaAtiva === 'entrar' ? 'Não foi possível entrar' : 'Não foi possível criar a conta'}
                    </span>
                    <p className="font-body text-body-sm text-pretty">{erro}</p>
                  </div>
                </div>
              )}

              {sucesso && (
                <div
                  role="status"
                  className="p-gutter-md rounded-md bg-success-container border border-success flex items-start gap-gutter-sm text-on-success-container"
                >
                  <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">check_circle</span>
                  <p className="font-body text-body-sm text-pretty">{sucesso}</p>
                </div>
              )}

              {abaAtiva === 'entrar' ? (
                <form onSubmit={handleLoginSubmit} className="flex flex-col gap-gutter-md" noValidate>
                  <div className="flex flex-col gap-gutter-xs">
                    <label htmlFor="login-email" className="font-body text-label-md text-on-surface">
                      E-mail
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="voce@exemplo.com.br"
                      disabled={loading}
                      className={`w-full rounded-md border bg-surface px-gutter-md py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary ${
                        erro ? 'border-primary' : 'border-outline'
                      }`}
                    />
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <label htmlFor="login-password" className="font-body text-label-md text-on-surface">
                        Senha
                      </label>
                      <a
                        href="#recuperar-senha"
                        onClick={(e) => {
                          e.preventDefault();
                          setErro('Entre em contato com o Studio Maria Bonita para redefinir sua senha.');
                        }}
                        className="hidden md:inline font-body text-label-sm text-on-surface-muted hover:text-primary transition-colors duration-state-change ease-state-change"
                      >
                        Esqueceu a senha?
                      </a>
                    </div>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={mostrarSenhaLogin ? 'text' : 'password'}
                        value={loginSenha}
                        onChange={(e) => setLoginSenha(e.target.value)}
                        placeholder="Digite sua senha"
                        disabled={loading}
                        className={`w-full rounded-md border bg-surface px-gutter-md py-2.5 pr-11 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary ${
                          erro ? 'border-primary' : 'border-outline'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setMostrarSenhaLogin((prev) => !prev)}
                        aria-label="Mostrar ou ocultar senha"
                        className="hidden md:inline-flex absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full items-center justify-center text-on-surface-muted hover:text-on-surface transition-colors duration-state-change ease-state-change"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          {mostrarSenhaLogin ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="pt-0 md:pt-gutter-xs">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <span>{loading ? 'Entrando...' : 'Entrar'}</span>
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleCadastroSubmit} className="flex flex-col gap-gutter-md" noValidate>
                  <div className="flex flex-col gap-gutter-xs">
                    <label htmlFor="cad-nome" className="font-body text-label-md text-on-surface">
                      Nome completo
                    </label>
                    <input
                      id="cad-nome"
                      type="text"
                      value={cadNome}
                      onChange={(e) => setCadNome(e.target.value)}
                      placeholder="Ex.: Maria Oliveira"
                      disabled={loading}
                      className="w-full rounded-md border border-outline bg-surface px-gutter-md py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                    <div className="flex flex-col gap-gutter-xs">
                      <label htmlFor="cad-email" className="font-body text-label-md text-on-surface">
                        E-mail
                      </label>
                      <input
                        id="cad-email"
                        type="email"
                        value={cadEmail}
                        onChange={(e) => setCadEmail(e.target.value)}
                        placeholder="voce@exemplo.com.br"
                        disabled={loading}
                        className="w-full rounded-md border border-outline bg-surface px-gutter-md py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <div className="flex flex-col gap-gutter-xs">
                      <label htmlFor="cad-telefone" className="font-body text-label-md text-on-surface">
                        Telefone
                      </label>
                      <input
                        id="cad-telefone"
                        type="tel"
                        value={cadTelefone}
                        onChange={(e) => setCadTelefone(e.target.value)}
                        placeholder="(11) 98765-4321"
                        disabled={loading}
                        className="w-full rounded-md border border-outline bg-surface px-gutter-md py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <label htmlFor="cad-senha" className="font-body text-label-md text-on-surface">
                      Senha
                    </label>
                    <div className="relative">
                      <input
                        id="cad-senha"
                        type={mostrarSenhaCad ? 'text' : 'password'}
                        value={cadSenha}
                        onChange={(e) => setCadSenha(e.target.value)}
                        placeholder="Mínimo de 8 caracteres"
                        disabled={loading}
                        className="w-full rounded-md border border-outline bg-surface px-gutter-md py-2.5 md:pr-11 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setMostrarSenhaCad((prev) => !prev)}
                        aria-label="Mostrar ou ocultar senha"
                        className="hidden md:inline-flex absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full items-center justify-center text-on-surface-muted hover:text-on-surface transition-colors duration-state-change ease-state-change"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          {mostrarSenhaCad ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="pt-0 md:pt-gutter-sm md:border-t md:border-outline-variant flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <label htmlFor="cad-cep" className="font-body text-label-md text-on-surface">
                        CEP
                      </label>
                      {cepStatus === 'success' && (
                        <span className="hidden md:inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-full bg-success-container text-on-success-container font-body text-label-sm">
                          <span className="material-symbols-outlined text-label-md" aria-hidden="true">check_circle</span>
                          <span>{cepMensagem}</span>
                        </span>
                      )}
                      {cepStatus !== 'idle' && cepStatus !== 'success' && (
                        <span className="font-body text-label-sm text-on-surface-muted">{cepMensagem}</span>
                      )}
                    </div>

                    <input
                      id="cad-cep"
                      type="text"
                      value={cadCep}
                      onChange={(e) => setCadCep(formatarCep(e.target.value))}
                      placeholder="00000-000"
                      maxLength={9}
                      disabled={loading}
                      className="w-full rounded-md border border-outline bg-surface px-gutter-md py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
                    />

                    {/* Campos de endereço no mobile */}
                    <div className="grid grid-cols-2 gap-gutter-sm md:hidden">
                      <input
                        type="text"
                        value={cadRua}
                        readOnly
                        placeholder="Rua"
                        aria-label="Rua"
                        className="rounded-md border border-outline-variant bg-surface-container-low px-gutter-sm py-2 font-body text-body-sm text-on-surface"
                      />
                      <input
                        type="text"
                        value={cadBairro}
                        readOnly
                        placeholder="Bairro"
                        aria-label="Bairro"
                        className="rounded-md border border-outline-variant bg-surface-container-low px-gutter-sm py-2 font-body text-body-sm text-on-surface"
                      />
                      <input
                        type="text"
                        value={cadCidade}
                        readOnly
                        placeholder="Cidade"
                        aria-label="Cidade"
                        className="rounded-md border border-outline-variant bg-surface-container-low px-gutter-sm py-2 font-body text-body-sm text-on-surface"
                      />
                      <input
                        type="text"
                        value={cadUf}
                        readOnly
                        placeholder="UF"
                        aria-label="UF"
                        className="rounded-md border border-outline-variant bg-surface-container-low px-gutter-sm py-2 font-body text-body-sm text-on-surface text-center"
                      />
                    </div>

                    {/* Campos de endereço no desktop */}
                    <div className="hidden md:flex flex-col gap-gutter-md">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                        <div className="flex flex-col gap-gutter-xs">
                          <label htmlFor="cad-rua" className="font-body text-label-sm text-on-surface-muted">
                            Rua
                          </label>
                          <input
                            id="cad-rua"
                            type="text"
                            value={cadRua}
                            readOnly
                            className="w-full rounded-md border border-outline-variant bg-surface-container-low px-gutter-md py-2 font-body text-body-sm text-on-surface"
                          />
                        </div>
                        <div className="flex flex-col gap-gutter-xs">
                          <label htmlFor="cad-bairro" className="font-body text-label-sm text-on-surface-muted">
                            Bairro
                          </label>
                          <input
                            id="cad-bairro"
                            type="text"
                            value={cadBairro}
                            readOnly
                            className="w-full rounded-md border border-outline-variant bg-surface-container-low px-gutter-md py-2 font-body text-body-sm text-on-surface"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-gutter-md">
                        <div className="sm:col-span-3 flex flex-col gap-gutter-xs">
                          <label htmlFor="cad-cidade" className="font-body text-label-sm text-on-surface-muted">
                            Cidade
                          </label>
                          <input
                            id="cad-cidade"
                            type="text"
                            value={cadCidade}
                            readOnly
                            className="w-full rounded-md border border-outline-variant bg-surface-container-low px-gutter-md py-2 font-body text-body-sm text-on-surface"
                          />
                        </div>
                        <div className="sm:col-span-1 flex flex-col gap-gutter-xs">
                          <label htmlFor="cad-uf" className="font-body text-label-sm text-on-surface-muted">
                            UF
                          </label>
                          <input
                            id="cad-uf"
                            type="text"
                            value={cadUf}
                            readOnly
                            className="w-full rounded-md border border-outline-variant bg-surface-container-low px-gutter-md py-2 font-body text-body-sm text-on-surface text-center"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-0 md:pt-gutter-xs">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <span>{loading ? 'Criando conta...' : 'Criar conta'}</span>
                    </button>
                  </div>
                </form>
              )}
            </article>
          </div>

          <p className="hidden md:block max-w-md w-full mx-auto text-center font-body text-body-sm text-on-surface-muted">
            © 2026 Studio Maria Bonita. Atendimento com hora marcada.
          </p>
        </section>
      </main>
    </div>
  );
}