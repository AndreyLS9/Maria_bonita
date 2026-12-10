import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

function lerTokenSalvo() {
  try {
    return localStorage.getItem('token') || '';
  } catch {
    return '';
  }
}

function lerUsuarioSalvo() {
  try {
    const bruto = localStorage.getItem('usuario');
    return bruto ? JSON.parse(bruto) : null;
  } catch {
    return null;
  }
}

function salvarSessao(novoToken, novoUsuario) {
  try {
    if (novoToken) {
      localStorage.setItem('token', novoToken);
    } else {
      localStorage.removeItem('token');
    }

    if (novoUsuario) {
      localStorage.setItem('usuario', JSON.stringify(novoUsuario));
    } else {
      localStorage.removeItem('usuario');
    }
  } catch {
    // Ignora falhas de armazenamento em modos restritos
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => lerTokenSalvo());
  const [usuario, setUsuario] = useState(() => lerUsuarioSalvo());
  const [loading, setLoading] = useState(() => Boolean(lerTokenSalvo()));

  const aplicarSessao = useCallback((novoToken = '', novoUsuario = null) => {
    const tokenLimpo = novoToken || '';
    setToken(tokenLimpo);
    setUsuario(novoUsuario || null);
    salvarSessao(tokenLimpo, novoUsuario || null);
  }, []);

  const logout = useCallback(() => {
    aplicarSessao('', null);
  }, [aplicarSessao]);

  const atualizarUsuario = useCallback(
    (dadosParciaisOuCompleto) => {
      setUsuario((anterior) => {
        const proximo =
          typeof dadosParciaisOuCompleto === 'function'
            ? dadosParciaisOuCompleto(anterior)
            : { ...(anterior || {}), ...(dadosParciaisOuCompleto || {}) };
        salvarSessao(token, proximo);
        return proximo;
      });
    },
    [token]
  );

  const atualizarPerfil = useCallback(
    async (tokenOverride) => {
      const tokenAtivo = tokenOverride || token || lerTokenSalvo();
      if (!tokenAtivo) {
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
    [token, aplicarSessao]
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
        const dadosUsuario = resposta?.usuario || resposta || lerUsuarioSalvo();
        aplicarSessao(tokenInicial, dadosUsuario);
      } catch (erro) {
        if (!ativo) return;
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

  const login = useCallback(
    async (credenciais) => {
      setLoading(true);
      try {
        const dados = await authApi.login(credenciais);
        const tokenRecebido = dados?.token || '';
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
        const tokenRecebido = dados?.token || '';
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