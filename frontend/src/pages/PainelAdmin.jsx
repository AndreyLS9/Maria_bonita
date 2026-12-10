import { useCallback, useEffect, useMemo, useState } from 'react';
import { agendamentosApi, clientesApi, profissionaisApi, servicosApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDD0nPfE8lmilhQ_eBTg7XowM-HL2PV9CgQ5op1e5Moe_3T8MnM1-bCF7FILDBUtSJg3MbHYDaJIYV-G9ku6loYUvZbuDkm-6SvxcpmuIEgxTsX5geKHuqoHf8I9MeaZsDqNC4o-C6dRxObgcK6jwWvIjR4Etu7hljqAwAOCnHlXr2bvx5SlIK5qoSnT20YHp7-xgxCva5GeeFiZYu6yWR8qxSftepejcP8HVLXsaizno4-q-qzHo4G3P4';

const ADMIN_AVATAR_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrBMSyCytzGGtr0xgjZAj00OzAy5FYFkE_2GeNYfNkRBZoesdJ2TFsWyVoZVVALGvoB8ASis-RZMvwKDxa5OSdymHv2oUVr34cwX-XiDwTXEq3IHiavYv3Mim4u7QLyof687jv-YQLq_XBJtE6WW1NcwtlZysd-GuyHHTv4P0j4cOOpckvZJI9yZSEqV8jm3bxcUsEvChm1a1VVKfLwScwvsDFpWz_mCldM0EYWkQKimRyb2TMk';

const BEATRIZ_AVATAR_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrAQuZixxioqSXTfTnK1iqCBmjkTe_LEcUMAbBuXH5O6sFP0Vyua0TA-jbl2ppJlds-P8br1tdov2hyZLKd2ySzMhILjb5lTuI2yZJkz2I26P0v0ddvi6RPyBtutaD6M1DbT84kaTQajenkXFjcHUO5HeJOHC-omp-Nzp_eE9S9VnS65y0nbmof1G6jVq6lvyG8SI9eA9CdEJ4eDO2KKwNnT5uGkuNHtaNMtHzWiDSmA4Z551g_6IQ';

const IMG_SOBRANCELHAS =
  'https://lh3.googleusercontent.com/aida/ALJJyrCH5bz19xOVnDRizhhvwJD-I8cLnTPrzoTxf13RsIoRObXJeVzhm04gqvj3603f2QR-yqA3ksO584dwR8atwceny1xZxUbKpGFEAWbK1Coc2XcKzmUm7RlZ-wqvWhhTay_dXgaHam-FgfvrsddDoTvi56dp30jRLyYo5jDU0jZlAAaN45vw7FaDZHLN-YotLmJuvuOgA9wmcAYagq5ZR-Xau-HAWcvs_gq25UYi-4Arra9caxlDBSVLmv9iBJopeA';

const IMG_LASH =
  'https://lh3.googleusercontent.com/aida/ALJJyrAV0CUpcA0rqZ0EFF9s19Q5H4_4V6_zRel-M557WgW6U21yd2v43rIzitn1SmWQKAR6wHQ52SmXy_oTKk_2-Ewv2iz4YWGjA3Owz4_l_NiUXSSo0v8r17hOAZgs0Rt6DC9BNk2nzoIZr5GBZT4Ul8dz1bDM5orSczZOORapMYoJoA_WGBbFzh7aeFgNU_JHoEeQXJoATzAicqg3CpyzSnhbKfc7movEpa9jXHZQC82_wuRbid7L';

const IMG_CORTE =
  'https://lh3.googleusercontent.com/aida/ALJJyrAQVlaoXnQFRyDcV4WXSXLTKQ-9ISGzGro5_DnmpWNS_Vt1PuaeRKS_WRXdbxWVXU7iwW9cjGNZSUW17C1aiQnxFejwXSrvETk9Wmv7M5hwWio6WRbBA_0Qr5qyWIoQROcmoKMsRY47aDEmW9rbz4thxEvOIP_Pn8LyVADHvG2cPQ9H_kwvAO_5_kL-f1DECdvT-spKjCEXv4hyrKWsPJ4XQUuMRC8sjJ8j1o2Gtr7L6KQH_prIDw4';

const IMG_MANICURE =
  'https://lh3.googleusercontent.com/aida/ALJJyrChTjDQr46BYSUYPD-QUCyWDgdinuTWh-Zei2O73kmz6XXhUfTnVApqAN6WPVUWat9o92LmdpI_Bj2VdCrAoPFo79hZ_YKjgUnKf23VRF_alHcPyupmgqofA8bZ5GFMKzu3YTCfkhOslfyPBX5NfShQpOcCcLNhJZ8s64CK95JIkhcbXlOAT05i7IMZ8IC_U5N4BJDry0zt7_GioYe_Jj_GTbE7AjSRbS70nW0z0ZRVNWQnZKGw2D8mLO2g';

const DADOS_EXEMPLO = {
  agenda: [
    { id: 1, cliente: 'Camila Ferreira', servico: 'Design de Sobrancelhas', profissional: 'Maria Clara', dataHora: '09 dez, 09:30', status: 'PENDENTE' },
    { id: 2, cliente: 'Juliana Mendes', servico: 'Corte Feminino', profissional: 'Beatriz Oliveira', dataHora: '09 dez, 11:00', status: 'CONFIRMADO' },
    { id: 3, cliente: 'Fernanda Costa', servico: 'Lash Design', profissional: 'Maria Clara', dataHora: '09 dez, 14:00', status: 'CONFIRMADO' },
    { id: 4, cliente: 'Larissa Almeida', servico: 'Manicure', profissional: 'Beatriz Oliveira', dataHora: '09 dez, 15:30', status: 'PENDENTE' },
    { id: 5, cliente: 'Patrícia Santos', servico: 'Design de Sobrancelhas', profissional: 'Maria Clara', dataHora: '09 dez, 17:00', status: 'CONFIRMADO' },
  ],
  servicos: [
    { id: 1, nome: 'Design de Sobrancelhas', categoria: 'Olhar', duracaoMin: 45, preco: 85, duracao: '45 min', valor: 'R$ 85', status: 'ATIVO', imagem: IMG_SOBRANCELHAS },
    { id: 2, nome: 'Lash Design', categoria: 'Olhar', duracaoMin: 90, preco: 180, duracao: '1h 30min', valor: 'R$ 180', status: 'ATIVO', imagem: IMG_LASH },
    { id: 3, nome: 'Manicure', categoria: 'Unhas', duracaoMin: 50, preco: 70, duracao: '50 min', valor: 'R$ 70', status: 'ATIVO', imagem: IMG_MANICURE },
    { id: 4, nome: 'Corte Feminino', categoria: 'Cabelo', duracaoMin: 75, preco: 190, duracao: '1h 15min', valor: 'R$ 190', status: 'ATIVO', imagem: IMG_CORTE },
  ],
  profissionais: [
    {
      id: 1,
      nome: 'Maria Clara',
      cargo: 'Especialista em Sobrancelhas e Cílios',
      cargoMobile: 'Sobrancelhas e Cílios',
      especialidades: ['Design de Sobrancelhas', 'Lash Design'],
      horario: 'Ter–Sáb • 09:00 às 19:00',
      atendimentosSemana: '21 atendimentos/semana',
      atendimentosNum: 21,
      status: 'DISPONIVEL',
      avatar: ADMIN_AVATAR_URL,
    },
    {
      id: 2,
      nome: 'Beatriz Oliveira',
      cargo: 'Hairstylist e Manicure',
      cargoMobile: 'Hairstylist e Manicure',
      especialidades: ['Corte Feminino', 'Manicure'],
      horario: 'Ter–Sáb • 09:00 às 19:00',
      atendimentosSemana: '17 atendimentos/semana',
      atendimentosNum: 17,
      status: 'DISPONIVEL',
      avatar: BEATRIZ_AVATAR_URL,
    },
  ],
  clientes: [
    { id: 1, nome: 'Camila Ferreira', email: 'camila.ferreira@email.com', telefone: '(11) 98412-3310', ultimaVisita: '02 dez, 2026', ultimaVisitaMobile: '02 dez', visitas: 9, status: 'RECORRENTE' },
    { id: 2, nome: 'Juliana Mendes', email: 'juliana.mendes@email.com', telefone: '(11) 97290-1844', ultimaVisita: '28 nov, 2026', ultimaVisitaMobile: '28 nov', visitas: 6, status: 'RECORRENTE' },
    { id: 3, nome: 'Fernanda Costa', email: 'fernanda.costa@email.com', telefone: '(11) 99105-7721', ultimaVisita: '05 dez, 2026', ultimaVisitaMobile: '05 dez', visitas: 1, status: 'NOVA' },
    { id: 4, nome: 'Larissa Almeida', email: 'larissa.almeida@email.com', telefone: '(11) 96531-9048', ultimaVisita: '19 nov, 2026', ultimaVisitaMobile: '19 nov', visitas: 4, status: 'RECORRENTE' },
    { id: 5, nome: 'Patrícia Santos', email: 'patricia.santos@email.com', telefone: '(11) 98847-2156', ultimaVisita: '24 nov, 2026', ultimaVisitaMobile: '24 nov', visitas: 12, status: 'RECORRENTE' },
  ],
};

function BadgeAgenda({ status }) {
  const statusUpper = String(status || 'PENDENTE').toUpperCase();
  if (statusUpper === 'CONFIRMADO') {
    return (
      <span className="inline-flex items-center px-gutter-sm py-0.5 md:py-1 rounded-full bg-success text-on-success font-body text-label-sm shrink-0">
        Confirmado
      </span>
    );
  }
  if (statusUpper === 'CANCELADO') {
    return (
      <span className="inline-flex items-center px-gutter-sm py-0.5 md:py-1 rounded-full bg-primary-container text-on-primary-container font-body text-label-sm shrink-0">
        Cancelado
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-gutter-sm py-0.5 md:py-1 rounded-full bg-accent-container text-on-accent-container font-body text-label-sm shrink-0">
      Pendente
    </span>
  );
}

function BadgeCliente({ status }) {
  if (String(status).toUpperCase() === 'NOVA') {
    return (
      <span className="inline-flex items-center px-gutter-sm py-0.5 md:py-1 rounded-full bg-accent-container text-on-accent-container font-body text-label-sm shrink-0">
        Nova
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-gutter-sm py-0.5 md:py-1 rounded-full bg-success text-on-success font-body text-label-sm shrink-0">
      Recorrente
    </span>
  );
}

function formatarDuracaoAdmin(minutos) {
  const num = Number(minutos);
  if (!num || Number.isNaN(num)) return '45 min';
  if (num < 60) return `${num} min`;
  const horas = Math.floor(num / 60);
  const resto = num % 60;
  return resto > 0 ? `${horas}h ${resto}min` : `${horas}h`;
}

function formatarMoedaAdmin(valor) {
  const numero = Number(valor);
  if (Number.isNaN(numero)) return 'R$ 0';
  return numero.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: numero % 1 === 0 ? 0 : 2,
  });
}

function normalizarItemAgenda(item) {
  const dataObj = item.inicio ? new Date(item.inicio) : null;
  const dataFormatada =
    dataObj && !Number.isNaN(dataObj.getTime())
      ? `${dataObj.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '')}, ${dataObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
      : item.dataHora || '';

  return {
    ...item,
    id: item.id,
    cliente:
      (typeof item.cliente === 'object' ? item.cliente?.nome : item.cliente) || 'Cliente',
    servico:
      (typeof item.servico === 'object' ? item.servico?.nome : item.servico) || 'Serviço',
    profissional:
      (typeof item.profissional === 'object' ? item.profissional?.nome : item.profissional) ||
      'Profissional',
    dataHora: dataFormatada,
    status: String(item.status || 'PENDENTE').toUpperCase(),
  };
}

function normalizarItemServico(item, index = 0) {
  const fallback = DADOS_EXEMPLO.servicos[index % DADOS_EXEMPLO.servicos.length];
  const duracaoMin = Number(item.duracaoMin ?? item.duracao_min ?? fallback.duracaoMin) || 45;
  const precoNum = Number(item.preco ?? fallback.preco) || 0;

  return {
    ...item,
    id: item.id,
    nome: item.nome,
    categoria: item.categoria || fallback.categoria,
    duracaoMin,
    preco: precoNum,
    duracao: item.duracao || formatarDuracaoAdmin(duracaoMin),
    valor: item.valor || formatarMoedaAdmin(precoNum),
    status: item.status || (item.ativo === false ? 'INATIVO' : 'ATIVO'),
    imagem: item.imagem || fallback.imagem,
  };
}

function normalizarItemProfissional(item, index = 0) {
  const fallback = DADOS_EXEMPLO.profissionais[index % DADOS_EXEMPLO.profissionais.length];
  const especialidadesLista = Array.isArray(item.especialidades)
    ? item.especialidades
    : Array.isArray(item.servicos)
    ? item.servicos.map((s) => s.nome).filter(Boolean)
    : fallback.especialidades;
  const atendimentosNum =
    typeof item.atendimentosNum === 'number'
      ? item.atendimentosNum
      : typeof item.atendimentosSemana === 'number'
      ? item.atendimentosSemana
      : fallback.atendimentosNum;

  return {
    ...item,
    id: item.id,
    nome: item.nome,
    cargo: item.cargo || item.especialidade || fallback.cargo,
    cargoMobile: item.cargoMobile || item.especialidade || fallback.cargoMobile,
    especialidades: especialidadesLista.length ? especialidadesLista : fallback.especialidades,
    horario: item.horario || fallback.horario,
    atendimentosNum,
    atendimentosSemana:
      typeof item.atendimentosSemana === 'string'
        ? item.atendimentosSemana
        : `${atendimentosNum} atendimentos/semana`,
    status: item.status || (item.ativo === false ? 'INDISPONIVEL' : 'DISPONIVEL'),
    avatar: item.avatar || item.foto || fallback.avatar,
  };
}

function normalizarItemCliente(item, index = 0) {
  const fallback = DADOS_EXEMPLO.clientes[index % DADOS_EXEMPLO.clientes.length];
  const visitas = typeof item.visitas === 'number' ? item.visitas : 1;

  return {
    ...item,
    id: item.id,
    nome: item.nome,
    email: item.email,
    telefone: item.telefone || '(11) 99999-9999',
    ultimaVisita: item.ultimaVisita || fallback.ultimaVisita,
    ultimaVisitaMobile: item.ultimaVisitaMobile || fallback.ultimaVisitaMobile,
    visitas,
    status: item.status || (visitas > 1 ? 'RECORRENTE' : 'NOVA'),
  };
}

export default function PainelAdmin({
  onNavigate,
  token: tokenProp,
  usuario: usuarioProp,
}) {
  const {
    token: tokenContexto,
    usuario: usuarioContexto,
    isAdmin,
    encerrarSessao,
  } = useAuth();

  const token = tokenProp || tokenContexto;
  const usuario = usuarioProp || usuarioContexto;
  const temAcessoAdmin = Boolean(isAdmin || String(usuario?.perfil || '').toUpperCase() === 'ADMIN');

  const [secaoAtiva, setSecaoAtiva] = useState('agenda');
  const [menuAberto, setMenuAberto] = useState(false);

  const [agenda, setAgenda] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [profissionais, setProfissionais] = useState([]);
  const [clientes, setClientes] = useState([]);

  const [loading, setLoading] = useState(false);
  const [acaoId, setAcaoId] = useState(null);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  const carregarDadosAdmin = useCallback(
    async (ativoRef = { current: true }) => {
      setLoading(true);
      setErro('');

      if (!token) {
        if (ativoRef.current) {
          setAgenda(DADOS_EXEMPLO.agenda);
          setServicos(DADOS_EXEMPLO.servicos);
          setProfissionais(DADOS_EXEMPLO.profissionais);
          setClientes(DADOS_EXEMPLO.clientes);
          setLoading(false);
        }
        return;
      }

      try {
        const [resAgenda, resServicos, resProf, resClientes] = await Promise.allSettled([
          agendamentosApi.listar(token),
          servicosApi.listar({ todos: 'true' }, token),
          profissionaisApi.listar({ todos: 'true' }, token),
          clientesApi.listar(token),
        ]);

        if (!ativoRef.current) return;

        const falhas = [];

        if (resAgenda.status === 'fulfilled') {
          const dadosAgenda = resAgenda.value;
          const listaAgenda = Array.isArray(dadosAgenda?.agenda)
            ? dadosAgenda.agenda
            : Array.isArray(dadosAgenda?.agendamentos)
            ? dadosAgenda.agendamentos
            : Array.isArray(dadosAgenda)
            ? dadosAgenda
            : [];
          setAgenda(listaAgenda.map(normalizarItemAgenda));
        } else {
          setAgenda([]);
          falhas.push(resAgenda.reason?.message || 'agenda');
        }

        if (resServicos.status === 'fulfilled') {
          const dadosServicos = resServicos.value;
          const listaServicos = Array.isArray(dadosServicos?.servicos)
            ? dadosServicos.servicos
            : Array.isArray(dadosServicos)
            ? dadosServicos
            : [];
          setServicos(listaServicos.map(normalizarItemServico));
        } else {
          setServicos([]);
          falhas.push(resServicos.reason?.message || 'serviços');
        }

        if (resProf.status === 'fulfilled') {
          const dadosProf = resProf.value;
          const listaProf = Array.isArray(dadosProf?.profissionais)
            ? dadosProf.profissionais
            : Array.isArray(dadosProf)
            ? dadosProf
            : [];
          setProfissionais(listaProf.map(normalizarItemProfissional));
        } else {
          setProfissionais([]);
          falhas.push(resProf.reason?.message || 'profissionais');
        }

        if (resClientes.status === 'fulfilled') {
          const dadosClientes = resClientes.value;
          const listaClientes = Array.isArray(dadosClientes?.clientes)
            ? dadosClientes.clientes
            : Array.isArray(dadosClientes)
            ? dadosClientes
            : [];
          setClientes(listaClientes.map(normalizarItemCliente));
        } else {
          setClientes([]);
          falhas.push(resClientes.reason?.message || 'clientes');
        }

        if (falhas.length > 0) {
          setErro(`Alguns dados não puderam ser carregados: ${falhas.join(' • ')}`);
        }
      } catch (err) {
        if (!ativoRef.current) return;
        setErro(err?.message || 'Não foi possível sincronizar os dados administrativos.');
      } finally {
        if (ativoRef.current) setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    const ativoRef = { current: true };
    carregarDadosAdmin(ativoRef);
    return () => {
      ativoRef.current = false;
    };
  }, [carregarDadosAdmin]);

  function irPara(destino, extraState = null) {
    setMenuAberto(false);
    if (typeof onNavigate === 'function') {
      onNavigate(destino, extraState);
    }
  }

  function selecionarSecao(secao) {
    setSecaoAtiva(secao);
    setMenuAberto(false);
    setErro('');
    setAviso('');
  }

  function handleSair() {
    setMenuAberto(false);
    if (typeof encerrarSessao === 'function') {
      encerrarSessao();
    }
    irPara('/');
  }

  function notificarPendente(mensagem) {
    setErro('');
    setAviso(mensagem);
  }

  async function atualizarStatusAgendamento(item, novoStatus) {
    setErro('');
    setAviso('');

    if (!token) {
      irPara('/auth');
      return;
    }

    setAcaoId(item.id);
    try {
      await agendamentosApi.atualizar(item.id, { status: novoStatus }, token);

      if (novoStatus === 'CANCELADO') {
        setAgenda((prev) => prev.filter((ag) => ag.id !== item.id));
        setAviso(`Agendamento de ${item.cliente} cancelado.`);
      } else {
        setAgenda((prev) =>
          prev.map((ag) => (ag.id === item.id ? { ...ag, status: novoStatus } : ag))
        );
        setAviso(`Agendamento de ${item.cliente} atualizado para ${novoStatus.toLowerCase()}.`);
      }
    } catch (err) {
      setErro(err?.message || 'Não foi possível atualizar o agendamento.');
    } finally {
      setAcaoId(null);
    }
  }

  async function removerServico(servico) {
    setErro('');
    setAviso('');

    if (!token) {
      irPara('/auth');
      return;
    }

    setAcaoId(servico.id);
    try {
      await servicosApi.remover(servico.id, token);

      setServicos((prev) => prev.filter((s) => s.id !== servico.id));
      setAviso(`Serviço "${servico.nome}" removido.`);
    } catch (err) {
      setErro(err?.message || 'Não foi possível remover o serviço.');
    } finally {
      setAcaoId(null);
    }
  }

  const metricasAgenda = useMemo(() => {
    const total = agenda.length;
    const confirmados = agenda.filter((a) => String(a.status).toUpperCase() === 'CONFIRMADO').length;
    const pendentes = agenda.filter((a) => {
      const st = String(a.status).toUpperCase();
      return st !== 'CONFIRMADO' && st !== 'CANCELADO';
    }).length;
    const percentualConfirmado = total > 0 ? Math.round((confirmados / total) * 100) : 0;

    return { total, confirmados, pendentes, percentualConfirmado };
  }, [agenda]);

  const metricasServicos = useMemo(() => {
    const ativos = servicos.filter((s) => String(s.status).toUpperCase() !== 'INATIVO');
    const base = ativos.length > 0 ? ativos : servicos;
    if (base.length === 0) {
      return { totalAtivos: 0, duracaoMediaTexto: '0 min', valorMedioTexto: 'R$ 0' };
    }

    const somaDuracao = base.reduce((acc, s) => acc + (Number(s.duracaoMin) || 45), 0);
    const somaPreco = base.reduce((acc, s) => acc + (Number(s.preco) || 0), 0);

    return {
      totalAtivos: ativos.length,
      duracaoMediaTexto: formatarDuracaoAdmin(Math.round(somaDuracao / base.length)),
      valorMedioTexto: formatarMoedaAdmin(Math.round(somaPreco / base.length)),
    };
  }, [servicos]);

  const metricasProfissionais = useMemo(() => {
    const ativas = profissionais.filter((p) => String(p.status).toUpperCase() !== 'INDISPONIVEL');
    const totalAtendimentos = profissionais.reduce(
      (acc, p) => acc + (Number(p.atendimentosNum) || 0),
      0
    );

    return {
      totalAtivas: ativas.length,
      totalAtendimentos,
    };
  }, [profissionais]);

  const metricasClientes = useMemo(() => {
    const total = clientes.length;
    const recorrentes = clientes.filter((c) => String(c.status).toUpperCase() === 'RECORRENTE').length;
    const novas = clientes.filter((c) => String(c.status).toUpperCase() === 'NOVA').length;
    const percentualRecorrentes = total > 0 ? Math.round((recorrentes / total) * 100) : 0;

    return { total, recorrentes, novas, percentualRecorrentes };
  }, [clientes]);

  const navItems = [
    { key: 'agenda', label: 'Agenda', icon: 'calendar_month' },
    { key: 'servicos', label: 'Serviços', icon: 'spa' },
    { key: 'profissionais', label: 'Profissionais', icon: 'badge' },
    { key: 'clientes', label: 'Clientes', icon: 'group' },
  ];

  const nomeOperador = usuario?.nome || 'Maria Clara';
  const papelOperador = temAcessoAdmin ? 'Administradora' : usuario ? 'Cliente' : 'Demonstração';

  function renderTopActionMobile() {
    if (secaoAtiva === 'agenda') {
      return (
        <button
          type="button"
          onClick={() => irPara('/agendar')}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-primary text-on-primary font-body text-label-md shadow-sm shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
          <span>Novo</span>
        </button>
      );
    }

    if (secaoAtiva === 'clientes' || secaoAtiva === 'profissionais') {
      return (
        <button
          type="button"
          onClick={() =>
            notificarPendente(
              secaoAtiva === 'clientes'
                ? 'Cadastro de nova cliente será disponibilizado em breve.'
                : 'Cadastro de nova profissional será disponibilizado em breve.'
            )
          }
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-primary text-on-primary font-body text-label-md shadow-sm shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">person_add</span>
          <span>Nova</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => notificarPendente('Cadastro de novo serviço será disponibilizado em breve.')}
        className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-primary text-on-primary font-body text-label-md shadow-sm shrink-0"
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
        <span>Novo</span>
      </button>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-surface text-on-surface font-body antialiased selection:bg-primary-container selection:text-on-primary-container">
      {/* Barra superior mobile admin */}
      <header className="sticky top-0 z-30 md:hidden bg-surface border-b border-outline-variant">
        <div className="px-gutter-md h-16 flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              onClick={() => setMenuAberto(true)}
              aria-label="Abrir menu administrativo"
              aria-expanded={menuAberto}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low text-on-surface border border-outline-variant shrink-0"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">menu</span>
            </button>
            <div className="flex items-center gap-gutter-xs min-w-0">
              <img
                src={LOGO_URL}
                alt="Logo Studio Maria Bonita"
                className="h-9 w-auto object-contain shrink-0"
              />
              <span className="font-headline text-title-md text-on-surface truncate">Painel Admin</span>
            </div>
          </div>

          {renderTopActionMobile()}
        </div>
      </header>

      {/* Drawer mobile */}
      {menuAberto && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label="Menu administrativo">
          <div onClick={() => setMenuAberto(false)} className="fixed inset-0 bg-on-surface/40" />
          <nav className="relative z-10 w-80 max-w-full min-h-screen bg-surface border-r border-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-xl shadow-xl">
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between pb-gutter-md border-b border-outline-variant">
                <span className="font-headline text-title-lg text-on-surface">Painel Admin</span>
                <button
                  type="button"
                  onClick={() => setMenuAberto(false)}
                  aria-label="Fechar menu"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-low text-on-surface border border-outline-variant"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">close</span>
                </button>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                {navItems.map((item) => {
                  const ativo = secaoAtiva === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => selecionarSecao(item.key)}
                      className={`w-full flex items-center gap-gutter-sm px-gutter-md py-3 rounded-md font-body text-label-lg ${
                        ativo
                          ? 'bg-primary-container text-on-primary-container'
                          : 'text-on-surface-muted hover:bg-surface-container-low'
                      }`}
                    >
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm pb-gutter-xs">
                <img
                  src={ADMIN_AVATAR_URL}
                  alt={nomeOperador}
                  className="w-9 h-9 rounded-full object-cover border border-outline-variant"
                />
                <div className="flex flex-col">
                  <span className="font-body text-label-md text-on-surface">{nomeOperador}</span>
                  <span className="font-body text-label-sm text-on-surface-muted">{papelOperador}</span>
                </div>
              </div>
              <a
                href="#site"
                onClick={(e) => {
                  e.preventDefault();
                  irPara('/');
                }}
                className="inline-flex items-center gap-gutter-xs font-body text-label-md text-on-surface-muted"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">open_in_new</span>
                <span>Ver site do salão</span>
              </a>
              {usuario ? (
                <button
                  type="button"
                  onClick={handleSair}
                  className="inline-flex items-center gap-gutter-xs font-body text-label-md text-on-primary-container text-left"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">logout</span>
                  <span>Sair da conta</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => irPara('/auth')}
                  className="inline-flex items-center gap-gutter-xs font-body text-label-md text-on-surface text-left"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">login</span>
                  <span>Entrar</span>
                </button>
              )}
            </div>
          </nav>
        </div>
      )}

      {/* Menu lateral administrativo desktop */}
      <aside className="hidden md:flex w-64 shrink-0 bg-surface-container-high border-r border-outline-variant min-h-screen p-gutter-lg flex-col justify-between gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xl">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              irPara('/');
            }}
            className="flex items-center gap-gutter-sm pb-gutter-md border-b border-outline-variant"
          >
            <img
              src={LOGO_URL}
              alt="Logo Studio Maria Bonita"
              className="h-10 w-auto object-contain shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-on-surface leading-tight">
                Studio Maria Bonita
              </span>
              <span className="font-body text-label-sm text-on-surface-muted">Painel Admin</span>
            </div>
          </a>

          <nav aria-label="Menu administrativo" className="flex flex-col gap-gutter-xs">
            {navItems.map((item) => {
              const ativo = secaoAtiva === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-current={ativo ? 'page' : undefined}
                  onClick={() => selecionarSecao(item.key)}
                  className={`w-full flex items-center gap-gutter-sm px-gutter-md py-3 rounded-md font-body text-label-lg transition-colors duration-state-change ease-state-change ${
                    ativo
                      ? 'bg-primary-container text-on-primary-container'
                      : 'text-on-surface-muted hover:bg-surface-container-low hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <img
              src={ADMIN_AVATAR_URL}
              alt={nomeOperador}
              className="w-10 h-10 rounded-full object-cover border border-outline-variant shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-body text-label-md text-on-surface truncate">{nomeOperador}</span>
              <span className="font-body text-label-sm text-on-surface-muted truncate">
                {papelOperador}
              </span>
            </div>
          </div>

          <a
            href="#site"
            onClick={(e) => {
              e.preventDefault();
              irPara('/');
            }}
            className="inline-flex items-center gap-gutter-xs font-body text-label-md text-on-surface-muted hover:text-on-surface transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">open_in_new</span>
            <span>Ver site do salão</span>
          </a>

          {usuario ? (
            <button
              type="button"
              onClick={handleSair}
              className="inline-flex items-center gap-gutter-xs font-body text-label-md text-on-primary-container hover:underline text-left"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">logout</span>
              <span>Sair da conta</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => irPara('/auth')}
              className="inline-flex items-center gap-gutter-xs font-body text-label-md text-on-surface hover:underline text-left"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">login</span>
              <span>Entrar</span>
            </button>
          )}
        </div>
      </aside>

      {/* Conteúdo principal */}
      <main className="flex-1 px-gutter-md py-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg md:gap-gutter-xl min-w-0">
        {token && !temAcessoAdmin && (
          <div
            role="alert"
            className="p-gutter-md rounded-md bg-primary-container border border-primary flex items-start gap-gutter-sm text-on-primary-container"
          >
            <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">lock</span>
            <p className="font-body text-body-sm text-pretty">
              Sua conta não possui perfil de administrador. Algumas operações administrativas podem ser restritas pelo servidor.
            </p>
          </div>
        )}

        {!token && (
          <div
            role="status"
            className="p-gutter-md rounded-md bg-surface-container-high border border-outline-variant flex items-center justify-between gap-gutter-sm text-on-surface"
          >
            <p className="font-body text-body-sm text-pretty">
              Modo de visualização sem autenticação. Faça login para gerenciar dados reais.
            </p>
            <button
              type="button"
              onClick={() => irPara('/auth')}
              className="px-gutter-md py-1.5 rounded-full bg-primary text-on-primary font-body text-label-sm shrink-0"
            >
              Entrar
            </button>
          </div>
        )}

        {erro && (
          <div
            role="alert"
            className="p-gutter-md rounded-md bg-primary-container border border-primary flex items-start gap-gutter-sm text-on-primary-container"
          >
            <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">error_outline</span>
            <p className="font-body text-body-sm text-pretty">{erro}</p>
          </div>
        )}

        {aviso && (
          <div
            role="status"
            className="p-gutter-md rounded-md bg-success-container border border-success flex items-start gap-gutter-sm text-on-success-container"
          >
            <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">info</span>
            <p className="font-body text-body-sm text-pretty">{aviso}</p>
          </div>
        )}

        {loading && (
          <p className="font-body text-body-sm text-on-surface-muted">
            Sincronizando dados administrativos...
          </p>
        )}

        {/* SEÇÃO 1: AGENDA */}
        {secaoAtiva === 'agenda' && (
          <>
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs md:gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Agenda
                </h1>
                <p className="font-body text-body-md text-on-surface-muted">
                  Acompanhamento de atendimentos e confirmações
                </p>
              </div>

              <button
                type="button"
                onClick={() => irPara('/agendar')}
                className="hidden sm:inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change self-start sm:self-auto shrink-0"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">add</span>
                <span>Novo agendamento</span>
              </button>
            </header>

            <section aria-label="Resumo da agenda" className="grid grid-cols-3 gap-gutter-sm md:grid-cols-3 md:gap-gutter-lg items-stretch">
              <article className="h-full bg-surface-container-high border border-outline-variant rounded-md md:rounded-lg p-gutter-sm md:p-gutter-lg md:shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col justify-between gap-gutter-xs md:gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-label-sm md:text-label-lg text-on-surface-muted">
                    <span className="md:hidden">Total</span>
                    <span className="hidden md:inline">Agendamentos listados</span>
                  </span>
                  <span className="hidden md:flex w-10 h-10 rounded-md bg-primary-container text-on-primary-container items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">today</span>
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-headline text-headline-md md:text-headline-lg text-on-surface tabular-nums">
                    {metricasAgenda.total}
                  </span>
                  <span className="hidden md:inline font-body text-body-sm text-on-surface-muted">
                    Registros ativos na agenda
                  </span>
                </div>
              </article>

              <article className="h-full bg-surface-container-high border border-outline-variant rounded-md md:rounded-lg p-gutter-sm md:p-gutter-lg md:shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col justify-between gap-gutter-xs md:gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-label-sm md:text-label-lg text-on-surface-muted">
                    Confirmados
                  </span>
                  <span className="hidden md:flex w-10 h-10 rounded-md bg-success-container text-on-success-container items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">check_circle</span>
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-headline text-headline-md md:text-headline-lg text-on-surface tabular-nums">
                    {metricasAgenda.confirmados}
                  </span>
                  <span className="hidden md:inline font-body text-body-sm text-on-surface-muted">
                    {metricasAgenda.percentualConfirmado}% da agenda confirmada
                  </span>
                </div>
              </article>

              <article className="h-full bg-surface-container-high border border-outline-variant rounded-md md:rounded-lg p-gutter-sm md:p-gutter-lg md:shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col justify-between gap-gutter-xs md:gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-label-sm md:text-label-lg text-on-surface-muted">
                    Pendentes
                  </span>
                  <span className="hidden md:flex w-10 h-10 rounded-md bg-accent-container text-on-accent-container items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">schedule</span>
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-headline text-headline-md md:text-headline-lg text-on-surface tabular-nums">
                    {metricasAgenda.pendentes}
                  </span>
                  <span className="hidden md:inline font-body text-body-sm text-on-surface-muted">
                    Aguardando confirmação
                  </span>
                </div>
              </article>
            </section>

            {agenda.length === 0 && !loading ? (
              <div className="bg-surface-container-high border border-outline-variant rounded-lg p-gutter-lg text-center font-body text-body-md text-on-surface-muted">
                Nenhum agendamento encontrado.
              </div>
            ) : (
              <>
                {/* Lista mobile de agendamentos */}
                <section aria-label="Agendamentos" className="flex flex-col gap-gutter-md md:hidden">
                  <h2 className="font-headline text-title-lg text-on-surface">Agendamentos</h2>

                  {agenda.map((item) => (
                    <article
                      key={item.id}
                      className="bg-surface-container-high border border-outline-variant rounded-lg p-gutter-md shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col gap-gutter-sm"
                    >
                      <div className="flex items-start justify-between gap-gutter-sm">
                        <div className="flex flex-col">
                          <span className="font-body text-label-lg text-on-surface">{item.cliente}</span>
                          <span className="font-body text-body-sm text-on-surface-muted">
                            {item.servico} • {item.profissional}
                          </span>
                        </div>
                        <BadgeAgenda status={item.status} />
                      </div>
                      <div className="flex items-center justify-between pt-gutter-xs border-t border-outline-variant">
                        <span className="font-body text-label-md text-on-surface tabular-nums">
                          {item.dataHora}
                        </span>
                        <div className="flex items-center gap-gutter-xs">
                          <button
                            type="button"
                            disabled={acaoId === item.id || item.status === 'CONFIRMADO'}
                            onClick={() => atualizarStatusAgendamento(item, 'CONFIRMADO')}
                            aria-label="Confirmar"
                            className="w-8 h-8 rounded-full bg-success-container text-on-success-container inline-flex items-center justify-center disabled:opacity-50"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">check</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => irPara('/agendar', { remarcar: item })}
                            aria-label="Remarcar"
                            className="w-8 h-8 rounded-full bg-surface-container-low text-on-surface border border-outline-variant inline-flex items-center justify-center"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">edit</span>
                          </button>
                          <button
                            type="button"
                            disabled={acaoId === item.id}
                            onClick={() => atualizarStatusAgendamento(item, 'CANCELADO')}
                            aria-label="Cancelar"
                            className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container inline-flex items-center justify-center disabled:opacity-50"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </section>

                {/* Tabela desktop de agendamentos */}
                <section
                  aria-label="Lista de agendamentos"
                  className="hidden md:block bg-surface-container-high border border-outline-variant rounded-lg shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] overflow-hidden"
                >
                  <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-md">
                    <h2 className="font-headline text-title-lg text-on-surface">Agendamentos</h2>
                    <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
                      {agenda.length} registros exibidos
                    </span>
                  </header>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-surface-container-low border-b border-outline-variant">
                          <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted">Cliente</th>
                          <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted">Serviço</th>
                          <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted">Profissional</th>
                          <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted">Data / Hora</th>
                          <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted">Status</th>
                          <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {agenda.map((item) => (
                          <tr key={item.id} className="hover:bg-surface-container-low/50 transition-colors duration-state-change ease-state-change">
                            <td className="px-gutter-lg py-gutter-md font-body text-label-lg text-on-surface">{item.cliente}</td>
                            <td className="px-gutter-lg py-gutter-md font-body text-body-md text-on-surface-muted">{item.servico}</td>
                            <td className="px-gutter-lg py-gutter-md font-body text-body-md text-on-surface-muted">{item.profissional}</td>
                            <td className="px-gutter-lg py-gutter-md font-body text-body-md text-on-surface tabular-nums whitespace-nowrap">{item.dataHora}</td>
                            <td className="px-gutter-lg py-gutter-md">
                              <BadgeAgenda status={item.status} />
                            </td>
                            <td className="px-gutter-lg py-gutter-md">
                              <div className="flex items-center justify-end gap-gutter-xs">
                                <button
                                  type="button"
                                  disabled={acaoId === item.id || item.status === 'CONFIRMADO'}
                                  onClick={() => atualizarStatusAgendamento(item, 'CONFIRMADO')}
                                  aria-label="Confirmar agendamento"
                                  title="Confirmar"
                                  className="w-8 h-8 rounded-full bg-success-container text-on-success-container hover:bg-success hover:text-on-success inline-flex items-center justify-center transition-colors duration-state-change ease-state-change disabled:opacity-50"
                                >
                                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">check</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => irPara('/agendar', { remarcar: item })}
                                  aria-label="Remarcar agendamento"
                                  title="Remarcar"
                                  className="w-8 h-8 rounded-full bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container inline-flex items-center justify-center transition-colors duration-state-change ease-state-change"
                                >
                                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">edit</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={acaoId === item.id}
                                  onClick={() => atualizarStatusAgendamento(item, 'CANCELADO')}
                                  aria-label="Cancelar agendamento"
                                  title="Cancelar"
                                  className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary inline-flex items-center justify-center transition-colors duration-state-change ease-state-change disabled:opacity-50"
                                >
                                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}
          </>
        )}

        {/* SEÇÃO 2: SERVIÇOS */}
        {secaoAtiva === 'servicos' && (
          <>
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs md:gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Serviços
                </h1>
                <p className="font-body text-body-md text-on-surface-muted">
                  <span className="md:hidden">Catálogo de procedimentos, durações e valores.</span>
                  <span className="hidden md:inline">
                    Gerencie o catálogo de procedimentos, durações e valores do Studio Maria Bonita.
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => notificarPendente('Cadastro de novo serviço será disponibilizado em breve.')}
                className="hidden sm:inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change self-start sm:self-auto shrink-0"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">add</span>
                <span>Novo serviço</span>
              </button>
            </header>

            <section aria-label="Resumo de serviços" className="hidden md:grid grid-cols-3 gap-gutter-lg items-stretch">
              <article className="h-full bg-surface-container-high border border-outline-variant rounded-lg p-gutter-lg shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col justify-between gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-label-lg text-on-surface-muted">Serviços ativos</span>
                  <span className="w-10 h-10 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">spa</span>
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {metricasServicos.totalAtivos}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-muted">Disponíveis para agendamento online</span>
                </div>
              </article>

              <article className="h-full bg-surface-container-high border border-outline-variant rounded-lg p-gutter-lg shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col justify-between gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-label-lg text-on-surface-muted">Duração média</span>
                  <span className="w-10 h-10 rounded-md bg-accent-container text-on-accent-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">schedule</span>
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {metricasServicos.duracaoMediaTexto}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-muted">Tempo médio por atendimento</span>
                </div>
              </article>

              <article className="h-full bg-surface-container-high border border-outline-variant rounded-lg p-gutter-lg shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col justify-between gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-label-lg text-on-surface-muted">Valor médio</span>
                  <span className="w-10 h-10 rounded-md bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">payments</span>
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {metricasServicos.valorMedioTexto}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-muted">Média entre os serviços cadastrados</span>
                </div>
              </article>
            </section>

            {/* Lista mobile de serviços */}
            <section aria-label="Catálogo de serviços" className="flex flex-col gap-gutter-md md:hidden">
              {servicos.map((srv) => (
                <article
                  key={srv.id}
                  className="bg-surface-container-high border border-outline-variant rounded-lg p-gutter-md shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex items-center justify-between gap-gutter-md"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <img
                      src={srv.imagem}
                      alt={srv.nome}
                      className="w-12 h-12 rounded-md object-cover border border-outline-variant shrink-0"
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="font-body text-label-lg text-on-surface truncate">{srv.nome}</span>
                      <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
                        {srv.duracao} • {srv.valor}
                      </span>
                    </div>
                  </div>
                  <span className="px-gutter-sm py-0.5 rounded-full bg-success text-on-success font-body text-label-sm shrink-0">
                    {srv.status === 'INATIVO' ? 'Inativo' : 'Ativo'}
                  </span>
                </article>
              ))}
            </section>

            {/* Tabela desktop de serviços */}
            <section
              aria-label="Catálogo de serviços"
              className="hidden md:block bg-surface-container-high border border-outline-variant rounded-lg shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] overflow-hidden"
            >
              <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-md">
                <h2 className="font-headline text-title-lg text-on-surface">Catálogo cadastrado</h2>
                <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
                  {servicos.length} serviços
                </span>
              </header>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low border-b border-outline-variant">
                      <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted">Serviço</th>
                      <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted">Categoria</th>
                      <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted">Duração</th>
                      <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted">Valor</th>
                      <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted">Status</th>
                      <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {servicos.map((srv) => (
                      <tr key={srv.id} className="hover:bg-surface-container-low/50 transition-colors duration-state-change ease-state-change">
                        <td className="px-gutter-lg py-gutter-md">
                          <div className="flex items-center gap-gutter-md">
                            <img
                              src={srv.imagem}
                              alt={srv.nome}
                              className="w-11 h-11 rounded-md object-cover border border-outline-variant shrink-0"
                            />
                            <span className="font-body text-label-lg text-on-surface">{srv.nome}</span>
                          </div>
                        </td>
                        <td className="px-gutter-lg py-gutter-md font-body text-body-md text-on-surface-muted">{srv.categoria}</td>
                        <td className="px-gutter-lg py-gutter-md font-body text-body-md text-on-surface-muted tabular-nums whitespace-nowrap">{srv.duracao}</td>
                        <td className="px-gutter-lg py-gutter-md font-body text-label-lg text-on-surface tabular-nums whitespace-nowrap">{srv.valor}</td>
                        <td className="px-gutter-lg py-gutter-md">
                          <span className="inline-flex items-center px-gutter-sm py-1 rounded-full bg-success text-on-success font-body text-label-sm">
                            {srv.status === 'INATIVO' ? 'Inativo' : 'Ativo'}
                          </span>
                        </td>
                        <td className="px-gutter-lg py-gutter-md">
                          <div className="flex items-center justify-end gap-gutter-xs">
                            <button
                              type="button"
                              onClick={() => notificarPendente(`Edição de "${srv.nome}" será disponibilizada em breve.`)}
                              aria-label="Editar serviço"
                              title="Editar"
                              className="w-8 h-8 rounded-full bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container inline-flex items-center justify-center transition-colors duration-state-change ease-state-change"
                            >
                              <span className="material-symbols-outlined text-title-md" aria-hidden="true">edit</span>
                            </button>
                            <button
                              type="button"
                              disabled={acaoId === srv.id}
                              onClick={() => removerServico(srv)}
                              aria-label="Remover serviço"
                              title="Remover"
                              className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary inline-flex items-center justify-center transition-colors duration-state-change ease-state-change disabled:opacity-50"
                            >
                              <span className="material-symbols-outlined text-title-md" aria-hidden="true">delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {/* SEÇÃO 3: PROFISSIONAIS */}
        {secaoAtiva === 'profissionais' && (
          <>
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs md:gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Profissionais
                </h1>
                <p className="font-body text-body-md text-on-surface-muted">
                  <span className="md:hidden">Equipe, especialidades e horários.</span>
                  <span className="hidden md:inline">
                    Gerencie a equipe, especialidades e horários de atendimento.
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => notificarPendente('Cadastro de nova profissional será disponibilizado em breve.')}
                className="hidden sm:inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change self-start sm:self-auto shrink-0"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">person_add</span>
                <span>Nova profissional</span>
              </button>
            </header>

            <section aria-label="Resumo da equipe" className="hidden md:grid grid-cols-2 gap-gutter-lg items-stretch">
              <article className="h-full bg-surface-container-high border border-outline-variant rounded-lg p-gutter-lg shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col justify-between gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-label-lg text-on-surface-muted">Profissionais ativas</span>
                  <span className="w-10 h-10 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">badge</span>
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {metricasProfissionais.totalAtivas}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-muted">Com agenda aberta nesta semana</span>
                </div>
              </article>

              <article className="h-full bg-surface-container-high border border-outline-variant rounded-lg p-gutter-lg shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col justify-between gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-label-lg text-on-surface-muted">Atendimentos na semana</span>
                  <span className="w-10 h-10 rounded-md bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">event_available</span>
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {metricasProfissionais.totalAtendimentos}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-muted">Soma registrada da equipe</span>
                </div>
              </article>
            </section>

            <section aria-label="Equipe cadastrada" className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md md:gap-gutter-lg items-stretch">
              {profissionais.map((prof) => (
                <article
                  key={prof.id}
                  className="h-full bg-surface-container-high border border-outline-variant rounded-lg p-gutter-md md:p-gutter-xl shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col justify-between gap-gutter-md md:gap-gutter-lg"
                >
                  <div className="flex flex-col gap-gutter-md">
                    <div className="flex items-start justify-between gap-gutter-sm md:gap-gutter-md">
                      <div className="flex items-center gap-gutter-md">
                        <img
                          src={prof.avatar}
                          alt={prof.nome}
                          className="w-14 h-14 md:w-16 md:h-16 rounded-full object-cover border border-outline-variant shrink-0"
                        />
                        <div className="flex flex-col md:gap-gutter-xs">
                          <h2 className="font-headline text-title-md md:text-title-lg text-on-surface">
                            {prof.nome}
                          </h2>
                          <p className="font-body text-body-sm text-on-surface-muted">
                            <span className="md:hidden">{prof.cargoMobile}</span>
                            <span className="hidden md:inline">{prof.cargo}</span>
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center px-gutter-sm py-0.5 md:py-1 rounded-full bg-success text-on-success font-body text-label-sm shrink-0">
                        {prof.status === 'INDISPONIVEL' ? 'Indisponível' : 'Disponível'}
                      </span>
                    </div>

                    <div className="hidden md:flex flex-wrap gap-gutter-xs">
                      {prof.especialidades.map((esp) => (
                        <span
                          key={esp}
                          className="px-gutter-sm py-1 rounded-full bg-surface-container-low border border-outline-variant font-body text-label-sm text-on-surface-muted"
                        >
                          {esp}
                        </span>
                      ))}
                    </div>

                    <div className="hidden md:flex pt-gutter-sm border-t border-outline-variant flex-wrap items-center justify-between gap-gutter-sm font-body text-body-sm text-on-surface-muted">
                      <span className="inline-flex items-center gap-gutter-xs tabular-nums">
                        <span className="material-symbols-outlined text-title-md text-accent" aria-hidden="true">schedule</span>
                        <span>{prof.horario}</span>
                      </span>
                      <span className="inline-flex items-center gap-gutter-xs tabular-nums text-on-surface">
                        <span className="material-symbols-outlined text-title-md text-accent" aria-hidden="true">calendar_today</span>
                        <span>{prof.atendimentosSemana}</span>
                      </span>
                    </div>
                  </div>

                  {/* Ações mobile */}
                  <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-outline-variant md:hidden">
                    <button
                      type="button"
                      onClick={() => selecionarSecao('agenda')}
                      className="inline-flex items-center justify-center py-2 rounded-full bg-surface-container-high text-on-surface border border-outline font-body text-label-md"
                    >
                      <span>Ver agenda</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => notificarPendente(`Edição de perfil de ${prof.nome} será disponibilizada em breve.`)}
                      className="inline-flex items-center justify-center py-2 rounded-full bg-primary text-on-primary font-body text-label-md"
                    >
                      <span>Editar</span>
                    </button>
                  </div>

                  {/* Ações desktop */}
                  <footer className="hidden md:flex items-center gap-gutter-sm">
                    <button
                      type="button"
                      onClick={() => selecionarSecao('agenda')}
                      className="flex-1 inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded-full bg-surface-container-high text-on-surface border border-outline font-body text-label-md hover:bg-surface-container-low transition-colors duration-state-change ease-state-change"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">calendar_month</span>
                      <span>Ver agenda</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => notificarPendente(`Edição de perfil de ${prof.nome} será disponibilizada em breve.`)}
                      className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full bg-primary text-on-primary font-body text-label-md hover:bg-primary-hover transition-colors duration-state-change ease-state-change"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">edit</span>
                      <span>Editar</span>
                    </button>
                  </footer>
                </article>
              ))}
            </section>
          </>
        )}

        {/* SEÇÃO 4: CLIENTES */}
        {secaoAtiva === 'clientes' && (
          <>
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs md:gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Clientes
                </h1>
                <p className="font-body text-body-md text-on-surface-muted">
                  <span className="md:hidden">Cadastros, contatos e frequência de visitas.</span>
                  <span className="hidden md:inline">
                    Consulte os cadastros, contatos e frequência de visitas das clientes.
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => notificarPendente('Cadastro de nova cliente será disponibilizado em breve.')}
                className="hidden sm:inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change self-start sm:self-auto shrink-0"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">person_add</span>
                <span>Nova cliente</span>
              </button>
            </header>

            <section aria-label="Resumo de clientes" className="hidden md:grid grid-cols-3 gap-gutter-lg items-stretch">
              <article className="h-full bg-surface-container-high border border-outline-variant rounded-lg p-gutter-lg shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col justify-between gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-label-lg text-on-surface-muted">Total de clientes</span>
                  <span className="w-10 h-10 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">group</span>
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {metricasClientes.total}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-muted">Cadastros listados</span>
                </div>
              </article>

              <article className="h-full bg-surface-container-high border border-outline-variant rounded-lg p-gutter-lg shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col justify-between gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-label-lg text-on-surface-muted">Novas clientes</span>
                  <span className="w-10 h-10 rounded-md bg-accent-container text-on-accent-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">person_add</span>
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {metricasClientes.novas}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-muted">Primeira visita registrada</span>
                </div>
              </article>

              <article className="h-full bg-surface-container-high border border-outline-variant rounded-lg p-gutter-lg shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col justify-between gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-body text-label-lg text-on-surface-muted">Clientes recorrentes</span>
                  <span className="w-10 h-10 rounded-md bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">favorite</span>
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {metricasClientes.percentualRecorrentes}%
                  </span>
                  <span className="font-body text-body-sm text-on-surface-muted">
                    {metricasClientes.recorrentes} de {metricasClientes.total} clientes recorrentes
                  </span>
                </div>
              </article>
            </section>

            {/* Lista mobile de clientes */}
            <section aria-label="Clientes cadastradas" className="flex flex-col gap-gutter-md md:hidden">
              {clientes.map((cli) => (
                <article
                  key={cli.id}
                  className="bg-surface-container-high border border-outline-variant rounded-lg p-gutter-md shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex flex-col">
                      <span className="font-body text-label-lg text-on-surface">{cli.nome}</span>
                      <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
                        {cli.telefone}
                      </span>
                    </div>
                    <BadgeCliente status={cli.status} />
                  </div>
                  <div className="flex items-center justify-between pt-gutter-xs border-t border-outline-variant font-body text-body-sm text-on-surface-muted tabular-nums">
                    <span>Última visita: {cli.ultimaVisitaMobile}</span>
                    <span className="font-body text-label-sm text-on-surface">{cli.visitas} visitas</span>
                  </div>
                </article>
              ))}
            </section>

            {/* Tabela desktop de clientes */}
            <section
              aria-label="Lista de clientes"
              className="hidden md:block bg-surface-container-high border border-outline-variant rounded-lg shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] overflow-hidden"
            >
              <header className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-md">
                <h2 className="font-headline text-title-lg text-on-surface">Clientes cadastradas</h2>
                <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
                  {clientes.length} registros exibidos
                </span>
              </header>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low border-b border-outline-variant">
                      <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted">Cliente</th>
                      <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted">Telefone</th>
                      <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted">Última visita</th>
                      <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted">Visitas</th>
                      <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted">Status</th>
                      <th scope="col" className="px-gutter-lg py-3 font-body text-label-md text-on-surface-muted text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {clientes.map((cli) => (
                      <tr key={cli.id} className="hover:bg-surface-container-low/50 transition-colors duration-state-change ease-state-change">
                        <td className="px-gutter-lg py-gutter-md">
                          <div className="flex flex-col">
                            <span className="font-body text-label-lg text-on-surface">{cli.nome}</span>
                            <span className="font-body text-body-sm text-on-surface-muted">{cli.email}</span>
                          </div>
                        </td>
                        <td className="px-gutter-lg py-gutter-md font-body text-body-md text-on-surface-muted tabular-nums whitespace-nowrap">{cli.telefone}</td>
                        <td className="px-gutter-lg py-gutter-md font-body text-body-md text-on-surface-muted tabular-nums whitespace-nowrap">{cli.ultimaVisita}</td>
                        <td className="px-gutter-lg py-gutter-md font-body text-label-lg text-on-surface tabular-nums">{cli.visitas}</td>
                        <td className="px-gutter-lg py-gutter-md">
                          <BadgeCliente status={cli.status} />
                        </td>
                        <td className="px-gutter-lg py-gutter-md">
                          <div className="flex items-center justify-end gap-gutter-xs">
                            <button
                              type="button"
                              onClick={() => notificarPendente(`Histórico detalhado de ${cli.nome} será disponibilizado em breve.`)}
                              aria-label="Ver histórico da cliente"
                              title="Histórico"
                              className="w-8 h-8 rounded-full bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container inline-flex items-center justify-center transition-colors duration-state-change ease-state-change"
                            >
                              <span className="material-symbols-outlined text-title-md" aria-hidden="true">history</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => notificarPendente(`Edição de cadastro de ${cli.nome} será disponibilizada em breve.`)}
                              aria-label="Editar cliente"
                              title="Editar"
                              className="w-8 h-8 rounded-full bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container inline-flex items-center justify-center transition-colors duration-state-change ease-state-change"
                            >
                              <span className="material-symbols-outlined text-title-md" aria-hidden="true">edit</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}