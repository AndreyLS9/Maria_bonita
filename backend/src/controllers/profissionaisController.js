const prisma = require('../lib/prisma');
const { parseId } = require('../lib/util');
const { dataValida, calcularHorariosLivres } = require('../lib/agenda');

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

const INCLUIR = {
  servicos: { include: { servico: { select: { id: true, nome: true, duracaoMin: true, preco: true } } } },
  horarios: { orderBy: [{ diaSemana: 'asc' }, { horaInicio: 'asc' }] },
};

// Transforma a tabela de ligação em uma lista simples de serviços
function formatar(profissional) {
  const { servicos, ...resto } = profissional;
  return { ...resto, servicos: servicos.map((s) => s.servico) };
}

// Retorna uma mensagem de erro ou null se estiver tudo certo
function validarHorarios(horarios) {
  if (!Array.isArray(horarios)) return 'horarios deve ser uma lista';
  for (const h of horarios) {
    if (!Number.isInteger(h.diaSemana) || h.diaSemana < 0 || h.diaSemana > 6) {
      return 'diaSemana deve ser de 0 (domingo) a 6 (sábado)';
    }
    if (!HORA.test(h.horaInicio) || !HORA.test(h.horaFim)) {
      return 'Use o formato HH:MM em horaInicio e horaFim';
    }
    if (h.horaInicio >= h.horaFim) return 'horaInicio deve ser menor que horaFim';
  }
  return null;
}

function validarServicoIds(ids) {
  if (!Array.isArray(ids) || ids.some((id) => !parseId(id))) {
    return 'servicoIds deve ser uma lista de ids de serviços';
  }
  return null;
}

const criarServicos = (ids) => [...new Set(ids)].map((servicoId) => ({ servicoId }));
const criarHorarios = (horarios) =>
  horarios.map(({ diaSemana, horaInicio, horaFim }) => ({ diaSemana, horaInicio, horaFim }));

// GET /profissionais  (público) - ?servico_id=1 filtra quem realiza o serviço; ?todos=true inclui inativos
async function listar(req, res) {
  const where = req.query.todos === 'true' ? {} : { ativo: true };

  if (req.query.servico_id !== undefined) {
    const servicoId = parseId(req.query.servico_id);
    if (!servicoId) return res.status(400).json({ erro: 'servico_id inválido' });
    where.servicos = { some: { servicoId } };
  }

  const profissionais = await prisma.profissional.findMany({
    where,
    include: INCLUIR,
    orderBy: { nome: 'asc' },
  });
  res.json(profissionais.map(formatar));
}

// GET /profissionais/:id  (público)
async function buscar(req, res) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ erro: 'Id inválido' });

  const profissional = await prisma.profissional.findUnique({ where: { id }, include: INCLUIR });
  if (!profissional) return res.status(404).json({ erro: 'Profissional não encontrado' });
  res.json(formatar(profissional));
}

// POST /profissionais  (admin)
// body: { nome, especialidade?, servicoIds?: [1,2], horarios?: [{ diaSemana, horaInicio, horaFim }] }
async function criar(req, res) {
  const { nome, especialidade, servicoIds = [], horarios = [] } = req.body;

  if (typeof nome !== 'string' || !nome.trim()) {
    return res.status(400).json({ erro: 'Nome é obrigatório' });
  }
  const erro = validarServicoIds(servicoIds) || validarHorarios(horarios);
  if (erro) return res.status(400).json({ erro });

  const profissional = await prisma.profissional.create({
    data: {
      nome: nome.trim(),
      especialidade,
      servicos: { create: criarServicos(servicoIds) },
      horarios: { create: criarHorarios(horarios) },
    },
    include: INCLUIR,
  });
  res.status(201).json(formatar(profissional));
}

// PUT /profissionais/:id  (admin)
// Se servicoIds ou horarios forem enviados, a lista antiga é substituída pela nova.
async function atualizar(req, res) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ erro: 'Id inválido' });

  const { nome, especialidade, ativo, servicoIds, horarios } = req.body;
  const data = {};

  if (nome !== undefined) {
    if (typeof nome !== 'string' || !nome.trim()) {
      return res.status(400).json({ erro: 'Nome inválido' });
    }
    data.nome = nome.trim();
  }
  if (especialidade !== undefined) data.especialidade = especialidade;
  if (ativo !== undefined) data.ativo = Boolean(ativo);

  if (servicoIds !== undefined) {
    const erro = validarServicoIds(servicoIds);
    if (erro) return res.status(400).json({ erro });
    data.servicos = { deleteMany: {}, create: criarServicos(servicoIds) };
  }
  if (horarios !== undefined) {
    const erro = validarHorarios(horarios);
    if (erro) return res.status(400).json({ erro });
    data.horarios = { deleteMany: {}, create: criarHorarios(horarios) };
  }

  if (Object.keys(data).length === 0) {
    return res.status(400).json({ erro: 'Nenhum campo para atualizar' });
  }

  const profissional = await prisma.profissional.update({ where: { id }, data, include: INCLUIR });
  res.json(formatar(profissional));
}

// DELETE /profissionais/:id  (admin)
// Quem já tem agendamentos é apenas desativado, para não perder o histórico.
async function excluir(req, res) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ erro: 'Id inválido' });

  const emUso = await prisma.agendamento.count({ where: { profissionalId: id } });
  if (emUso > 0) {
    await prisma.profissional.update({ where: { id }, data: { ativo: false } });
    return res.json({ mensagem: 'O profissional possui agendamentos e foi desativado em vez de excluído' });
  }

  await prisma.profissional.delete({ where: { id } });
  res.json({ mensagem: 'Profissional excluído' });
}

// GET /profissionais/:id/horarios-disponiveis?data=2026-12-15&servico_id=3  (público)
async function horariosDisponiveis(req, res) {
  const id = parseId(req.params.id);
  const servicoId = parseId(req.query.servico_id);
  const { data } = req.query;

  if (!id || !servicoId || !dataValida(data)) {
    return res.status(400).json({ erro: 'Informe servico_id e data no formato AAAA-MM-DD' });
  }

  const servico = await prisma.servico.findUnique({ where: { id: servicoId } });
  if (!servico || !servico.ativo) return res.status(404).json({ erro: 'Serviço não encontrado' });

  const vinculo = await prisma.profissionalServico.findUnique({
    where: { profissionalId_servicoId: { profissionalId: id, servicoId } },
    include: { profissional: true },
  });
  if (!vinculo || !vinculo.profissional.ativo) {
    return res.status(404).json({ erro: 'Profissional não encontrado ou não realiza este serviço' });
  }

  const horarios = await calcularHorariosLivres({
    profissionalId: id,
    dataStr: data,
    duracaoMin: servico.duracaoMin,
  });

  res.json({ data, profissionalId: id, servicoId, duracaoMin: servico.duracaoMin, horarios });
}

module.exports = { listar, buscar, criar, atualizar, excluir, horariosDisponiveis };