const prisma = require('../lib/prisma');
const {
  HORA,
  paraData,
  dataValida,
  calcularHorariosLivres,
} = require('../lib/agenda');

const STATUS_VALIDOS = ['AGENDADO', 'CONFIRMADO', 'CANCELADO', 'CONCLUIDO'];

async function listarHorariosDisponiveis(req, res, next) {
  try {
    const profissionalId = Number(req.query.profissionalId);
    const servicoId = Number(req.query.servicoId);
    const dataStr = String(req.query.data || '');

    if (!Number.isInteger(profissionalId) || profissionalId <= 0) {
      return res.status(400).json({ erro: 'profissionalId inválido.' });
    }
    if (!Number.isInteger(servicoId) || servicoId <= 0) {
      return res.status(400).json({ erro: 'servicoId inválido.' });
    }
    if (!dataValida(dataStr)) {
      return res.status(400).json({ erro: 'Data inválida. Use AAAA-MM-DD.' });
    }

    const servico = await prisma.servico.findUnique({ where: { id: servicoId } });
    if (!servico || !servico.ativo) {
      return res.status(404).json({ erro: 'Serviço não encontrado ou inativo.' });
    }

    const horarios = await calcularHorariosLivres({
      profissionalId,
      dataStr,
      duracaoMin: servico.duracaoMin,
    });

    return res.status(200).json({ data: dataStr, horarios });
  } catch (err) {
    next(err);
  }
}

async function listarAgendamentos(req, res, next) {
  try {
    const { profissionalId, status, data } = req.query;
    const where = {};

    if (req.usuario.perfil !== 'ADMIN') {
      where.clienteId = req.usuario.id;
    } else if (req.query.clienteId) {
      where.clienteId = Number(req.query.clienteId);
    }

    if (profissionalId) where.profissionalId = Number(profissionalId);
    if (status && STATUS_VALIDOS.includes(String(status))) {
      where.status = String(status);
    }
    if (data && dataValida(String(data))) {
      const inicioDia = paraData(String(data), '00:00');
      const fimDia = new Date(inicioDia.getTime() + 24 * 60 * 60 * 1000);
      where.inicio = { gte: inicioDia, lt: fimDia };
    }

    const agendamentos = await prisma.agendamento.findMany({
      where,
      include: {
        cliente: {
          select: { id: true, nome: true, email: true, telefone: true },
        },
        profissional: true,
        servico: true,
      },
      orderBy: { inicio: 'asc' },
    });

    return res.status(200).json(agendamentos);
  } catch (err) {
    next(err);
  }
}

async function obterAgendamento(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }

    const agendamento = await prisma.agendamento.findUnique({
      where: { id },
      include: {
        cliente: {
          select: { id: true, nome: true, email: true, telefone: true },
        },
        profissional: true,
        servico: true,
      },
    });

    if (!agendamento) {
      return res.status(404).json({ erro: 'Agendamento não encontrado.' });
    }

    if (req.usuario.perfil !== 'ADMIN' && agendamento.clienteId !== req.usuario.id) {
      return res.status(403).json({ erro: 'Acesso negado.' });
    }

    return res.status(200).json(agendamento);
  } catch (err) {
    next(err);
  }
}

