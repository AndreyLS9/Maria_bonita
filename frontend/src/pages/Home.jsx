import { useEffect, useState } from 'react';
import { profissionaisApi, servicosApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const HERO_SLIDES = [
  {
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrCGQ3FCPHrsEhtJeTxxUqu5valAjLyDv8lPiqtZqgCUfBaP-eaYVkUM6eQsrI8fDyCZ5elzQD7PyVXS_06_KEwIpGxyzYefPnsC7zobcd06QZZvtaWl_oNPsC2whbDC-MksURpCbVESkPz6D6Y3aZ2AGjwspgg1vv3O6hP3jZAOucUM1kagCwHAfslP9uWmknfmnXP2ekL98K97h6nADKQi69bjsdZxcTHtPOhiVOsena0cBdQ',
    alt: 'Interior iluminado e minimalista do salão Studio Maria Bonita',
  },
  {
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrDpfgnk9KVzqQN0M3qfu-N_cXiM6mIy9ZObk9XmlfhRUofI418Fc291vOSgpL6W0Ng6MwW0t2rXSo_hNuWt4pu5ugu5GyWMr-_ZaLZa8O8blmxs4FzadlbM0spMgpLW2_Yo6YsZq2kasoGe_1-xh5HfxBs4UZprzVnR00Jjt3DJM-skEUPuHFoOl9olUT40ToZOI8fDVfSckgPjYnYghHMCEuaUP-hJGJJGDSsv1gz1M5u6aybv1A',
    alt: 'Estação de atendimento com espelho em arco e cadeira aconchegante',
  },
  {
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrD8MOHnIENN6RQPGVrjcG09tZ82FjziKwkuJCZcuco-nR1noqDsDivZ2lGHlFuaqAOyBXewq3YwSr9eIEWZw2UYJFO6oqr4msKB5cm5u9zG4Sn1huc27eJQjU9xrheawy0BnzzaCSL7QfxXCtwhc7S7qdDaghWIn2Ai8Gu6UA7ockZtUXhHl4x1H6D0KYu8k613xpenYHoHv2ospbCNE_yaFCJ3YkC4J3s4pQ5_3VvCXWGCg_QLog',
    alt: 'Espaço de recepção e descanso do Studio Maria Bonita',
  },
];

const SERVICOS_INICIAIS = [
  {
    id: 1,
    nome: 'Design de Sobrancelhas',
    descricao: 'Mapeamento facial sob medida e acabamento natural para harmonizar o olhar.',
    duracaoMin: 45,
    preco: 85,
    icone: 'face_retouching_natural',
    imagem: 'https://lh3.googleusercontent.com/aida/ALJJyrCH5bz19xOVnDRizhhvwJD-I8cLnTPrzoTxf13RsIoRObXJeVzhm04gqvj3603f2QR-yqA3ksO584dwR8atwceny1xZxUbKpGFEAWbK1Coc2XcKzmUm7RlZ-wqvWhhTay_dXgaHam-FgfvrsddDoTvi56dp30jRLyYo5jDU0jZlAAaN45vw7FaDZHLN-YotLmJuvuOgA9wmcAYagq5ZR-Xau-HAWcvs_gq25UYi-4Arra9caxlDBSVLmv9iBJopeA',
  },
  {
    id: 2,
    nome: 'Lash Design',
    descricao: 'Extensão fio a fio leve e confortável, pensada para o seu formato de olho.',
    duracaoMin: 90,
    preco: 180,
    icone: 'visibility',
    imagem: 'https://lh3.googleusercontent.com/aida/ALJJyrAV0CUpcA0rqZ0EFF9s19Q5H4_4V6_zRel-M557WgW6U21yd2v43rIzitn1SmWQKAR6wHQ52SmXy_oTKk_2-Ewv2iz4YWGjA3Owz4_l_NiUXSSo0v8r17hOAZgs0Rt6DC9BNk2nzoIZr5GBZT4Ul8dz1bDM5orSczZOORapMYoJoA_WGBbFzh7aeFgNU_JHoEeQXJoATzAicqg3CpyzSnhbKfc7movEpa9jXHZQC82_wuRbid7L',
  },
  {
    id: 3,
    nome: 'Manicure',
    descricao: 'Cuidado delicado das cutículas, hidratação e esmaltação com brilho duradouro.',
    duracaoMin: 50,
    preco: 65,
    icone: 'back_hand',
    imagem: 'https://lh3.googleusercontent.com/aida/ALJJyrChTjDQr46BYSUYPD-QUCyWDgdinuTWh-Zei2O73kmz6XXhUfTnVApqAN6WPVUWat9o92LmdpI_Bj2VdCrAoPFo79hZ_YKjgUnKf23VRF_alHcPyupmgqofA8bZ5GFMKzu3YTCfkhOslfyPBX5NfShQpOcCcLNhJZ8s64CK95JIkhcbXlOAT05i7IMZ8IC_U5N4BJDry0zt7_GioYe_Jj_GTbE7AjSRbS70nW0z0ZRVNWQnZKGw2D8mLO2g',
  },
  {
    id: 4,
    nome: 'Corte Feminino',
    descricao: 'Corte com consultoria de visagismo, lavagem relaxante e finalização natural.',
    duracaoMin: 60,
    preco: 140,
    icone: 'content_cut',
    imagem: 'https://lh3.googleusercontent.com/aida/ALJJyrAQVlaoXnQFRyDcV4WXSXLTKQ-9ISGzGro5_DnmpWNS_Vt1PuaeRKS_WRXdbxWVXU7iwW9cjGNZSUW17C1aiQnxFejwXSrvETk9Wmv7M5hwWio6WRbBA_0Qr5qyWIoQROcmoKMsRY47aDEmW9rbz4thxEvOIP_Pn8LyVADHvG2cPQ9H_kwvAO_5_kL-f1DECdvT-spKjCEXv4hyrKWsPJ4XQUuMRC8sjJ8j1o2Gtr7L6KQH_prIDw4',
  },
];

const PROFISSIONAIS_INICIAIS = [
  {
    id: 1,
    nome: 'Maria Clara',
    especialidade: 'Sobrancelhas & Lash Design',
    bio: 'Especialista em visagismo do olhar com foco em naturalidade e conforto.',
    foto: 'https://lh3.googleusercontent.com/aida/ALJJyrBMSyCytzGGtr0xgjZAj00OzAy5FYFkE_2GeNYfNkRBZoesdJ2TFsWyVoZVVALGvoB8ASis-RZMvwKDxa5OSdymHv2oUVr34cwX-XiDwTXEq3IHiavYv3Mim4u7QLyof687jv-YQLq_XBJtE6WW1NcwtlZysd-GuyHHTv4P0j4cOOpckvZJI9yZSEqV8jm3bxcUsEvChm1a1VVKfLwScwvsDFpWz_mCldM0EYWkQKimRyb2TMk',
  },
  {
    id: 2,
    nome: 'Beatriz Almeida',
    especialidade: 'Hair Stylist & Manicure',
    bio: 'Cortes leves e cuidados completos para fios saudáveis e unhas impecáveis.',
    foto: 'https://lh3.googleusercontent.com/aida/ALJJyrAQuZixxioqSXTfTnK1iqCBmjkTe_LEcUMAbBuXH5O6sFP0Vyua0TA-jbl2ppJlds-P8br1tdov2hyZLKd2ySzMhILjb5lTuI2yZJkz2I26P0v0ddvi6RPyBtutaD6M1DbT84kaTQajenkXFjcHUO5HeJOHC-omp-Nzp_eE9S9VnS65y0nbmof1G6jVq6lvyG8SI9eA9CdEJ4eDO2KKwNnT5uGkuNHtaNMtHzWiDSmA4Z551g_6IQ',
  },
];

const DEPOIMENTOS = [
  {
    iniciais: 'CF',
    nome: 'Camila Ferreira',
    servico: 'Design de Sobrancelhas',
    texto: 'O ambiente é super calmo e acolhedor. A Maria Clara acertou exatamente o desenho da minha sobrancelha sem exageros.',
  },
  {
    iniciais: 'JM',
    nome: 'Juliana Mendes',
    servico: 'Corte Feminino',
    texto: 'Fiz o corte feminino com a Beatriz e saí me sentindo renovada. Agendar pelo site também foi rápido e prático.',
  },
  {
    iniciais: 'LC',
    nome: 'Larissa Costa',
    servico: 'Lash Design',
    texto: 'Extensão de cílios super leve, nem sinto que estou usando. Atendimento pontual e impecável do início ao fim.',
  },
  {
    iniciais: 'FO',
    nome: 'Fernanda Oliveira',
    servico: 'Manicure',
    texto: 'A manicure tem um cuidado incrível com as cutículas e o esmalte durou a semana inteira intacto. Virei cliente fiel.',
  },
  {
    iniciais: 'RS',
    nome: 'Renata Souza',
    servico: 'Design de Sobrancelhas',
    texto: 'Tudo no Studio Maria Bonita transmite leveza, desde o café de boas-vindas até o resultado final.',
  },
];

function formatarDuracao(minutos) {
  if (!minutos || minutos < 60) return `${minutos || 45} min`;
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return resto > 0 ? `${horas}h ${resto}min` : `${horas}h`;
}

function formatarPreco(valor) {
  const numero = Number(valor);
  if (Number.isNaN(numero)) return 'R$ 0';
  return numero.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: numero % 1 === 0 ? 0 : 2,
  });
}

