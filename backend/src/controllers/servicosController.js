const prisma = require('../lib/prisma');
const { parseId } = require('../lib/util');

// Valida e converte os dados do body. Em "parcial" (PUT) só valida o que foi enviado.
function montarDados(body, parcial) {
  const data = {};

  if (!parcial || body.nome !== undefined) {
    if (typeof body.nome !== 'string' || !body.nome.trim()) return { erro: 'Nome é obrigatório' };
    data.nome = body.nome.trim();
  }

  if (body.descricao !== undefined) {
    data.descricao = body.descricao === null ? null : String(body.descricao);
  }

  if (!parcial || body.duracaoMin !== undefined) {
    const duracao = Number(body.duracaoMin);
    if (!Number.isInteger(duracao) || duracao <= 0) {
      return { erro: 'Duração deve ser um número inteiro de minutos, maior que zero' };
    }
    data.duracaoMin = duracao;
  }

  if (!parcial || body.preco !== undefined) {
    const preco = Number(body.preco);
    if (body.preco === '' || body.preco === null || !Number.isFinite(preco) || preco < 0) {
      return { erro: 'Preço inválido' };
    }
    data.preco = preco;
  }

  if (body.ativo !== undefined) data.ativo = Boolean(body.ativo);

  return { data };
}

// GET /servicos  (público) - só ativos; use ?todos=true para incluir os inativos
async function listar(req, res) {
  const where = req.query.todos === 'true' ? {} : { ativo: true };
  const servicos = await prisma.servico.findMany({ where, orderBy: { nome: 'asc' } });
  res.json(servicos);
}

// GET /servicos/:id  (público)
async function buscar(req, res) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ erro: 'Id inválido' });

  const servico = await prisma.servico.findUnique({ where: { id } });
  if (!servico) return res.status(404).json({ erro: 'Serviço não encontrado' });
  res.json(servico);
}

// POST /servicos  (admin)
async function criar(req, res) {
  const { erro, data } = montarDados(req.body, false);
  if (erro) return res.status(400).json({ erro });

  const servico = await prisma.servico.create({ data });
  res.status(201).json(servico);
}

// PUT /servicos/:id  (admin)
async function atualizar(req, res) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ erro: 'Id inválido' });

  const { erro, data } = montarDados(req.body, true);
  if (erro) return res.status(400).json({ erro });
  if (Object.keys(data).length === 0) {
    return res.status(400).json({ erro: 'Nenhum campo para atualizar' });
  }

  const servico = await prisma.servico.update({ where: { id }, data });
  res.json(servico);
}

// DELETE /servicos/:id  (admin)
// Serviço que já tem agendamentos não pode sumir do histórico: é apenas desativado.
async function excluir(req, res) {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ erro: 'Id inválido' });

  const emUso = await prisma.agendamento.count({ where: { servicoId: id } });
  if (emUso > 0) {
    await prisma.servico.update({ where: { id }, data: { ativo: false } });
    return res.json({ mensagem: 'O serviço possui agendamentos e foi desativado em vez de excluído' });
  }

  await prisma.servico.delete({ where: { id } });
  res.json({ mensagem: 'Serviço excluído' });
}

module.exports = { listar, buscar, criar, atualizar, excluir };