async function criarAgendamento(req, res, next) {
  try {
    const { profissionalId, servicoId, data, hora, observacoes } = req.body;
    const clienteId =
      req.usuario.perfil === 'ADMIN' && req.body.clienteId
        ? Number(req.body.clienteId)
        : req.usuario.id;

    if (!profissionalId || !servicoId || !data || !hora) {
      return res.status(400).json({
        erro: 'profissionalId, servicoId, data e hora são obrigatórios.',
      });
    }

    if (!dataValida(String(data)) || !HORA.test(String(hora))) {
      return res.status(400).json({
        erro: 'Formato inválido. Use data AAAA-MM-DD e hora HH:MM.',
      });
    }

    const [cliente, profissional, servico] = await Promise.all([
      prisma.usuario.findUnique({ where: { id: Number(clienteId) } }),
      prisma.profissional.findUnique({ where: { id: Number(profissionalId) } }),
      prisma.servico.findUnique({ where: { id: Number(servicoId) } }),
    ]);

    if (!cliente) return res.status(404).json({ erro: 'Cliente não encontrado.' });
    if (!profissional || !profissional.ativo) {
      return res.status(404).json({ erro: 'Profissional não encontrado ou inativo.' });
    }
    if (!servico || !servico.ativo) {
      return res.status(404).json({ erro: 'Serviço não encontrado ou inativo.' });
    }

    const vinculo = await prisma.profissionalServico.findUnique({
      where: {
        profissionalId_servicoId: {
          profissionalId: Number(profissionalId),
          servicoId: Number(servicoId),
        },
      },
    });

    if (!vinculo) {
      return res.status(400).json({
        erro: 'Este profissional não realiza o serviço selecionado.',
      });
    }

    const horariosLivres = await calcularHorariosLivres({
      profissionalId: Number(profissionalId),
      dataStr: String(data),
      duracaoMin: servico.duracaoMin,
    });

    if (!horariosLivres.includes(String(hora))) {
      return res.status(409).json({
        erro: 'Horário indisponível para este profissional e serviço.',
      });
    }

    const inicio = paraData(String(data), String(hora));
    const fim = new Date(inicio.getTime() + servico.duracaoMin * 60 * 1000);

    const agendamento = await prisma.agendamento.create({
      data: {
        clienteId: Number(clienteId),
        profissionalId: Number(profissionalId),
        servicoId: Number(servicoId),
        inicio,
        fim,
        status: 'AGENDADO',
        observacoes: observacoes ? String(observacoes).trim() : null,
      },
      include: {
        cliente: {
          select: { id: true, nome: true, email: true, telefone: true },
        },
        profissional: true,
        servico: true,
      },
    });

    return res.status(201).json(agendamento);
  } catch (err) {
    next(err);
  }
}

async function atualizarAgendamento(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }

    const existente = await prisma.agendamento.findUnique({
      where: { id },
      include: { servico: true },
    });

    if (!existente) {
      return res.status(404).json({ erro: 'Agendamento não encontrado.' });
    }

    if (req.usuario.perfil !== 'ADMIN' && existente.clienteId !== req.usuario.id) {
      return res.status(403).json({ erro: 'Acesso negado.' });
    }

    const { status, observacoes } = req.body;

    if (status && !STATUS_VALIDOS.includes(String(status))) {
      return res.status(400).json({ erro: 'Status inválido.' });
    }

    if (
      req.usuario.perfil !== 'ADMIN' &&
      status &&
      status !== 'CANCELADO'
    ) {
      return res.status(403).json({
        erro: 'Clientes só podem cancelar seus próprios agendamentos.',
      });
    }
    if (existente.status === 'CANCELADO' && status && status !== 'CANCELADO') {
      return res.status(400).json({
        erro: 'Não é possível alterar o status de um agendamento cancelado.',
      });
    }

    const atualizado = await prisma.agendamento.update({
      where: { id },
      data: {
        ...(status ? { status: String(status) } : {}),
        ...(observacoes !== undefined
          ? { observacoes: observacoes ? String(observacoes).trim() : null }
          : {}),
      },
      include: {
        cliente: {
          select: { id: true, nome: true, email: true, telefone: true },
        },
        profissional: true,
        servico: true,
      },
    });

    return res.status(200).json(atualizado);
  } catch (err) {
    next(err);
  }
}

async function excluirAgendamento(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }

    const existente = await prisma.agendamento.findUnique({ where: { id } });
    if (!existente) {
      return res.status(404).json({ erro: 'Agendamento não encontrado.' });
    }

    if (req.usuario.perfil !== 'ADMIN' && existente.clienteId !== req.usuario.id) {
      return res.status(403).json({ erro: 'Acesso negado.' });
    }

    await prisma.agendamento.delete({ where: { id } });
    return res.status(200).json({ mensagem: 'Agendamento excluído com sucesso.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listarHorariosDisponiveis,
  listarAgendamentos,
  obterAgendamento,
  criarAgendamento,
  atualizarAgendamento,
  excluirAgendamento,
};