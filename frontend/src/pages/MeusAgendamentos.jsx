import { useCallback, useEffect, useMemo, useState } from 'react';
import { agendamentosApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDD0nPfE8lmilhQ_eBTg7XowM-HL2PV9CgQ5op1e5Moe_3T8MnM1-bCF7FILDBUtSJg3MbHYDaJIYV-G9ku6loYUvZbuDkm-6SvxcpmuIEgxTsX5geKHuqoHf8I9MeaZsDqNC4o-C6dRxObgcK6jwWvIjR4Etu7hljqAwAOCnHlXr2bvx5SlIK5qoSnT20YHp7-xgxCva5GeeFiZYu6yWR8qxSftepejcP8HVLXsaizno4-q-qzHo4G3P4';

const IMAGEM_PADRAO =
  'https://lh3.googleusercontent.com/aida/ALJJyrCH5bz19xOVnDRizhhvwJD-I8cLnTPrzoTxf13RsIoRObXJeVzhm04gqvj3603f2QR-yqA3ksO584dwR8atwceny1xZxUbKpGFEAWbK1Coc2XcKzmUm7RlZ-wqvWhhTay_dXgaHam-FgfvrsddDoTvi56dp30jRLyYo5jDU0jZlAAaN45vw7FaDZHLN-YotLmJuvuOgA9wmcAYagq5ZR-Xau-HAWcvs_gq25UYi-4Arra9caxlDBSVLmv9iBJopeA';

const AGENDAMENTOS_EXEMPLO = [
  {
    id: 'demo-1',
    servico: 'Design de Sobrancelhas',
    profissional: 'Maria Clara',
    dataTexto: '12 dez, 2026',
    horario: '14:00',
    status: 'CONFIRMADO',
    grupo: 'proximos',
    imagem: IMAGEM_PADRAO,
    demo: true,
  },
  {
    id: 'demo-2',
    servico: 'Lash Design',
    profissional: 'Maria Clara',
    dataTexto: '19 dez, 2026',
    horario: '10:00',
    status: 'AGENDADO',
    grupo: 'proximos',
    imagem:
      'https://lh3.googleusercontent.com/aida/ALJJyrAV0CUpcA0rqZ0EFF9s19Q5H4_4V6_zRel-M557WgW6U21yd2v43rIzitn1SmWQKAR6wHQ52SmXy_oTKk_2-Ewv2iz4YWGjA3Owz4_l_NiUXSSo0v8r17hOAZgs0Rt6DC9BNk2nzoIZr5GBZT4Ul8dz1bDM5orSczZOORapMYoJoA_WGBbFzh7aeFgNU_JHoEeQXJoATzAicqg3CpyzSnhbKfc7movEpa9jXHZQC82_wuRbid7L',
    demo: true,
  },
  {
    id: 'demo-3',
    servico: 'Corte Feminino',
    profissional: 'Beatriz Oliveira',
    dataTexto: '23 dez, 2026',
    horario: '15:30',
    status: 'CONFIRMADO',
    grupo: 'proximos',
    imagem:
      'https://lh3.googleusercontent.com/aida/ALJJyrAQVlaoXnQFRyDcV4WXSXLTKQ-9ISGzGro5_DnmpWNS_Vt1PuaeRKS_WRXdbxWVXU7iwW9cjGNZSUW17C1aiQnxFejwXSrvETk9Wmv7M5hwWio6WRbBA_0Qr5qyWIoQROcmoKMsRY47aDEmW9rbz4thxEvOIP_Pn8LyVADHvG2cPQ9H_kwvAO_5_kL-f1DECdvT-spKjCEXv4hyrKWsPJ4XQUuMRC8sjJ8j1o2Gtr7L6KQH_prIDw4',
    demo: true,
  },
  {
    id: 'demo-4',
    servico: 'Manicure',
    profissional: 'Beatriz Oliveira',
    dataTexto: '28 nov, 2026',
    horario: '11:00',
    status: 'CONCLUIDO',
    grupo: 'historico',
    imagem:
      'https://lh3.googleusercontent.com/aida/ALJJyrChTjDQr46BYSUYPD-QUCyWDgdinuTWh-Zei2O73kmz6XXhUfTnVApqAN6WPVUWat9o92LmdpI_Bj2VdCrAoPFo79hZ_YKjgUnKf23VRF_alHcPyupmgqofA8bZ5GFMKzu3YTCfkhOslfyPBX5NfShQpOcCcLNhJZ8s64CK95JIkhcbXlOAT05i7IMZ8IC_U5N4BJDry0zt7_GioYe_Jj_GTbE7AjSRbS70nW0z0ZRVNWQnZKGw2D8mLO2g',
    demo: true,
  },
];

function normalizarAgendamento(item) {
  const statusUpper = String(item.status || 'AGENDADO').toUpperCase();
  const isHistorico =
    item.grupo === 'historico' ||
    statusUpper === 'CONCLUIDO' ||
    statusUpper === 'CONCLUÍDO' ||
    statusUpper === 'CANCELADO';

  const inicioDate = item.inicio ? new Date(item.inicio) : null;
  const dataFormatada =
    inicioDate && !Number.isNaN(inicioDate.getTime())
      ? inicioDate.toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '';
  const horaFormatada =
    inicioDate && !Number.isNaN(inicioDate.getTime())
      ? inicioDate.toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
        })
      : '';

  return {
    id: item.id,
    servico:
      (typeof item.servico === 'object' ? item.servico?.nome : item.servico) ||
      item.servicoNome ||
      item.nomeServico ||
      'Serviço',
    profissional:
      (typeof item.profissional === 'object' ? item.profissional?.nome : item.profissional) ||
      item.profissionalNome ||
      'Profissional',
    dataTexto: item.dataTexto || item.data || dataFormatada,
    horario: item.horario || item.hora || horaFormatada,
    status: statusUpper,
    grupo: isHistorico ? 'historico' : 'proximos',
    imagem: item.imagem || item.imagemUrl || IMAGEM_PADRAO,
    demo: false,
  };
}

