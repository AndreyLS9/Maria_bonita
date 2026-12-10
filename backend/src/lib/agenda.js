const prisma = require('./prisma');

// Horário de Brasília (UTC-3, sem horário de verão). Os horários do salão são
// sempre interpretados nesse fuso, e o banco guarda tudo em UTC.
const FUSO = '-03:00';
const OFFSET_MS = 3 * 60 * 60 * 1000;
const PASSO_MIN = 30; // de quantos em quantos minutos os horários são oferecidos

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATA = /^\d{4}-\d{2}-\d{2}$/;

// "2026-12-15" + "09:30" -> Date
function paraData(dataStr, horaStr) {
  return new Date(`${dataStr}T${horaStr}:00${FUSO}`);
}

// Date -> "HH:MM" no horário de Brasília
function formatarHora(date) {
  return new Date(date.getTime() - OFFSET_MS).toISOString().slice(11, 16);
}

// Date -> "AAAA-MM-DD" no horário de Brasília
function formatarData(date) {
  return new Date(date.getTime() - OFFSET_MS).toISOString().slice(0, 10);
}

// Confere formato e se a data existe de verdade (rejeita 2026-02-31)
function dataValida(dataStr) {
  if (typeof dataStr !== 'string' || !DATA.test(dataStr)) return false;
  const d = new Date(`${dataStr}T12:00:00${FUSO}`);
  return !Number.isNaN(d.getTime()) && formatarData(d) === dataStr;
}

// 0 = domingo ... 6 = sábado
function diaDaSemana(dataStr) {
  return new Date(`${dataStr}T12:00:00${FUSO}`).getUTCDay();
}

// Retorna a lista de horários ("HH:MM") livres de um profissional em um dia,
// considerando os turnos cadastrados, a duração do serviço e os agendamentos
// que já existem (cancelados não bloqueiam). Horários que já passaram não entram.
async function calcularHorariosLivres({ profissionalId, dataStr, duracaoMin, ignorarAgendamentoId }) {
  const turnos = await prisma.horarioTrabalho.findMany({
    where: { profissionalId, diaSemana: diaDaSemana(dataStr) },
  });
  if (turnos.length === 0) return [];

  const inicioDia = paraData(dataStr, '00:00');
  const fimDia = new Date(inicioDia.getTime() + 24 * 60 * 60 * 1000);

  const ocupados = await prisma.agendamento.findMany({
    where: {
      profissionalId,
      status: { not: 'CANCELADO' },
      inicio: { lt: fimDia },
      fim: { gt: inicioDia },
      ...(ignorarAgendamentoId ? { id: { not: ignorarAgendamentoId } } : {}),
    },
  });

  const agora = new Date();
  const duracaoMs = duracaoMin * 60 * 1000;
  const livres = new Set();

  for (const turno of turnos) {
    const fimTurno = paraData(dataStr, turno.horaFim);
    let atual = paraData(dataStr, turno.horaInicio);

    while (atual.getTime() + duracaoMs <= fimTurno.getTime()) {
      const fimSlot = new Date(atual.getTime() + duracaoMs);
      const conflito = ocupados.some((o) => o.inicio < fimSlot && o.fim > atual);
      if (!conflito && atual > agora) livres.add(formatarHora(atual));
      atual = new Date(atual.getTime() + PASSO_MIN * 60 * 1000);
    }
  }

  return [...livres].sort();
}

module.exports = { HORA, FUSO, paraData, formatarHora, formatarData, dataValida, diaDaSemana, calcularHorariosLivres };