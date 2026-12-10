import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

const CHAVE_TOKEN = 'token';
const CHAVE_USUARIO = 'usuario';

function normalizarToken(valor) {
  if (!valor || typeof valor !== 'string') return '';
  const limpo = valor.trim();
  if (!limpo || limpo === 'undefined' || limpo === 'null') return '';
  return limpo;
}

function lerTokenSalvo() {
  try {
    return normalizarToken(localStorage.getItem(CHAVE_TOKEN));
  } catch {
    return '';
  }
}

function lerUsuarioSalvo() {
  try {
    const bruto = localStorage.getItem(CHAVE_USUARIO);
    if (!bruto || bruto === 'undefined' || bruto === 'null') return null;
    const parsed = JSON.parse(bruto);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function salvarSessao(novoToken, novoUsuario) {
  try {
    const tokenLimpo = normalizarToken(novoToken);
    if (tokenLimpo) {
      localStorage.setItem(CHAVE_TOKEN, tokenLimpo);
    } else {
      localStorage.removeItem(CHAVE_TOKEN);
    }

    if (novoUsuario && typeof novoUsuario === 'object') {
      localStorage.setItem(CHAVE_USUARIO, JSON.stringify(novoUsuario));
    } else {
      localStorage.removeItem(CHAVE_USUARIO);
    }
  } catch {
    // Ignora falhas de armazenamento em modos restritos
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => lerTokenSalvo());
  const [usuario, setUsuario] = useState(() => lerUsuarioSalvo());
  const [loading, setLoading] = useState(() => Boolean(lerTokenSalvo()));

  const tokenRef = useRef(token);
  tokenRef.current = token;

  const aplicarSessao = useCallback((novoToken = '', novoUsuario = null) => {
    const tokenLimpo = normalizarToken(novoToken);
    const usuarioLimpo = tokenLimpo ? (novoUsuario || null) : null;

    tokenRef.current = tokenLimpo;
    setToken(tokenLimpo);
    setUsuario(usuarioLimpo);
    salvarSessao(tokenLimpo, usuarioLimpo);
  }, []);

  const logout = useCallback(() => {
    aplicarSessao('', null);
  }, [aplicarSessao]);

  const atualizarUsuario = useCallback((dadosParciaisOuCompleto) => {
    setUsuario((anterior) => {
      const proximo =
        typeof dadosParciaisOuCompleto === 'function'
          ? dadosParciaisOuCompleto(anterior)
          : { ...(anterior || {}), ...(dadosParciaisOuCompleto || {}) };
      const usuarioFinal = proximo || null;
      salvarSessao(tokenRef.current, usuarioFinal);
      return usuarioFinal;
    });
  }, []);

  const atualizarPerfil = useCallback(
    async (tokenOverride) => {
      const tokenAtivo = normalizarToken(tokenOverride) || tokenRef.current || lerTokenSalvo();
      if (!tokenAtivo) {
        aplicarSessao('', null);
        setLoading(false);
        return null;
      }

      setLoading(true);
      try {
        const resposta = await authApi.perfil(tokenAtivo);
        const dadosUsuario = resposta?.usuario || resposta || null;
        if (dadosUsuario) {
          aplicarSessao(tokenAtivo, dadosUsuario);
        }
        return dadosUsuario;
      } catch (erro) {
        if (erro?.status === 401 || erro?.status === 403) {
          aplicarSessao('', null);
        }
        throw erro;
      } finally {
        setLoading(false);
      }
    },
    [aplicarSessao]
  );

  useEffect(() => {
    let ativo = true;

    async function sincronizarSessao() {
      const tokenInicial = lerTokenSalvo();
      if (!tokenInicial) {
        if (ativo) setLoading(false);
        return;
      }

      try {
        const resposta = await authApi.perfil(tokenInicial);
        if (!ativo) return;
        if (tokenRef.current && tokenRef.current !== tokenInicial) return;

        const dadosUsuario = resposta?.usuario || resposta || lerUsuarioSalvo();
        aplicarSessao(tokenInicial, dadosUsuario);
      } catch (erro) {
        if (!ativo) return;
        if (tokenRef.current && tokenRef.current !== tokenInicial) return;

        if (erro?.status === 401 || erro?.status === 403) {
          aplicarSessao('', null);
        }
      } finally {
        if (ativo) setLoading(false);
      }
    }

    sincronizarSessao();
    return () => {
      ativo = false;
    };
  }, [aplicarSessao]);

  useEffect(() => {
    function handleStorageChange(event) {
      if (event.key !== CHAVE_TOKEN && event.key !== CHAVE_USUARIO) return;
      const novoToken = lerTokenSalvo();
      const novoUsuario = novoToken ? lerUsuarioSalvo() : null;
      tokenRef.current = novoToken;
      setToken(novoToken);
      setUsuario(novoUsuario);
    }

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const login = useCallback(
    async (credenciais) => {
      setLoading(true);
      try {
        const dados = await authApi.login(credenciais);
        const tokenRecebido = normalizarToken(dados?.token);
        const usuarioRecebido = dados?.usuario || null;
        aplicarSessao(tokenRecebido, usuarioRecebido);
        return dados;
      } finally {
        setLoading(false);
      }
    },
    [aplicarSessao]
  );

  const registrar = useCallback(
    async (dadosCadastro) => {
      setLoading(true);
      try {
        const dados = await authApi.registrar(dadosCadastro);
        const tokenRecebido = normalizarToken(dados?.token);
        const usuarioRecebido = dados?.usuario || null;
        aplicarSessao(tokenRecebido, usuarioRecebido);
        return dados;
      } finally {
        setLoading(false);
      }
    },
    [aplicarSessao]
  );

  const value = useMemo(
    () => ({
      token,
      usuario,
      loading,
      isAuthenticated: Boolean(token),
      isAdmin: String(usuario?.perfil || '').toUpperCase() === 'ADMIN',
      login,
      registrar,
      logout,
      atualizarUsuario,
      atualizarPerfil,
      aplicarSessao,
    }),
    [token, usuario, loading, login, registrar, logout, atualizarUsuario, atualizarPerfil, aplicarSessao]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return contexto;
}

export default AuthContext;