function renderStatusBadge(status, compact = false) {
  const paddingClass = compact ? 'px-gutter-sm py-0.5' : 'px-gutter-sm py-1';

  if (status === 'CONFIRMADO') {
    return (
      <span
        className={`inline-flex items-center gap-gutter-xs ${paddingClass} rounded-full bg-success text-on-success font-body text-label-sm shrink-0`}
      >
        {!compact && (
          <span className="material-symbols-outlined text-label-md" aria-hidden="true">
            check_circle
          </span>
        )}
        <span>Confirmado</span>
      </span>
    );
  }

  if (status === 'CONCLUIDO' || status === 'CONCLUÍDO') {
    return (
      <span
        className={`inline-flex items-center gap-gutter-xs ${paddingClass} rounded-full bg-surface-container-low text-on-surface-muted border border-outline-variant font-body text-label-sm shrink-0`}
      >
        {!compact && (
          <span className="material-symbols-outlined text-label-md" aria-hidden="true">
            task_alt
          </span>
        )}
        <span>Concluído</span>
      </span>
    );
  }

  if (status === 'CANCELADO') {
    return (
      <span
        className={`inline-flex items-center gap-gutter-xs ${paddingClass} rounded-full bg-primary-container text-on-primary-container font-body text-label-sm shrink-0`}
      >
        {!compact && (
          <span className="material-symbols-outlined text-label-md" aria-hidden="true">
            cancel
          </span>
        )}
        <span>Cancelado</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-gutter-xs ${paddingClass} rounded-full bg-accent-container text-on-accent-container font-body text-label-sm shrink-0`}
    >
      {!compact && (
        <span className="material-symbols-outlined text-label-md" aria-hidden="true">
          schedule
        </span>
      )}
      <span>Agendado</span>
    </span>
  );
}

export default function MeusAgendamentos({
  onNavigate,
  onRemarcar,
  token: tokenProp,
  usuario: usuarioProp,
}) {
  const { token: tokenContexto, usuario: usuarioContexto, encerrarSessao } = useAuth();
  const token = tokenProp || tokenContexto;
  const usuario = usuarioProp || usuarioContexto;

  const [abaAtiva, setAbaAtiva] = useState('proximos');
  const [menuAberto, setMenuAberto] = useState(false);
  const [agendamentos, setAgendamentos] = useState([]);

  const [loading, setLoading] = useState(false);
  const [cancelandoId, setCancelandoId] = useState(null);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const carregarAgendamentos = useCallback(
    async (ativoRef = { current: true }) => {
      setLoading(true);
      setErro('');

      if (!token) {
        if (ativoRef.current) {
          setAgendamentos(AGENDAMENTOS_EXEMPLO);
          setLoading(false);
        }
        return;
      }

      try {
        const dados = await agendamentosApi.listar(token);
        if (!ativoRef.current) return;

        const lista = Array.isArray(dados?.agendamentos)
          ? dados.agendamentos
          : Array.isArray(dados)
          ? dados
          : [];

        setAgendamentos(lista.map(normalizarAgendamento));
      } catch (err) {
        if (!ativoRef.current) return;
        setAgendamentos([]);
        setErro(err?.message || 'Não foi possível carregar seus agendamentos.');
      } finally {
        if (ativoRef.current) setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    const ativoRef = { current: true };
    carregarAgendamentos(ativoRef);
    return () => {
      ativoRef.current = false;
    };
  }, [carregarAgendamentos]);

  const proximos = useMemo(
    () => agendamentos.filter((item) => item.grupo === 'proximos'),
    [agendamentos]
  );

  const historico = useMemo(
    () => agendamentos.filter((item) => item.grupo === 'historico'),
    [agendamentos]
  );

  const listaVisivel = abaAtiva === 'proximos' ? proximos : historico;

  function irPara(destino) {
    setMenuAberto(false);
    if (typeof onNavigate === 'function') {
      onNavigate(destino);
    }
  }

  function handleSair() {
    setMenuAberto(false);
    if (typeof encerrarSessao === 'function') {
      encerrarSessao();
    }
    irPara('/');
  }

  function handleRemarcar(item) {
    if (item.demo || !token) {
      irPara('/auth');
      return;
    }
    if (typeof onRemarcar === 'function') {
      onRemarcar(item);
      return;
    }
    irPara('/agendar');
  }

  async function handleCancelar(item) {
    setErro('');
    setSucesso('');

    if (item.demo || !token) {
      irPara('/auth');
      return;
    }

    setCancelandoId(item.id);
    try {
      await agendamentosApi.cancelar(item.id, token);

      setAgendamentos((prev) =>
        prev.map((ag) =>
          ag.id === item.id ? { ...ag, status: 'CANCELADO', grupo: 'historico' } : ag
        )
      );
      setSucesso(`Agendamento de ${item.servico} cancelado com sucesso.`);
    } catch (err) {
      setErro(err?.message || 'Não foi possível cancelar o agendamento.');
    } finally {
      setCancelandoId(null);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body antialiased selection:bg-primary-container selection:text-on-primary-container">
      {/* Barra superior mobile */}
      <header className="sticky top-0 z-30 md:hidden bg-surface border-b border-outline-variant">
        <div className="px-gutter-md h-16 flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              onClick={() => setMenuAberto(true)}
              aria-label="Abrir menu"
              aria-expanded={menuAberto}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container shrink-0"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                menu
              </span>
            </button>

            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                irPara('/');
              }}
              className="flex items-center gap-gutter-xs min-w-0"
            >
              <img
                src={LOGO_URL}
                alt="Logo Studio Maria Bonita"
                className="h-9 w-auto object-contain shrink-0"
              />
              <span className="font-headline text-title-md text-on-surface truncate">
                Studio Maria Bonita
              </span>
            </a>
          </div>

          <a
            href="#agendar"
            onClick={(e) => {
              e.preventDefault();
              irPara('/agendar');
            }}
            className="inline-flex items-center justify-center px-gutter-md py-2 rounded-full bg-primary text-on-primary font-body text-label-md shadow-sm shrink-0"
          >
            <span>Agendar</span>
          </a>
        </div>
      </header>

      {/* Menu lateral (drawer) no mobile */}
      {menuAberto && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
        >
          <div onClick={() => setMenuAberto(false)} className="fixed inset-0 bg-on-surface/40" />
          <nav className="relative z-10 w-80 max-w-full min-h-screen bg-surface border-r border-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-xl shadow-xl">
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between pb-gutter-md border-b border-outline-variant">
                <span className="font-headline text-title-lg text-on-surface">
                  Studio Maria Bonita
                </span>
                <button
                  type="button"
                  onClick={() => setMenuAberto(false)}
                  aria-label="Fechar menu"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-low text-on-surface border border-outline-variant"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => irPara('/')}
                  className="w-full text-left px-gutter-md py-3 rounded-md font-body text-label-lg text-on-surface-muted hover:bg-surface-container-low"
                >
                  Início
                </button>
                <button
                  type="button"
                  onClick={() => irPara('/agendar')}
                  className="w-full text-left px-gutter-md py-3 rounded-md font-body text-label-lg text-on-surface-muted hover:bg-surface-container-low"
                >
                  Agendar horário
                </button>
                <button
                  type="button"
                  onClick={() => irPara('/meus-agendamentos')}
                  className="w-full text-left px-gutter-md py-3 rounded-md bg-primary-container text-on-primary-container font-body text-label-lg"
                >
                  Meus agendamentos
                </button>
              </div>
            </div>
            <div className="pt-gutter-md border-t border-outline-variant">
              {usuario ? (
                <button
                  type="button"
                  onClick={handleSair}
                  className="w-full inline-flex items-center justify-center px-gutter-lg py-3 rounded-full bg-surface-container-high text-on-surface border border-outline font-body text-label-lg"
                >
                  <span>Sair ({usuario.nome?.split(' ')[0] || 'Conta'})</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => irPara('/auth')}
                  className="w-full inline-flex items-center justify-center px-gutter-lg py-3 rounded-full bg-surface-container-high text-on-surface border border-outline font-body text-label-lg"
                >
                  <span>Entrar</span>
                </button>
              )}
            </div>
          </nav>
        </div>
      )}

      {/* Barra de navegação desktop */}
      <header className="sticky top-0 z-30 hidden md:block bg-surface border-b border-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-xl h-20 flex items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-md shrink-0">
            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                irPara('/');
              }}
              className="flex items-center gap-gutter-sm shrink-0"
            >
              <img
                src={LOGO_URL}
                alt="Logo Studio Maria Bonita"
                className="h-12 w-auto object-contain shrink-0"
              />
              <span className="font-headline text-title-lg text-on-surface tracking-tight">
                Studio Maria Bonita
              </span>
            </a>
          </div>

          <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-gutter-xl">
            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                irPara('/');
              }}
              className="font-body text-label-lg text-on-surface-muted hover:text-on-surface transition-colors duration-state-change ease-state-change"
            >
              Início
            </a>
            <a
              href="#servicos"
              onClick={(e) => {
                e.preventDefault();
                irPara('/#servicos');
              }}
              className="font-body text-label-lg text-on-surface-muted hover:text-on-surface transition-colors duration-state-change ease-state-change"
            >
              Serviços
            </a>
            <a
              href="#profissionais"
              onClick={(e) => {
                e.preventDefault();
                irPara('/#profissionais');
              }}
              className="font-body text-label-lg text-on-surface-muted hover:text-on-surface transition-colors duration-state-change ease-state-change"
            >
              Profissionais
            </a>
            <a
              href="#meus-agendamentos"
              onClick={(e) => {
                e.preventDefault();
                irPara('/meus-agendamentos');
              }}
              aria-current="page"
              className="font-body text-label-lg text-on-surface border-b-2 border-primary pb-0.5 transition-colors duration-state-change ease-state-change"
            >
              Meus agendamentos
            </a>
          </nav>

          <div className="flex items-center gap-gutter-md shrink-0">
            {usuario ? (
              <button
                type="button"
                onClick={handleSair}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-full bg-surface-container-high text-on-surface border border-outline font-body text-label-lg hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
              >
                <span>Sair ({usuario.nome?.split(' ')[0] || 'Conta'})</span>
              </button>
            ) : (
              <a
                href="#entrar"
                onClick={(e) => {
                  e.preventDefault();
                  irPara('/auth');
                }}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-full bg-surface-container-high text-on-surface border border-outline font-body text-label-lg hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
              >
                <span>Entrar</span>
              </a>
            )}

            <a
              href="#agendar"
              onClick={(e) => {
                e.preventDefault();
                irPara('/agendar');
              }}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-full bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
            >
              <span>Agendar horário</span>
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 px-gutter-md py-gutter-lg md:px-gutter-xl md:py-gutter-xl">
        <div className="max-w-[1200px] mx-auto flex flex-col gap-gutter-lg md:gap-gutter-xl">
          {/* Cabeçalho da página + Abas */}
          <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md md:gap-gutter-lg md:border-b md:border-outline-variant md:pb-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                Meus agendamentos
              </h1>
              <p className="font-body text-body-md text-on-surface-muted text-pretty">
                <span className="md:hidden">
                  {token
                    ? 'Gerencie seus próximos horários ou consulte seu histórico.'
                    : 'Prévia de agendamentos. Entre para gerenciar os seus horários.'}
                </span>
                <span className="hidden md:inline">
                  {token
                    ? 'Acompanhe seus horários reservados, remarque quando precisar ou consulte seu histórico.'
                    : 'Exibindo agendamentos de demonstração. Faça login para ver e gerenciar sua conta.'}
                </span>
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filtrar agendamentos"
              className="grid grid-cols-2 md:inline-flex items-center gap-gutter-xs md:gap-0 p-1 rounded-full bg-surface-container-low border border-outline-variant self-stretch md:self-auto shrink-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={abaAtiva === 'proximos'}
                onClick={() => setAbaAtiva('proximos')}
                className={`py-2 md:px-gutter-lg rounded-full font-body text-label-md transition-colors duration-state-change ease-state-change ${
                  abaAtiva === 'proximos'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                <span>Próximos ({proximos.length})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={abaAtiva === 'historico'}
                onClick={() => setAbaAtiva('historico')}
                className={`py-2 md:px-gutter-lg rounded-full font-body text-label-md transition-colors duration-state-change ease-state-change ${
                  abaAtiva === 'historico'
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                <span>Histórico ({historico.length})</span>
              </button>
            </div>
          </section>

          {erro && (
            <div
              role="alert"
              className="p-gutter-md rounded-md bg-primary-container border border-primary flex items-start gap-gutter-sm text-on-primary-container"
            >
              <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
                error_outline
              </span>
              <p className="font-body text-body-sm text-pretty">{erro}</p>
            </div>
          )}

          {sucesso && (
            <div
              role="status"
              className="p-gutter-md rounded-md bg-success-container border border-success flex items-start gap-gutter-sm text-on-success-container"
            >
              <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
                check_circle
              </span>
              <p className="font-body text-body-sm text-pretty">{sucesso}</p>
            </div>
          )}

          {loading ? (
            <div className="bg-surface-container-high border border-outline-variant rounded-lg p-gutter-lg text-center font-body text-body-md text-on-surface-muted">
              Carregando agendamentos...
            </div>
          ) : listaVisivel.length === 0 ? (
            <div className="bg-surface-container-high border border-outline-variant rounded-lg p-gutter-lg text-center flex flex-col items-center gap-gutter-md">
              <p className="font-body text-body-md text-on-surface-muted">
                {abaAtiva === 'proximos'
                  ? 'Você não possui próximos agendamentos no momento.'
                  : 'Seu histórico de agendamentos está vazio.'}
              </p>
              <button
                type="button"
                onClick={() => irPara('/agendar')}
                className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-full bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover"
              >
                <span>Agendar horário</span>
              </button>
            </div>
          ) : (
            <section className="flex flex-col gap-gutter-md">
              {listaVisivel.map((item) => {
                const podeGerenciar = item.grupo === 'proximos' && item.status !== 'CANCELADO';
                const estaCancelando = cancelandoId === item.id;

                return (
                  <article
                    key={item.id}
                    className="bg-surface-container-high border border-outline-variant rounded-lg p-gutter-md md:p-gutter-lg shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md lg:gap-gutter-lg"
                  >
                    {/* Layout mobile compacto */}
                    <div className="flex items-start gap-gutter-md md:hidden">
                      <img
                        src={item.imagem}
                        alt={item.servico}
                        className="w-14 h-14 rounded-md object-cover border border-outline-variant shrink-0"
                      />
                      <div className="flex-1 flex flex-col gap-gutter-xs min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                          <h2 className="font-headline text-title-md text-on-surface">
                            {item.servico}
                          </h2>
                          {renderStatusBadge(item.status, true)}
                        </div>
                        <p className="font-body text-body-sm text-on-surface-muted">
                          {item.profissional} • {item.dataTexto}, {item.horario}
                        </p>
                      </div>
                    </div>

                    {/* Layout desktop completo */}
                    <div className="hidden md:flex items-start sm:items-center gap-gutter-md">
                      <div className="w-16 h-16 rounded-md overflow-hidden border border-outline-variant bg-surface-container-low shrink-0">
                        <img
                          src={item.imagem}
                          alt={item.servico}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex flex-col gap-gutter-xs">
                        <div className="flex flex-wrap items-center gap-gutter-sm">
                          <h2 className="font-headline text-title-lg text-on-surface">
                            {item.servico}
                          </h2>
                          {renderStatusBadge(item.status, false)}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-gutter-lg gap-y-gutter-xs font-body text-body-md text-on-surface-muted">
                          <span className="inline-flex items-center gap-gutter-xs">
                            <span
                              className="material-symbols-outlined text-title-md text-accent"
                              aria-hidden="true"
                            >
                              person
                            </span>
                            <span>{item.profissional}</span>
                          </span>
                          <span className="inline-flex items-center gap-gutter-xs tabular-nums">
                            <span
                              className="material-symbols-outlined text-title-md text-accent"
                              aria-hidden="true"
                            >
                              calendar_today
                            </span>
                            <span>{item.dataTexto}</span>
                          </span>
                          <span className="inline-flex items-center gap-gutter-xs tabular-nums">
                            <span
                              className="material-symbols-outlined text-title-md text-accent"
                              aria-hidden="true"
                            >
                              schedule
                            </span>
                            <span>{item.horario}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Ações mobile */}
                    <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-outline-variant md:hidden">
                      <button
                        type="button"
                        disabled={!podeGerenciar}
                        onClick={() => handleRemarcar(item)}
                        className={`inline-flex items-center justify-center gap-gutter-xs py-2 rounded-full border font-body text-label-md ${
                          podeGerenciar
                            ? 'bg-surface-container-high text-on-surface border-outline'
                            : 'bg-surface-container-low text-on-surface-muted border-outline-variant cursor-not-allowed'
                        }`}
                      >
                        <span>Remarcar</span>
                      </button>
                      <button
                        type="button"
                        disabled={!podeGerenciar || estaCancelando}
                        onClick={() => handleCancelar(item)}
                        className={`inline-flex items-center justify-center gap-gutter-xs py-2 rounded-full border font-body text-label-md ${
                          podeGerenciar
                            ? 'bg-surface text-on-primary-container border-outline-variant'
                            : 'bg-surface-container-low text-on-surface-muted border-outline-variant cursor-not-allowed'
                        }`}
                      >
                        <span>{estaCancelando ? 'Cancelando...' : 'Cancelar'}</span>
                      </button>
                    </div>

                    {/* Ações desktop */}
                    <div className="hidden md:flex flex-wrap items-center gap-gutter-sm pt-gutter-sm lg:pt-0 border-t lg:border-t-0 border-outline-variant shrink-0">
                      <button
                        type="button"
                        disabled={!podeGerenciar}
                        onClick={() => handleRemarcar(item)}
                        className={`inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full border font-body text-label-md transition-colors duration-state-change ease-state-change ${
                          podeGerenciar
                            ? 'bg-surface-container-high text-on-surface border-outline hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
                            : 'bg-surface-container-low text-on-surface-muted border-outline-variant cursor-not-allowed'
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-title-md"
                          aria-hidden="true"
                        >
                          event_repeat
                        </span>
                        <span>Remarcar</span>
                      </button>
                      <button
                        type="button"
                        disabled={!podeGerenciar || estaCancelando}
                        onClick={() => handleCancelar(item)}
                        className={`inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full border font-body text-label-md transition-colors duration-state-change ease-state-change ${
                          podeGerenciar
                            ? 'bg-surface text-on-primary-container border-outline-variant hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
                            : 'bg-surface-container-low text-on-surface-muted border-outline-variant cursor-not-allowed'
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-title-md"
                          aria-hidden="true"
                        >
                          close
                        </span>
                        <span>{estaCancelando ? 'Cancelando...' : 'Cancelar'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}