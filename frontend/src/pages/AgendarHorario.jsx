import { useEffect, useMemo, useState } from 'react';
import { agendamentosApi, profissionaisApi, servicosApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDD0nPfE8lmilhQ_eBTg7XowM-HL2PV9CgQ5op1e5Moe_3T8MnM1-bCF7FILDBUtSJg3MbHYDaJIYV-G9ku6loYUvZbuDkm-6SvxcpmuIEgxTsX5geKHuqoHf8I9MeaZsDqNC4o-C6dRxObgcK6jwWvIjR4Etu7hljqAwAOCnHlXr2bvx5SlIK5qoSnT20YHp7-xgxCva5GeeFiZYu6yWR8qxSftepejcP8HVLXsaizno4-q-qzHo4G3P4';

const LOGO_MOBILE_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrB-k7y79U-7Ne1P4pSILLKZYhjcrlTTlXCjo8kArnbmzSvdX9zQm-Okz5x2khq2B8N5j4NDEdAo1HaWqh1cPMCtMU_1o_LLjuUOtaFE6vZeHuu8M-PCbVJ9hpRK3DDfXpwz5X1Rzbo3ja-XJifnywPnNcz14TFiuUflGbbSim_v7WixX13-2vN6bJRBKjKSDeekqIzSjZ_cimpuT93EMCuiVAH_D2yxj5wALupB9ifETQO5138l8TNU5ko';

const SERVICO_PADRAO = {
  id: 1,
  nome: 'Design de Sobrancelhas',
  duracaoMin: 45,
  preco: 85,
  imagem:
    'https://lh3.googleusercontent.com/aida/ALJJyrCH5bz19xOVnDRizhhvwJD-I8cLnTPrzoTxf13RsIoRObXJeVzhm04gqvj3603f2QR-yqA3ksO584dwR8atwceny1xZxUbKpGFEAWbK1Coc2XcKzmUm7RlZ-wqvWhhTay_dXgaHam-FgfvrsddDoTvi56dp30jRLyYo5jDU0jZlAAaN45vw7FaDZHLN-YotLmJuvuOgA9wmcAYagq5ZR-Xau-HAWcvs_gq25UYi-4Arra9caxlDBSVLmv9iBJopeA',
};

const PROFISSIONAL_PADRAO = {
  id: 1,
  nome: 'Maria Clara',
  avatar:
    'https://lh3.googleusercontent.com/aida/ALJJyrBMSyCytzGGtr0xgjZAj00OzAy5FYFkE_2GeNYfNkRBZoesdJ2TFsWyVoZVVALGvoB8ASis-RZMvwKDxa5OSdymHv2oUVr34cwX-XiDwTXEq3IHiavYv3Mim4u7QLyof687jv-YQLq_XBJtE6WW1NcwtlZysd-GuyHHTv4P0j4cOOpckvZJI9yZSEqV8jm3bxcUsEvChm1a1VVKfLwScwvsDFpWz_mCldM0EYWkQKimRyb2TMk',
};

const DIAS_DEZEMBRO_2026 = [
  { day: 1, label: 'Terça, 1 de dezembro', disabled: true },
  { day: 2, label: 'Quarta, 2 de dezembro', disabled: true },
  { day: 3, label: 'Quinta, 3 de dezembro', disabled: true },
  { day: 4, label: 'Sexta, 4 de dezembro', disabled: true },
  { day: 5, label: 'Sábado, 5 de dezembro', disabled: true },
  { day: 6, label: 'Domingo, 6 de dezembro', disabled: true },
  { day: 7, label: 'Segunda, 7 de dezembro', disabled: true },
  { day: 8, label: 'Terça, 8 de dezembro', disabled: true },
  { day: 9, label: 'Quarta, 9 de dezembro', disabled: false },
  { day: 10, label: 'Quinta, 10 de dezembro', disabled: false, today: true },
  { day: 11, label: 'Sexta, 11 de dezembro', disabled: false },
  { day: 12, label: 'Sábado, 12 de dezembro', disabled: false },
  { day: 13, label: 'Domingo, 13 de dezembro', disabled: true },
  { day: 14, label: 'Segunda, 14 de dezembro', disabled: true },
  { day: 15, label: 'Terça, 15 de dezembro', disabled: false },
  { day: 16, label: 'Quarta, 16 de dezembro', disabled: false },
  { day: 17, label: 'Quinta, 17 de dezembro', disabled: false },
  { day: 18, label: 'Sexta, 18 de dezembro', disabled: false },
  { day: 19, label: 'Sábado, 19 de dezembro', disabled: false },
  { day: 20, label: 'Domingo, 20 de dezembro', disabled: true },
  { day: 21, label: 'Segunda, 21 de dezembro', disabled: true },
  { day: 22, label: 'Terça, 22 de dezembro', disabled: false },
  { day: 23, label: 'Quarta, 23 de dezembro', disabled: false },
  { day: 24, label: 'Quinta, 24 de dezembro', disabled: false },
  { day: 25, label: 'Sexta, 25 de dezembro', disabled: true },
  { day: 26, label: 'Sábado, 26 de dezembro', disabled: false },
  { day: 27, label: 'Domingo, 27 de dezembro', disabled: true },
  { day: 28, label: 'Segunda, 28 de dezembro', disabled: true },
  { day: 29, label: 'Terça, 29 de dezembro', disabled: false },
  { day: 30, label: 'Quarta, 30 de dezembro', disabled: false },
  { day: 31, label: 'Quinta, 31 de dezembro', disabled: false },
];

function formatarDataIso(dia, mes = 12, ano = 2026) {
  const mm = String(mes).padStart(2, '0');
  const dd = String(dia).padStart(2, '0');
  return `${ano}-${mm}-${dd}`;
}

export default function AgendarHorario({
  onNavigate,
  onConfirmSchedule,
  token: tokenProp,
  servico: servicoProp,
  profissional: profissionalProp,
  estadoInicial,
}) {
  const { token: tokenContexto } = useAuth();
  const token = tokenProp || tokenContexto;
  const agendamentoRemarcar = estadoInicial?.remarcar || null;

  const [menuAberto, setMenuAberto] = useState(false);
  const [servico, setServico] = useState(
    () => servicoProp || estadoInicial?.servico || SERVICO_PADRAO
  );
  const [profissional, setProfissional] = useState(
    () => profissionalProp || estadoInicial?.profissional || PROFISSIONAL_PADRAO
  );
  const [selectedDay, setSelectedDay] = useState(12);
  const [selectedTime, setSelectedTime] = useState('14:00');
  const [horarios, setHorarios] = useState([]);

  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  useEffect(() => {
    if (servicoProp || estadoInicial?.servico) {
      setServico((atual) => ({ ...SERVICO_PADRAO, ...atual, ...(servicoProp || estadoInicial.servico) }));
    }
    if (profissionalProp || estadoInicial?.profissional) {
      setProfissional((atual) => ({
        ...PROFISSIONAL_PADRAO,
        ...atual,
        ...(profissionalProp || estadoInicial.profissional),
      }));
    }
  }, [servicoProp, profissionalProp, estadoInicial]);

  useEffect(() => {
    let ativo = true;

    async function carregarCatalogoPadrao() {
      try {
        const [listaServicos, listaProfissionais] = await Promise.all([
          servicosApi.listar({}, token),
          profissionaisApi.listar({}, token),
        ]);
        if (!ativo) return;

        if (Array.isArray(listaServicos) && listaServicos.length > 0) {
          setServico((atual) => {
            if (servicoProp || estadoInicial?.servico) return atual;
            const encontrado =
              listaServicos.find(
                (s) =>
                  s.id === atual?.id ||
                  (agendamentoRemarcar?.servico &&
                    String(s.nome).toLowerCase() === String(agendamentoRemarcar.servico).toLowerCase())
              ) || listaServicos[0];
            return { ...SERVICO_PADRAO, ...atual, ...encontrado };
          });
        }

        if (Array.isArray(listaProfissionais) && listaProfissionais.length > 0) {
          setProfissional((atual) => {
            if (profissionalProp || estadoInicial?.profissional) return atual;
            const encontrada =
              listaProfissionais.find(
                (p) =>
                  p.id === atual?.id ||
                  (agendamentoRemarcar?.profissional &&
                    String(p.nome).toLowerCase() ===
                      String(agendamentoRemarcar.profissional).toLowerCase())
              ) || listaProfissionais[0];
            return { ...PROFISSIONAL_PADRAO, ...atual, ...encontrada };
          });
        }
      } catch {
        // Mantém catálogo padrão se a API estiver indisponível
      }
    }

    carregarCatalogoPadrao();
    return () => {
      ativo = false;
    };
  }, [token, servicoProp, profissionalProp, estadoInicial, agendamentoRemarcar]);

  const diaSelecionadoObj = useMemo(
    () => DIAS_DEZEMBRO_2026.find((d) => d.day === selectedDay) || DIAS_DEZEMBRO_2026[11],
    [selectedDay]
  );

  const horariosDisponiveisCount = useMemo(
    () => horarios.filter((slot) => slot.available).length,
    [horarios]
  );

  useEffect(() => {
    let ativo = true;

    async function carregarDisponibilidade() {
      setLoadingSlots(true);
      setErro('');

      const dataIso = formatarDataIso(selectedDay);

      try {
        const dados =
          profissional?.id && servico?.id
            ? await profissionaisApi.horariosDisponiveis(profissional.id, {
                data: dataIso,
                servicoId: servico.id,
              })
            : await agendamentosApi.disponibilidade(
                {
                  data: dataIso,
                  ...(profissional?.id ? { profissionalId: profissional.id } : {}),
                  ...(servico?.id ? { servicoId: servico.id } : {}),
                },
                token
              );

        if (!ativo) return;

        const listaSlots = Array.isArray(dados?.horarios)
          ? dados.horarios
          : Array.isArray(dados)
          ? dados
          : [];

        const normalizados = listaSlots
          .map((item) => {
            if (typeof item === 'string') {
              return { time: item, available: true };
            }
            return {
              time: item?.time || item?.horario || '',
              available: item?.available ?? item?.disponivel ?? true,
            };
          })
          .filter((slot) => Boolean(slot.time));

        setHorarios(normalizados);

        const livres = normalizados.filter((s) => s.available);
        if (livres.length === 0) {
          setSelectedTime('');
        } else if (!livres.some((s) => s.time === selectedTime)) {
          setSelectedTime(livres[0].time);
        }
      } catch {
        if (!ativo) return;
        setHorarios([]);
        setSelectedTime('');
        setErro('Não foi possível consultar os horários disponíveis no servidor.');
      } finally {
        if (ativo) setLoadingSlots(false);
      }
    }

    carregarDisponibilidade();

    return () => {
      ativo = false;
    };
  }, [selectedDay, profissional?.id, servico?.id, token]);

  function irPara(destino) {
    setMenuAberto(false);
    if (typeof onNavigate === 'function') {
      onNavigate(destino);
    }
  }

  async function handleContinuar() {
    setErro('');
    setSucesso('');

    if (!selectedDay || !selectedTime) {
      setErro('Selecione uma data e um horário disponível para continuar.');
      return;
    }

    if (!token) {
      setErro('Faça login para confirmar o seu agendamento.');
      if (typeof onNavigate === 'function') {
        onNavigate('/auth', { aba: 'entrar' });
      }
      return;
    }

    const dataIso = formatarDataIso(selectedDay);
    const payloadBackend = {
      servicoId: servico?.id ? Number(servico.id) : null,
      profissionalId: profissional?.id ? Number(profissional.id) : null,
      data: dataIso,
      hora: selectedTime,
    };

    setSubmitting(true);
    try {
      const criado = await agendamentosApi.criar(payloadBackend, token);

      if (agendamentoRemarcar?.id) {
        try {
          await agendamentosApi.cancelar(agendamentoRemarcar.id, token);
        } catch {
          // Mantém o novo agendamento criado mesmo se o cancelamento anterior exigir ação no painel
        }
      }

      if (typeof onConfirmSchedule === 'function') {
        onConfirmSchedule({
          ...payloadBackend,
          horario: selectedTime,
          servico,
          profissional,
          remarcadoDe: agendamentoRemarcar?.id || null,
          criado,
        });
      }

      setSucesso(
        agendamentoRemarcar?.id
          ? 'Agendamento remarcado com sucesso!'
          : 'Horário reservado com sucesso!'
      );

      if (typeof onNavigate === 'function') {
        onNavigate('/meus-agendamentos');
      }
    } catch (err) {
      setErro(err?.message || 'Não foi possível reservar o horário selecionado.');
    } finally {
      setSubmitting(false);
    }
  }

  const precoFormatado =
    typeof servico?.preco === 'number'
      ? `R$ ${servico.preco.toLocaleString('pt-BR')}`
      : servico?.preco || 'R$ 85';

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
              <img
                src={LOGO_MOBILE_URL}
                alt="Logo Studio Maria Bonita"
                className="h-9 w-auto object-contain shrink-0"
              />
              <span className="font-headline text-title-md text-on-surface truncate">
                Studio Maria Bonita
              </span>
            </a>
          </div>

          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              irPara('/');
            }}
            className="inline-flex items-center gap-gutter-xs font-body text-label-md text-on-surface-muted shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
            <span>Voltar</span>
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
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-low text-on-surface border border-outline-variant"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">close</span>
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
                  className="w-full text-left px-gutter-md py-3 rounded-md bg-primary-container text-on-primary-container font-body text-label-lg"
                >
                  Agendar horário
                </button>
                <button
                  type="button"
                  onClick={() => irPara('/meus-agendamentos')}
                  className="w-full text-left px-gutter-md py-3 rounded-md font-body text-label-lg text-on-surface-muted hover:bg-surface-container-low"
                >
                  Meus agendamentos
                </button>
              </div>
            </div>
            <div className="pt-gutter-md border-t border-outline-variant">
              <button
                type="button"
                onClick={() => irPara('/auth')}
                className="w-full inline-flex items-center justify-center px-gutter-lg py-3 rounded-full bg-surface-container-high text-on-surface border border-outline font-body text-label-lg"
              >
                <span>Entrar</span>
              </button>
            </div>
          </nav>
        </div>
      )}

      {/* Cabeçalho desktop */}
      <header className="hidden md:block bg-surface border-b border-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-xl h-20 flex items-center justify-between gap-gutter-lg">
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
              className="h-11 w-auto object-contain shrink-0"
            />
            <span className="font-headline text-title-lg text-on-surface tracking-tight">
              Studio Maria Bonita
            </span>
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
      </header>

      <main className="flex-1 px-gutter-md py-gutter-lg md:px-gutter-xl md:py-gutter-xl">
        <div className="max-w-[1200px] mx-auto flex flex-col gap-gutter-lg md:gap-gutter-xl">
          {/* Indicador de etapas */}
          <nav
            aria-label="Etapas do agendamento"
            className="bg-surface-container-high border border-outline-variant rounded-lg p-gutter-md md:p-gutter-lg shadow-[0_10px_30px_-10px_rgba(35,9,3,0.04)]"
          >
            <ol className="grid grid-cols-4 gap-gutter-xs md:gap-gutter-md text-center md:text-left items-center">
              <li className="flex flex-col md:flex-row items-center gap-gutter-xs md:gap-gutter-sm">
                <span className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-label-md md:text-title-md" aria-hidden="true">check</span>
                </span>
                <div className="flex flex-col">
                  <span className="hidden md:inline font-body text-label-sm text-on-surface-muted">Etapa 1</span>
                  <span className="font-body text-label-sm md:text-label-md text-on-surface">Serviço</span>
                </div>
              </li>

              <li className="flex flex-col md:flex-row items-center gap-gutter-xs md:gap-gutter-sm">
                <span className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-label-md md:text-title-md" aria-hidden="true">check</span>
                </span>
                <div className="flex flex-col">
                  <span className="hidden md:inline font-body text-label-sm text-on-surface-muted">Etapa 2</span>
                  <span className="font-body text-label-sm md:text-label-md text-on-surface">Profissional</span>
                </div>
              </li>

              <li className="flex flex-col md:flex-row items-center gap-gutter-xs md:gap-gutter-sm" aria-current="step">
                <span className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 font-body text-label-sm md:text-label-md tabular-nums">
                  3
                </span>
                <div className="flex flex-col">
                  <span className="hidden md:inline font-body text-label-sm text-on-primary-container">Etapa 3</span>
                  <span className="font-body text-label-sm md:text-label-md text-on-surface">
                    <span className="md:hidden">Data/hora</span>
                    <span className="hidden md:inline">Data e horário</span>
                  </span>
                </div>
              </li>

              <li className="flex flex-col md:flex-row items-center gap-gutter-xs md:gap-gutter-sm">
                <span className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-surface-container-low text-on-surface-muted border border-outline-variant flex items-center justify-center shrink-0 font-body text-label-sm md:text-label-md tabular-nums">
                  4
                </span>
                <div className="flex flex-col">
                  <span className="hidden md:inline font-body text-label-sm text-on-surface-muted">Etapa 4</span>
                  <span className="font-body text-label-sm md:text-label-md text-on-surface-muted">
                    <span className="md:hidden">Confirmar</span>
                    <span className="hidden md:inline">Confirmação</span>
                  </span>
                </div>
              </li>
            </ol>
          </nav>

          {erro && (
            <div
              role="alert"
              className="p-gutter-md rounded-md bg-primary-container border border-primary flex items-start gap-gutter-sm text-on-primary-container"
            >
              <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">error_outline</span>
              <p className="font-body text-body-sm text-pretty">{erro}</p>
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

          {/* Conteúdo principal + Resumo */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg md:gap-gutter-xl items-start">
            <section className="lg:col-span-8 bg-surface-container-high border border-outline-variant rounded-lg p-gutter-md md:p-gutter-xl shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col gap-gutter-md md:gap-gutter-xl">
              <header className="hidden md:flex flex-col gap-gutter-xs border-b border-outline-variant pb-gutter-lg">
                <h1 className="font-headline text-headline-md text-on-surface">
                  {agendamentoRemarcar ? 'Remarcar data e horário' : 'Escolha a data e o horário'}
                </h1>
                <p className="font-body text-body-md text-on-surface-muted text-pretty">
                  {agendamentoRemarcar
                    ? `Selecione um novo dia e horário para substituir o atendimento de ${agendamentoRemarcar.servico}.`
                    : 'Selecione um dia disponível no calendário e escolha o melhor horário para o seu atendimento.'}
                </p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md md:gap-gutter-xl items-start">
                {/* Calendário mensal */}
                <div className="md:col-span-7 flex flex-col gap-gutter-md">
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline text-title-lg text-on-surface">Dezembro 2026</h2>
                    <div className="flex items-center gap-gutter-xs">
                      <button
                        type="button"
                        aria-label="Mês anterior"
                        disabled
                        className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-surface-container-low border border-outline-variant text-on-surface-muted inline-flex items-center justify-center opacity-40 cursor-not-allowed"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">chevron_left</span>
                      </button>
                      <button
                        type="button"
                        aria-label="Próximo mês"
                        onClick={() => setErro('A agenda de janeiro de 2027 será aberta em breve.')}
                        className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-surface-container-low border border-outline-variant text-on-surface hover:bg-surface-container inline-flex items-center justify-center transition-colors duration-state-change ease-state-change"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">chevron_right</span>
                      </button>
                    </div>
                  </div>

                  {/* Cabeçalho dias da semana mobile */}
                  <div className="grid grid-cols-7 gap-gutter-xs text-center md:hidden">
                    <span className="font-body text-label-sm text-on-surface-muted">D</span>
                    <span className="font-body text-label-sm text-on-surface-muted">S</span>
                    <span className="font-body text-label-sm text-on-surface-muted">T</span>
                    <span className="font-body text-label-sm text-on-surface-muted">Q</span>
                    <span className="font-body text-label-sm text-on-surface-muted">Q</span>
                    <span className="font-body text-label-sm text-on-surface-muted">S</span>
                    <span className="font-body text-label-sm text-on-surface-muted">S</span>
                  </div>

                  {/* Cabeçalho dias da semana desktop */}
                  <div className="hidden md:grid grid-cols-7 gap-gutter-xs text-center pt-gutter-xs">
                    <span className="font-body text-label-sm text-on-surface-muted py-1">Dom</span>
                    <span className="font-body text-label-sm text-on-surface-muted py-1">Seg</span>
                    <span className="font-body text-label-sm text-on-surface-muted py-1">Ter</span>
                    <span className="font-body text-label-sm text-on-surface-muted py-1">Qua</span>
                    <span className="font-body text-label-sm text-on-surface-muted py-1">Qui</span>
                    <span className="font-body text-label-sm text-on-surface-muted py-1">Sex</span>
                    <span className="font-body text-label-sm text-on-surface-muted py-1">Sáb</span>
                  </div>

                  {/* Grade de dias de Dezembro 2026 */}
                  <div className="grid grid-cols-7 gap-gutter-xs text-center tabular-nums">
                    <span />
                    <span />
                    {DIAS_DEZEMBRO_2026.map((item) => {
                      const isSelected = item.day === selectedDay;
                      if (item.disabled) {
                        return (
                          <button
                            key={item.day}
                            type="button"
                            disabled
                            className="h-9 md:h-10 rounded-full font-body text-body-sm bg-surface-container-low text-on-surface-muted cursor-not-allowed"
                          >
                            {item.day}
                          </button>
                        );
                      }

                      return (
                        <button
                          key={item.day}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setSelectedDay(item.day)}
                          className={`h-9 md:h-10 rounded-full font-body text-label-md transition-colors duration-state-change ease-state-change ${
                            isSelected
                              ? 'bg-primary text-on-primary shadow-sm'
                              : `text-on-surface hover:bg-surface-container-low ${item.today ? 'border border-accent' : ''}`
                          }`}
                        >
                          {item.day}
                        </button>
                      );
                    })}
                  </div>

                  {/* Legenda apenas no desktop */}
                  <div className="hidden md:flex pt-gutter-sm border-t border-outline-variant flex-wrap items-center gap-gutter-md">
                    <span className="inline-flex items-center gap-gutter-xs font-body text-label-sm text-on-surface-muted">
                      <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />
                      Selecionado
                    </span>
                    <span className="inline-flex items-center gap-gutter-xs font-body text-label-sm text-on-surface-muted">
                      <span className="w-2.5 h-2.5 rounded-full border border-accent inline-block" />
                      Hoje
                    </span>
                    <span className="font-body text-label-sm text-on-surface-muted">
                      Dom e Seg: Fechado
                    </span>
                  </div>
                </div>

                {/* Horários disponíveis */}
                <div className="md:col-span-5 pt-gutter-md md:pt-0 border-t md:border-t-0 md:border-l border-outline-variant md:pl-gutter-xl flex flex-col gap-gutter-sm md:gap-gutter-md">
                  <div className="flex items-center justify-between md:flex-col md:items-start gap-gutter-xs">
                    <h2 className="font-headline text-title-md text-on-surface">
                      {diaSelecionadoObj.label}
                    </h2>
                    <span className="inline-flex items-center gap-gutter-xs font-body text-label-sm text-on-success-container bg-success-container px-gutter-sm py-0.5 md:py-1 rounded-full">
                      <span className="hidden md:inline material-symbols-outlined text-label-md" aria-hidden="true">check_circle</span>
                      <span>
                        {loadingSlots
                          ? 'Carregando...'
                          : `${horariosDisponiveisCount} horário${horariosDisponiveisCount === 1 ? '' : 's'}`}
                        <span className="hidden md:inline"> disponíveis</span>
                      </span>
                    </span>
                  </div>

                  {!loadingSlots && horarios.length === 0 ? (
                    <p className="font-body text-body-sm text-on-surface-muted py-2">
                      Nenhum horário disponível para este dia. Selecione outra data no calendário.
                    </p>
                  ) : (
                    <>
                      {/* Grid mobile (3 colunas) */}
                      <div className="grid grid-cols-3 gap-gutter-sm tabular-nums md:hidden">
                        {horarios.slice(0, 6).map((slot) => {
                          const isSelected = slot.time === selectedTime && slot.available;
                          if (!slot.available) {
                            return (
                              <button
                                key={slot.time}
                                type="button"
                                disabled
                                className="py-2.5 rounded-md border border-outline-variant bg-surface-container-low text-on-surface-muted line-through font-body text-label-md cursor-not-allowed"
                              >
                                {slot.time}
                              </button>
                            );
                          }

                          return (
                            <button
                              key={slot.time}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => setSelectedTime(slot.time)}
                              className={`py-2.5 rounded-md border font-body text-label-md transition-colors duration-state-change ease-state-change ${
                                isSelected
                                  ? 'border-primary bg-primary text-on-primary shadow-sm'
                                  : 'border-outline-variant bg-surface text-on-surface'
                              }`}
                            >
                              {slot.time}
                            </button>
                          );
                        })}
                      </div>

                      {/* Grid desktop (2 colunas) */}
                      <div className="hidden md:grid grid-cols-2 gap-gutter-sm tabular-nums pt-gutter-xs">
                        {horarios.map((slot) => {
                          const isSelected = slot.time === selectedTime && slot.available;
                          if (!slot.available) {
                            return (
                              <button
                                key={slot.time}
                                type="button"
                                disabled
                                className="py-3 px-gutter-md rounded-md border border-outline-variant bg-surface-container-low text-on-surface-muted line-through font-body text-label-lg cursor-not-allowed"
                              >
                                {slot.time}
                              </button>
                            );
                          }

                          return (
                            <button
                              key={slot.time}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => setSelectedTime(slot.time)}
                              className={`py-3 px-gutter-md rounded-md border font-body text-label-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change ${
                                isSelected
                                  ? 'border-primary bg-primary text-on-primary shadow-sm'
                                  : 'border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low'
                              }`}
                            >
                              {slot.time}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </section>

            {/* Resumo do agendamento */}
            <aside className="lg:col-span-4 lg:sticky lg:top-8">
              <article className="bg-surface-container-high border border-outline-variant rounded-lg p-gutter-md md:p-gutter-xl shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col gap-gutter-md md:gap-gutter-lg">
                {/* Cabeçalho mobile compacto */}
                <div className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant md:hidden">
                  <h2 className="font-headline text-title-md text-on-surface">Resumo do agendamento</h2>
                  <span className="font-headline text-title-lg text-on-surface tabular-nums">{precoFormatado}</span>
                </div>

                {/* Detalhe mobile compacto */}
                <div className="flex items-center justify-between gap-gutter-sm font-body text-body-sm text-on-surface-muted md:hidden">
                  <span>{servico?.nome} • {profissional?.nome}</span>
                  <span className="font-body text-label-sm tabular-nums text-on-surface shrink-0">
                    {selectedDay} dez{selectedTime ? `, ${selectedTime}` : ''}
                  </span>
                </div>

                {/* Cabeçalho e detalhes completos no desktop */}
                <header className="hidden md:flex pb-gutter-md border-b border-outline-variant items-center justify-between gap-gutter-sm">
                  <h2 className="font-headline text-title-lg text-on-surface">Resumo do agendamento</h2>
                  <span className="material-symbols-outlined text-title-lg text-accent" aria-hidden="true">event_available</span>
                </header>

                <div className="hidden md:flex flex-col gap-gutter-md">
                  <div className="flex items-center gap-gutter-md">
                    <div className="w-12 h-12 rounded-md overflow-hidden border border-outline-variant bg-surface-container-low shrink-0">
                      <img src={servico?.imagem} alt={servico?.nome} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-body text-label-sm text-on-surface-muted">Serviço</span>
                      <span className="font-body text-title-md text-on-surface">{servico?.nome}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-gutter-md">
                    <div className="w-12 h-12 rounded-full overflow-hidden border border-outline-variant bg-surface-container-low shrink-0">
                      <img src={profissional?.avatar} alt={profissional?.nome} className="w-full h-full object-cover object-top" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-body text-label-sm text-on-surface-muted">Profissional</span>
                      <span className="font-body text-title-md text-on-surface">{profissional?.nome}</span>
                    </div>
                  </div>

                  <div className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant flex items-center gap-gutter-sm">
                    <span className="material-symbols-outlined text-title-lg text-accent shrink-0" aria-hidden="true">calendar_today</span>
                    <div className="flex flex-col">
                      <span className="font-body text-label-sm text-on-surface-muted">Data e horário</span>
                      <span className="font-body text-label-md text-on-surface tabular-nums">
                        {selectedDay} dez, 2026{selectedTime ? ` às ${selectedTime}` : ''}
                      </span>
                    </div>
                  </div>

                  <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-body text-body-md text-on-surface-muted">Duração</span>
                      <span className="font-body text-label-lg text-on-surface tabular-nums">{servico?.duracaoMin || 45} min</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-body text-title-md text-on-surface">Total</span>
                      <span className="font-headline text-headline-sm text-on-surface tabular-nums">{precoFormatado}</span>
                    </div>
                  </div>
                </div>

                <footer>
                  <button
                    type="button"
                    disabled={submitting || loadingSlots || !selectedTime}
                    onClick={handleContinuar}
                    className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 md:py-3.5 rounded-full bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <span>
                      {submitting
                        ? 'Confirmando...'
                        : agendamentoRemarcar
                        ? 'Confirmar remarcação'
                        : 'Continuar'}
                    </span>
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">arrow_forward</span>
                  </button>
                </footer>
              </article>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}