function extrairLista(dados, chave) {
  if (Array.isArray(dados)) return dados;
  if (chave && Array.isArray(dados?.[chave])) return dados[chave];
  return null;
}

export default function Home({ onNavigate, token: tokenProp }) {
  const { token: tokenContexto, usuario, isAuthenticated, isAdmin, logout } = useAuth();
  const token = tokenProp || tokenContexto;

  const [menuAberto, setMenuAberto] = useState(false);
  const [heroSlide, setHeroSlide] = useState(0);
  const [servicoSlide, setServicoSlide] = useState(0);
  const [depoimentoSlide, setDepoimentoSlide] = useState(0);

  const [servicos, setServicos] = useState(SERVICOS_INICIAIS);
  const [profissionais, setProfissionais] = useState(PROFISSIONAIS_INICIAIS);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    let ativo = true;

    async function carregarDadosVitrine() {
      setLoading(true);
      setErro('');

      try {
        const [dadosServicos, dadosProfissionais] = await Promise.all([
          servicosApi.listar({}, token),
          profissionaisApi.listar({}, token),
        ]);

        if (!ativo) return;

        const listaServicos = extrairLista(dadosServicos, 'servicos');
        if (listaServicos && listaServicos.length > 0) {
          setServicos(
            listaServicos.map((item, index) => ({
              id: item.id,
              nome: item.nome,
              descricao: item.descricao || SERVICOS_INICIAIS[index % SERVICOS_INICIAIS.length].descricao,
              duracaoMin: item.duracaoMin ?? item.duracao_min ?? 45,
              preco: item.preco ?? 0,
              icone: SERVICOS_INICIAIS[index % SERVICOS_INICIAIS.length].icone,
              imagem: item.imagem || SERVICOS_INICIAIS[index % SERVICOS_INICIAIS.length].imagem,
            }))
          );
        }

        const listaProfissionais = extrairLista(dadosProfissionais, 'profissionais');
        if (listaProfissionais && listaProfissionais.length > 0) {
          setProfissionais(
            listaProfissionais.map((item, index) => ({
              id: item.id,
              nome: item.nome,
              especialidade: item.especialidade || 'Especialista Studio Maria Bonita',
              bio: item.bio || PROFISSIONAIS_INICIAIS[index % PROFISSIONAIS_INICIAIS.length].bio,
              foto: item.foto || PROFISSIONAIS_INICIAIS[index % PROFISSIONAIS_INICIAIS.length].foto,
            }))
          );
        }
      } catch {
        if (!ativo) return;
        setErro('Exibindo catálogo de referência — conecte à API para dados em tempo real.');
      } finally {
        if (ativo) setLoading(false);
      }
    }

    carregarDadosVitrine();

    return () => {
      ativo = false;
    };
  }, [token]);

  function irPara(destino, extraState = null) {
    setMenuAberto(false);
    if (typeof onNavigate === 'function') {
      onNavigate(destino, extraState);
      return;
    }
    if (destino.startsWith('#')) {
      const alvo = document.querySelector(destino);
      if (alvo) alvo.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function sairDaConta() {
    logout();
    setMenuAberto(false);
    irPara('/');
  }

  const maxServicoSlide = Math.max(0, servicos.length - 1);
  const maxDepoimentoDesktop = Math.max(0, DEPOIMENTOS.length - 3);
  const maxDepoimentoMobile = Math.max(0, DEPOIMENTOS.length - 1);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body antialiased selection:bg-primary-container selection:text-on-primary-container">
      <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant">
        <div className="max-w-[1200px] mx-auto px-4 md:px-gutter-xl h-16 md:h-20 flex items-center justify-between gap-2 md:gap-gutter-lg">
          <div className="flex items-center gap-2 md:gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() => setMenuAberto(true)}
              aria-label="Abrir menu"
              aria-expanded={menuAberto}
              className="inline-flex md:hidden items-center justify-center w-10 h-10 rounded-full bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container shrink-0 transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">menu</span>
            </button>

            <a href="#inicio" onClick={() => irPara('#inicio')} className="flex items-center gap-1.5 md:gap-gutter-sm min-w-0">
              <img
                src="https://lh3.googleusercontent.com/aida/ALJJyrDD0nPfE8lmilhQ_eBTg7XowM-HL2PV9CgQ5op1e5Moe_3T8MnM1-bCF7FILDBUtSJg3MbHYDaJIYV-G9ku6loYUvZbuDkm-6SvxcpmuIEgxTsX5geKHuqoHf8I9MeaZsDqNC4o-C6dRxObgcK6jwWvIjR4Etu7hljqAwAOCnHlXr2bvx5SlIK5qoSnT20YHp7-xgxCva5GeeFiZYu6yWR8qxSftepejcP8HVLXsaizno4-q-qzHo4G3P4"
                alt="Logo Studio Maria Bonita"
                className="h-9 md:h-12 w-auto object-contain shrink-0"
              />
              <span className="font-headline text-title-md md:text-title-lg text-on-surface tracking-tight truncate">
                Studio Maria Bonita
              </span>
            </a>
          </div>

          <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-gutter-xl">
            <a href="#inicio" className="font-body text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change ease-state-change">
              Início
            </a>
            <a href="#servicos" className="font-body text-label-lg text-on-surface-muted hover:text-on-surface transition-colors duration-state-change ease-state-change">
              Serviços
            </a>
            <a href="#profissionais" className="font-body text-label-lg text-on-surface-muted hover:text-on-surface transition-colors duration-state-change ease-state-change">
              Profissionais
            </a>
            <a
              href="#agendamentos"
              onClick={(e) => {
                e.preventDefault();
                irPara('/meus-agendamentos');
              }}
              className="font-body text-label-lg text-on-surface-muted hover:text-on-surface transition-colors duration-state-change ease-state-change"
            >
              Meus agendamentos
            </a>
          </nav>

          <div className="flex items-center gap-2 md:gap-gutter-md shrink-0">
            {isAuthenticated ? (
              <>
                <span className="hidden lg:inline font-body text-body-sm text-on-surface-muted">
                  Olá, {usuario?.nome?.split(' ')[0] || 'Cliente'}
                </span>
                <button
                  type="button"
                  onClick={() => irPara(isAdmin ? '/admin' : '/meus-agendamentos')}
                  className="hidden md:inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-full bg-surface-container-high text-on-surface border border-outline font-body text-label-lg hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
                >
                  <span>{isAdmin ? 'Painel Admin' : 'Meus agendamentos'}</span>
                </button>
                <button
                  type="button"
                  onClick={sairDaConta}
                  className="hidden md:inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-full text-on-surface-muted hover:text-on-surface font-body text-label-md transition-colors duration-state-change ease-state-change"
                >
                  <span>Sair</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => irPara('/auth')}
                className="hidden md:inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-full bg-surface-container-high text-on-surface border border-outline font-body text-label-lg hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
              >
                <span>Entrar</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => irPara('/agendar')}
              className="inline-flex items-center justify-center gap-gutter-sm px-4 md:px-gutter-lg py-2 md:py-2.5 rounded-full bg-primary text-on-primary font-body text-label-md md:text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
            >
              <span className="md:hidden">Agendar</span>
              <span className="hidden md:inline">Agendar horário</span>
            </button>
          </div>
        </div>
      </header>

      {menuAberto && (
        <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label="Menu de navegação">
          <div onClick={() => setMenuAberto(false)} className="fixed inset-0 bg-on-surface/40" />
          <nav className="relative z-10 w-80 max-w-full min-h-screen bg-surface border-r border-outline-variant p-6 md:p-gutter-xl flex flex-col justify-between gap-gutter-xl shadow-xl">
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between pb-gutter-md border-b border-outline-variant">
                <span className="font-headline text-title-lg text-on-surface">Studio Maria Bonita</span>
                <button
                  type="button"
                  onClick={() => setMenuAberto(false)}
                  aria-label="Fechar menu"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container transition-colors duration-state-change ease-state-change"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">close</span>
                </button>
              </div>
              <div className="flex flex-col gap-gutter-xs md:gap-gutter-sm">
                <a href="#inicio" onClick={() => irPara('#inicio')} className="px-gutter-md py-3 rounded-md bg-primary-container md:bg-transparent text-on-primary-container md:text-on-surface font-body text-label-lg hover:bg-surface-container-low transition-colors duration-state-change ease-state-change">
                  Início
                </a>
                <a href="#servicos" onClick={() => irPara('#servicos')} className="px-gutter-md py-3 rounded-md font-body text-label-lg text-on-surface-muted hover:bg-surface-container-low hover:text-on-surface transition-colors duration-state-change ease-state-change">
                  Serviços
                </a>
                <a href="#profissionais" onClick={() => irPara('#profissionais')} className="px-gutter-md py-3 rounded-md font-body text-label-lg text-on-surface-muted hover:bg-surface-container-low hover:text-on-surface transition-colors duration-state-change ease-state-change">
                  Profissionais
                </a>
                <a
                  href="#agendamentos"
                  onClick={(e) => {
                    e.preventDefault();
                    irPara('/meus-agendamentos');
                  }}
                  className="px-gutter-md py-3 rounded-md font-body text-label-lg text-on-surface-muted hover:bg-surface-container-low hover:text-on-surface transition-colors duration-state-change ease-state-change"
                >
                  Meus agendamentos
                </a>
              </div>
            </div>
            <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={() => irPara('/agendar')}
                className="w-full inline-flex items-center justify-center px-gutter-lg py-3 rounded-full bg-primary text-on-primary font-body text-label-lg hover:bg-primary-hover transition-colors duration-state-change ease-state-change"
              >
                <span>Agendar horário</span>
              </button>
              {isAuthenticated ? (
                <>
                  <button
                    type="button"
                    onClick={() => irPara(isAdmin ? '/admin' : '/meus-agendamentos')}
                    className="w-full inline-flex items-center justify-center px-gutter-lg py-3 rounded-full bg-surface-container-high text-on-surface border border-outline font-body text-label-lg hover:bg-surface-container-low transition-colors duration-state-change ease-state-change"
                  >
                    <span>{isAdmin ? 'Painel Admin' : 'Meus agendamentos'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={sairDaConta}
                    className="w-full inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-full text-on-surface-muted hover:text-on-surface font-body text-label-md transition-colors duration-state-change ease-state-change"
                  >
                    <span>Sair</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => irPara('/auth')}
                  className="w-full inline-flex items-center justify-center px-gutter-lg py-3 rounded-full bg-surface-container-high text-on-surface border border-outline font-body text-label-lg hover:bg-surface-container-low transition-colors duration-state-change ease-state-change"
                >
                  <span>Entrar</span>
                </button>
              )}
            </div>
          </nav>
        </div>
      )}

      <main className="flex-1">
        <section id="inicio" className="relative pt-8 md:pt-section pb-20 md:pb-44 bg-surface-container-low overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-on-surface from-45% via-on-surface/70 md:via-on-surface/65 via-75% to-transparent pointer-events-none" />
          <div className="relative z-10 max-w-[1200px] mx-auto px-4 md:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-gutter-xl items-center">
            <div className="lg:col-span-5 flex flex-col items-start gap-4 md:gap-gutter-lg">
              <div className="inline-flex items-center gap-gutter-xs md:gap-gutter-sm px-gutter-md py-1.5 rounded-full bg-success-container text-on-success-container">
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">check_circle</span>
                <span className="font-body text-label-sm md:text-label-md">Horários disponíveis esta semana</span>
              </div>

              <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-surface text-balance">
                Beleza natural em um espaço pensado para você
              </h1>

              <p className="font-body text-body-md md:text-body-lg text-outline text-pretty max-w-prose">
                Realce sua beleza com cuidados personalizados de sobrancelhas, cílios, unhas e cabelos em um ambiente tranquilo e acolhedor.
              </p>

              <div className="w-full md:w-auto pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => irPara('/agendar')}
                  className="w-full md:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg md:px-gutter-xl py-3.5 rounded-full bg-primary text-on-primary font-body text-label-lg shadow-sm hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">calendar_month</span>
                  <span>Agendar horário</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative rounded-lg md:rounded-xl overflow-hidden shadow-lg md:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.45)] border border-on-surface-muted/30 bg-on-surface">
                <div
                  className="flex transition-transform duration-surface-enter ease-surface-enter"
                  style={{ transform: `translateX(-${heroSlide * 100}%)` }}
                >
                  {HERO_SLIDES.map((slide) => (
                    <img
                      key={slide.alt}
                      src={slide.src}
                      alt={slide.alt}
                      className="shrink-0 w-full aspect-[4/3] md:min-h-[420px] object-cover"
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setHeroSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                  aria-label="Imagem anterior do salão"
                  className="absolute left-2 md:left-gutter-md top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full bg-surface/90 text-on-surface hover:bg-surface shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
                >
                  <span className="material-symbols-outlined text-title-md md:text-title-lg" aria-hidden="true">chevron_left</span>
                </button>

                <button
                  type="button"
                  onClick={() => setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
                  aria-label="Próxima imagem do salão"
                  className="absolute right-2 md:right-gutter-md top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full bg-surface/90 text-on-surface hover:bg-surface shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
                >
                  <span className="material-symbols-outlined text-title-md md:text-title-lg" aria-hidden="true">chevron_right</span>
                </button>

                <div className="absolute inset-x-0 bottom-0 pt-gutter-md md:pt-gutter-lg pb-gutter-sm md:pb-gutter-md bg-gradient-to-t from-on-surface/70 to-transparent flex items-center justify-center gap-gutter-sm" role="tablist" aria-label="Selecionar foto do salão">
                  {HERO_SLIDES.map((slide, idx) => {
                    const ativo = idx === heroSlide;
                    return (
                      <button
                        key={slide.alt}
                        type="button"
                        onClick={() => setHeroSlide(idx)}
                        aria-label={`Foto ${idx + 1}`}
                        aria-selected={ativo}
                        className={`h-2 rounded-full transition-colors duration-state-change ease-state-change ${
                          ativo ? 'w-6 bg-surface' : 'w-2 bg-surface/50 hover:bg-surface/80'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="servicos" className="py-8 md:py-section bg-surface-container-low">
          <div className="max-w-[1200px] mx-auto px-4 md:px-gutter-xl flex flex-col gap-4 md:gap-gutter-xl">
            <div className="flex flex-col items-center text-center gap-3 md:gap-gutter-sm max-w-xl mx-auto">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">Nossos serviços</h2>
              <p className="font-body text-body-md text-on-surface-muted text-pretty">
                <span className="md:hidden">Técnicas atuais e produtos selecionados.</span>
                <span className="hidden md:inline">Procedimentos realizados com técnicas atuais e produtos selecionados para respeitar o seu estilo.</span>
              </p>
              {loading && (
                <p className="font-body text-body-sm text-on-surface-muted">Carregando serviços...</p>
              )}
              {erro && (
                <p role="status" className="font-body text-body-sm text-on-accent-container bg-accent-container px-4 py-1.5 rounded-full">
                  {erro}
                </p>
              )}

              <div className="w-full flex md:hidden items-center justify-end gap-gutter-xs shrink-0">
                <button
                  type="button"
                  onClick={() => setServicoSlide((prev) => Math.max(0, prev - 1))}
                  disabled={servicoSlide === 0}
                  aria-label="Serviço anterior"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-high text-on-surface border border-outline-variant hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-state-change ease-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">chevron_left</span>
                </button>
                <button
                  type="button"
                  onClick={() => setServicoSlide((prev) => Math.min(maxServicoSlide, prev + 1))}
                  disabled={servicoSlide >= maxServicoSlide}
                  aria-label="Próximo serviço"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-high text-on-surface border border-outline-variant hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-state-change ease-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">chevron_right</span>
                </button>
              </div>
            </div>

            <div className="md:hidden overflow-hidden">
              <div
                className="flex transition-transform duration-surface-enter ease-surface-enter"
                style={{ transform: `translateX(-${servicoSlide * 100}%)` }}
              >
                {servicos.map((servico) => (
                  <article
                    key={servico.id}
                    className="shrink-0 w-full bg-surface-container-high border border-outline-variant rounded-lg p-gutter-md shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col gap-gutter-md"
                  >
                    <img
                      src={servico.imagem}
                      alt={servico.nome}
                      className="w-full aspect-[4/3] object-cover rounded-md border border-outline-variant"
                    />
                    <div className="flex flex-col gap-gutter-xs">
                      <h3 className="font-headline text-title-lg text-on-surface">{servico.nome}</h3>
                      <p className="font-body text-body-md text-on-surface-muted text-pretty">{servico.descricao}</p>
                    </div>
                    <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-md">
                        <span className="font-body text-label-md text-on-surface-muted tabular-nums">
                          {formatarDuracao(servico.duracaoMin)}
                        </span>
                        <span className="font-body text-title-md text-on-surface tabular-nums">
                          {formatarPreco(servico.preco)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => irPara('/agendar', { servicoId: servico.id })}
                        className="inline-flex items-center justify-center px-gutter-md py-2 rounded-full bg-primary text-on-primary font-body text-label-md hover:bg-primary-hover transition-colors duration-state-change ease-state-change"
                      >
                        <span>Agendar serviço</span>
                      </button>
                    </footer>
                  </article>
                ))}
              </div>
            </div>

            <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
              {servicos.map((servico) => (
                <article
                  key={servico.id}
                  className="h-full bg-surface-container-high border border-outline-variant rounded-lg p-gutter-lg shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col justify-between gap-gutter-lg"
                >
                  <div className="flex flex-col gap-gutter-md">
                    <div className="rounded-md overflow-hidden border border-outline-variant bg-surface-container-low">
                      <img
                        src={servico.imagem}
                        alt={servico.nome}
                        className="w-full aspect-[4/3] object-cover"
                      />
                    </div>
                    <div className="flex items-center gap-gutter-sm">
                      <div className="w-9 h-9 rounded-md bg-surface-container-low border border-outline-variant flex items-center justify-center text-accent shrink-0">
                        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">{servico.icone}</span>
                      </div>
                      <h3 className="font-headline text-title-lg text-on-surface">{servico.nome}</h3>
                    </div>
                    <p className="font-body text-body-md text-on-surface-muted text-pretty">
                      {servico.descricao}
                    </p>
                  </div>

                  <footer className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-gutter-xs font-body text-label-md text-on-surface-muted tabular-nums">
                        <span className="material-symbols-outlined text-title-md text-accent" aria-hidden="true">schedule</span>
                        {formatarDuracao(servico.duracaoMin)}
                      </span>
                      <span className="font-body text-title-md text-on-surface tabular-nums">
                        {formatarPreco(servico.preco)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => irPara('/agendar', { servicoId: servico.id })}
                      className="w-full inline-flex items-center justify-center px-gutter-md py-2.5 rounded-full bg-primary text-on-primary font-body text-label-md hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
                    >
                      <span>Agendar serviço</span>
                    </button>
                  </footer>
                </article>
              ))}
            </div>

            <div className="flex md:hidden items-center justify-center gap-gutter-sm" role="tablist" aria-label="Selecionar serviço">
              {servicos.map((servico, idx) => {
                const ativo = idx === servicoSlide;
                return (
                  <button
                    key={servico.id}
                    type="button"
                    onClick={() => setServicoSlide(idx)}
                    aria-label={`Serviço ${idx + 1}`}
                    aria-selected={ativo}
                    className={`h-2 rounded-full transition-colors duration-state-change ease-state-change ${
                      ativo ? 'w-6 bg-primary' : 'w-2 bg-outline'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </section>

        <section id="profissionais" className="py-8 md:py-section">
          <div className="max-w-[1200px] mx-auto px-4 md:px-gutter-xl flex flex-col gap-4 md:gap-gutter-xl">
            <div className="flex flex-col items-center text-center gap-1 md:gap-gutter-sm max-w-xl mx-auto">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">Equipe Maria Bonita</h2>
              <p className="font-body text-body-md text-on-surface-muted text-pretty">
                <span className="md:hidden">Profissionais dedicadas a oferecer um atendimento calmo e personalizado.</span>
                <span className="hidden md:inline">Profissionais dedicadas a oferecer um atendimento calmo, atento e personalizado.</span>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-gutter-xl w-full items-stretch">
              {profissionais.map((profissional) => (
                <article
                  key={profissional.id}
                  className="h-full bg-surface-container-high border border-outline-variant rounded-lg p-4 md:p-gutter-xl shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col gap-4 md:gap-gutter-lg"
                >
                  <div className="w-full h-64 md:h-80 rounded-md overflow-hidden shrink-0 bg-surface-container-low border border-outline-variant">
                    <img
                      src={profissional.foto}
                      alt={`Foto de ${profissional.nome}`}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="flex flex-col gap-1 md:gap-gutter-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 md:gap-gutter-sm">
                      <h3 className="font-headline text-title-lg md:text-headline-md text-on-surface">{profissional.nome}</h3>
                      <p className="font-body text-label-sm md:text-label-md text-on-primary-container bg-primary-container px-2 md:px-gutter-md py-1 md:py-1.5 rounded-full">
                        {profissional.especialidade}
                      </p>
                    </div>
                    <p className="font-body text-body-md md:text-body-lg text-on-surface-muted text-pretty">
                      {profissional.bio}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="py-8 md:py-section bg-surface-container-low">
          <div className="max-w-[1200px] mx-auto px-4 md:px-gutter-xl flex flex-col gap-4 md:gap-gutter-xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 md:gap-gutter-lg">
              <div className="flex flex-col gap-1 md:gap-gutter-sm max-w-xl">
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">Como nossas clientes nos avaliam</h2>
                <p className="font-body text-body-md text-on-surface-muted text-pretty">
                  <span className="md:hidden">Histórias reais de quem já viveu um momento de cuidado conosco.</span>
                  <span className="hidden md:inline">Histórias reais de quem já viveu um momento de cuidado no Studio Maria Bonita.</span>
                </p>
              </div>

              <div className="flex items-center gap-gutter-sm shrink-0">
                <button
                  type="button"
                  onClick={() => setDepoimentoSlide((prev) => Math.max(0, prev - 1))}
                  disabled={depoimentoSlide === 0}
                  aria-label="Depoimento anterior"
                  className="inline-flex items-center justify-center w-10 h-10 md:w-11 md:h-11 rounded-full bg-surface-container-high text-on-surface border border-outline-variant hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">chevron_left</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDepoimentoSlide((prev) => {
                      const limite = typeof window !== 'undefined' && window.innerWidth < 768 ? maxDepoimentoMobile : maxDepoimentoDesktop;
                      return Math.min(limite, prev + 1);
                    })
                  }
                  disabled={depoimentoSlide >= maxDepoimentoMobile}
                  aria-label="Próximo depoimento"
                  className="inline-flex items-center justify-center w-10 h-10 md:w-11 md:h-11 rounded-full bg-surface-container-high text-on-surface border border-outline-variant hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">chevron_right</span>
                </button>
              </div>
            </div>

            <div className="md:hidden">
              {(() => {
                const atual = DEPOIMENTOS[Math.min(depoimentoSlide, maxDepoimentoMobile)];
                return (
                  <article className="bg-surface-container-high border border-outline-variant rounded-lg p-gutter-lg shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col gap-gutter-md">
                    <div className="flex items-center gap-gutter-xs text-accent" aria-label="Avaliação 5 de 5 estrelas">
                      {[0, 1, 2, 3, 4].map((estrela) => (
                        <span
                          key={estrela}
                          className="material-symbols-outlined text-title-lg"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                          aria-hidden="true"
                        >
                          star
                        </span>
                      ))}
                    </div>
                    <p className="font-body text-body-md text-on-surface text-pretty">{atual.texto}</p>
                    <div className="flex items-center gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                      <div className="w-10 h-10 rounded-full bg-surface-container text-on-primary-container flex items-center justify-center shrink-0">
                        <span className="font-body text-label-md">{atual.iniciais}</span>
                      </div>
                      <div>
                        <p className="font-body text-label-md text-on-surface">{atual.nome}</p>
                        <p className="font-body text-body-sm text-on-surface-muted">{atual.servico}</p>
                      </div>
                    </div>
                  </article>
                );
              })()}
            </div>

            <div className="hidden md:block overflow-hidden">
              <div
                className="flex gap-gutter-lg transition-transform duration-surface-enter ease-surface-enter"
                style={{ transform: `translateX(-${Math.min(depoimentoSlide, maxDepoimentoDesktop) * 100}%)` }}
              >
                {DEPOIMENTOS.map((item) => (
                  <article
                    key={item.nome}
                    className="shrink-0 w-full md:w-[calc((100%-3rem)/3)] bg-surface-container-high border border-outline-variant rounded-lg p-gutter-xl shadow-[0_10px_30px_-10px_rgba(35,9,3,0.06)] flex flex-col justify-between gap-gutter-lg"
                  >
                    <div className="flex flex-col gap-gutter-md">
                      <div className="flex items-center gap-gutter-xs text-accent" aria-label="Avaliação 5 de 5 estrelas">
                        {[0, 1, 2, 3, 4].map((estrela) => (
                          <span
                            key={estrela}
                            className="material-symbols-outlined text-title-lg"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                            aria-hidden="true"
                          >
                            star
                          </span>
                        ))}
                      </div>
                      <p className="font-body text-body-md text-on-surface text-pretty">{item.texto}</p>
                    </div>
                    <div className="flex items-center gap-gutter-md pt-gutter-sm border-t border-outline-variant">
                      <div className="w-10 h-10 rounded-full bg-surface-container text-on-primary-container flex items-center justify-center shrink-0">
                        <span className="font-body text-label-md">{item.iniciais}</span>
                      </div>
                      <div>
                        <p className="font-body text-label-lg text-on-surface">{item.nome}</p>
                        <p className="font-body text-body-sm text-on-surface-muted">{item.servico}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="hidden md:flex items-center justify-center gap-gutter-sm" role="tablist" aria-label="Selecionar depoimento">
              {Array.from({ length: maxDepoimentoDesktop + 1 }, (_, idx) => {
                const ativo = idx === Math.min(depoimentoSlide, maxDepoimentoDesktop);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setDepoimentoSlide(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    aria-selected={ativo}
                    className={`h-2 rounded-full transition-colors duration-state-change ease-state-change ${
                      ativo ? 'w-6 bg-primary' : 'w-2 bg-outline hover:bg-primary/60'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-surface border-t border-outline-variant py-8 md:py-section">
        <div className="max-w-[1200px] mx-auto px-4 md:px-gutter-xl flex flex-col gap-4 md:gap-gutter-xl">
          <div className="md:hidden flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-title-lg text-accent" aria-hidden="true">spa</span>
              <span className="font-headline text-title-lg text-on-surface">Studio Maria Bonita</span>
            </div>
            <p className="font-body text-body-sm text-on-surface-muted text-pretty">
              Rua das Acácias, 248 — Jardins, São Paulo — SP
            </p>
            <p className="font-body text-body-sm text-on-surface-muted tabular-nums">
              Terça a Sábado: 9h às 19h • (11) 98765-4321
            </p>
          </div>

          <div className="hidden md:grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-3 flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-title-lg text-accent" aria-hidden="true">spa</span>
                <span className="font-headline text-title-lg text-on-surface">Studio Maria Bonita</span>
              </div>
              <p className="font-body text-body-sm text-on-surface-muted text-pretty">
                Cuidado, leveza e beleza natural em cada atendimento.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-gutter-sm">
              <h3 className="font-headline text-label-lg text-on-surface">Endereço</h3>
              <p className="font-body text-body-sm text-on-surface-muted text-pretty">
                Rua das Acácias, 248 — Jardins, São Paulo — SP
              </p>
              <div className="w-full h-44 rounded-md overflow-hidden border border-outline-variant bg-surface-container-low">
                <iframe
                  title="Mapa de localização do Studio Maria Bonita"
                  src="https://www.google.com/maps?q=Rua+das+Ac%C3%A1cias,+248,+Jardins,+S%C3%A3o+Paulo+-+SP&output=embed"
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <a
                href="https://maps.google.com/?q=Rua+das+Ac%C3%A1cias,+248,+Jardins,+S%C3%A3o+Paulo+-+SP"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs font-body text-label-md text-on-surface hover:text-primary transition-colors duration-state-change ease-state-change self-start"
              >
                <span className="material-symbols-outlined text-title-md text-accent" aria-hidden="true">location_on</span>
                <span>Abrir no Google Maps</span>
              </a>
            </div>

            <div className="lg:col-span-3 flex flex-col gap-gutter-xs">
              <h3 className="font-headline text-label-lg text-on-surface">Horário de funcionamento</h3>
              <p className="font-body text-body-sm text-on-surface-muted text-pretty tabular-nums">
                Terça a Sábado: 9h às 19h
                <br />
                Domingo e Segunda: Fechado
              </p>
            </div>

            <div className="lg:col-span-2 flex flex-col gap-gutter-xs">
              <h3 className="font-headline text-label-lg text-on-surface">Contato &amp; Redes sociais</h3>
              <p className="font-body text-body-sm text-on-surface-muted tabular-nums">(11) 98765-4321</p>
              <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram do Studio Maria Bonita"
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-1.5 rounded-full bg-surface-container-low border border-outline-variant font-body text-label-sm text-on-surface hover:bg-surface-container transition-colors duration-state-change ease-state-change"
                >
                  <span className="material-symbols-outlined text-title-md text-accent" aria-hidden="true">photo_camera</span>
                  <span>Instagram</span>
                </a>
                <a
                  href="https://wa.me/5511987654321"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp do Studio Maria Bonita"
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-1.5 rounded-full bg-surface-container-low border border-outline-variant font-body text-label-sm text-on-surface hover:bg-surface-container transition-colors duration-state-change ease-state-change"
                >
                  <span className="material-symbols-outlined text-title-md text-accent" aria-hidden="true">chat</span>
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          <div className="pt-4 md:pt-gutter-lg border-t border-outline-variant flex flex-col sm:flex-row items-center justify-center text-center gap-gutter-sm">
            <p className="font-body text-body-sm text-on-surface-muted">
              © 2026 Studio Maria Bonita. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}