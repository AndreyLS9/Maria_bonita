import { StrictMode, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Home from './pages/Home.jsx';
import Auth from './pages/Auth.jsx';
import AgendarHorario from './pages/AgendarHorario.jsx';
import MeusAgendamentos from './pages/MeusAgendamentos.jsx';
import PainelAdmin from './pages/PainelAdmin.jsx';

function lerUsuarioSalvo() {
  try {
    const bruto = localStorage.getItem('usuario');
    return bruto ? JSON.parse(bruto) : null;
  } catch {
    return null;
  }
}

function normalizarRota(pathname) {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

function App() {
  const [rota, setRota] = useState(() => normalizarRota(window.location.pathname));
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [usuario, setUsuario] = useState(() => lerUsuarioSalvo());
  const [contextoNavegacao, setContextoNavegacao] = useState(null);

  useEffect(() => {
    function aoMudarHistorico() {
      setRota(normalizarRota(window.location.pathname));
    }
    window.addEventListener('popstate', aoMudarHistorico);
    return () => window.removeEventListener('popstate', aoMudarHistorico);
  }, []);

  const navegar = useCallback((destino, extraState = null) => {
    if (typeof destino !== 'string' || !destino.trim()) return;

    if (destino.startsWith('http://') || destino.startsWith('https://')) {
      window.location.assign(destino);
      return;
    }

    const [caminhoBruto, hashBruto] = destino.split('#');
    const caminhoLimpo = normalizarRota(caminhoBruto || '/');

    if (normalizarRota(window.location.pathname) !== caminhoLimpo) {
      window.history.pushState({}, '', caminhoLimpo);
    }

    setContextoNavegacao(extraState);
    setRota(caminhoLimpo);

    if (hashBruto) {
      requestAnimationFrame(() => {
        const alvo = document.getElementById(hashBruto);
        if (alvo) alvo.scrollIntoView({ behavior: 'smooth' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleAuthSuccess = useCallback((dados) => {
    const novoToken = dados?.token || localStorage.getItem('token') || '';
    const novoUsuario = dados?.usuario || lerUsuarioSalvo();
    setToken(novoToken);
    setUsuario(novoUsuario);
  }, []);

  const handleRemarcar = useCallback(
    (agendamento) => {
      navegar('/agendar', { remarcar: agendamento });
    },
    [navegar]
  );

  const handleConfirmSchedule = useCallback((payload) => {
    setContextoNavegacao((prev) => ({ ...prev, ultimoAgendamento: payload }));
  }, []);

  const rotaAtual = rota === '/login' || rota === '/cadastro' ? '/auth' : rota;
  const abaInicialAuth = rota === '/cadastro' ? 'criar' : contextoNavegacao?.aba || 'entrar';

  switch (rotaAtual) {
    case '/auth':
      return (
        <Auth
          onNavigate={navegar}
          onAuthSuccess={handleAuthSuccess}
          token={token}
          initialTab={abaInicialAuth}
        />
      );
    case '/agendar':
      return (
        <AgendarHorario
          onNavigate={navegar}
          onConfirmSchedule={handleConfirmSchedule}
          token={token}
          usuario={usuario}
          estadoInicial={contextoNavegacao}
        />
      );
    case '/meus-agendamentos':
      return (
        <MeusAgendamentos
          onNavigate={navegar}
          onRemarcar={handleRemarcar}
          token={token}
          usuario={usuario}
        />
      );
    case '/admin':
      return (
        <PainelAdmin
          onNavigate={navegar}
          token={token}
          usuario={usuario}
        />
      );
    case '/':
    default:
      return (
        <Home
          onNavigate={navegar}
          token={token}
          usuario={usuario}
        />
      );
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);