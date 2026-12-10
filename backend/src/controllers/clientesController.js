const prisma = require('../lib/prisma');

async function consultarViaCep(cepRaw) {
  const cepLimpo = String(cepRaw || '').replace(/\D/g, '');
  if (!/^\d{8}$/.test(cepLimpo)) {
    return { erro: 'CEP inválido. Informe 8 dígitos numéricos.' };
  }

  const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
  if (!resposta.ok) {
    return { erro: 'Erro ao consultar o serviço ViaCEP.' };
  }

  const dados = await resposta.json();
  if (dados.erro) {
    return { erro: 'CEP não encontrado no ViaCEP.' };
  }

  return {
    endereco: {
      cep: cepLimpo,
      logradouro: dados.logradouro || '',
      bairro: dados.bairro || '',
      cidade: dados.localidade || '',
      uf: dados.uf || '',
    },
  };
}

async function buscarCep(req, res, next) {
  try {
    const resultado = await consultarViaCep(req.params.cep);
    if (resultado.erro) {
      return res.status(400).json({ erro: resultado.erro });
    }
    return res.status(200).json(resultado.endereco);
  } catch (err) {
    next(err);
  }
}

async function listarClientes(req, res, next) {
  try {
    const clientes = await prisma.usuario.findMany({
      where: { perfil: 'CLIENTE' },
      orderBy: { id: 'asc' },
      select: {
        id: true,
        nome: true,
        email: true,
        telefone: true,
        perfil: true,
        cep: true,
        logradouro: true,
        bairro: true,
        cidade: true,
        uf: true,
        criadoEm: true,
      },
    });
    return res.status(200).json(clientes);
  } catch (err) {
    next(err);
  }
}

async function obterCliente(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }

    if (req.usuario.perfil !== 'ADMIN' && req.usuario.id !== id) {
      return res.status(403).json({ erro: 'Acesso negado.' });
    }

    const cliente = await prisma.usuario.findUnique({
      where: { id },
      select: {
        id: true,
        nome: true,
        email: true,
        telefone: true,
        perfil: true,
        cep: true,
        logradouro: true,
        bairro: true,
        cidade: true,
        uf: true,
        criadoEm: true,
      },
    });

    if (!cliente) {
      return res.status(404).json({ erro: 'Cliente não encontrado.' });
    }

    return res.status(200).json(cliente);
  } catch (err) {
    next(err);
  }
}

async function atualizarCliente(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }

    if (req.usuario.perfil !== 'ADMIN' && req.usuario.id !== id) {
      return res.status(403).json({ erro: 'Acesso negado.' });
    }

    const existente = await prisma.usuario.findUnique({ where: { id } });
    if (!existente) {
      return res.status(404).json({ erro: 'Cliente não encontrado.' });
    }

    const { nome, telefone, cep, logradouro, bairro, cidade, uf } = req.body;

    let dadosEndereco = {};
    if (cep !== undefined && cep !== null && String(cep).trim() !== '') {
      const viaCep = await consultarViaCep(cep);
      if (viaCep.erro) {
        return res.status(400).json({ erro: viaCep.erro });
      }
      dadosEndereco = {
        cep: viaCep.endereco.cep,
        logradouro: logradouro !== undefined ? logradouro : viaCep.endereco.logradouro,
        bairro: bairro !== undefined ? bairro : viaCep.endereco.bairro,
        cidade: cidade !== undefined ? cidade : viaCep.endereco.cidade,
        uf: uf !== undefined ? String(uf).toUpperCase() : viaCep.endereco.uf,
      };
    } else if (cep !== undefined) {
      dadosEndereco = {
        cep: null,
        logradouro: logradouro ?? null,
        bairro: bairro ?? null,
        cidade: cidade ?? null,
        uf: uf ? String(uf).toUpperCase() : null,
      };
    }

    const atualizado = await prisma.usuario.update({
      where: { id },
      data: {
        ...(nome !== undefined ? { nome: String(nome).trim() } : {}),
        ...(telefone !== undefined ? { telefone: telefone ? String(telefone).trim() : null } : {}),
        ...dadosEndereco,
      },
      select: {
        id: true,
        nome: true,
        email: true,
        telefone: true,
        perfil: true,
        cep: true,
        logradouro: true,
        bairro: true,
        cidade: true,
        uf: true,
        criadoEm: true,
      },
    });

    return res.status(200).json(atualizado);
  } catch (err) {
    next(err);
  }
}

async function excluirCliente(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }

    const existente = await prisma.usuario.findUnique({ where: { id } });
    if (!existente) {
      return res.status(404).json({ erro: 'Cliente não encontrado.' });
    }

    const totalAgendamentos = await prisma.agendamento.count({ where: { clienteId: id } });
    if (totalAgendamentos > 0) {
      return res.status(409).json({
        erro: 'Cliente possui agendamentos registrados e não pode ser excluído.',
      });
    }

    await prisma.usuario.delete({ where: { id } });
    return res.status(200).json({ mensagem: 'Cliente removido com sucesso.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  buscarCep,
  listarClientes,
  obterCliente,
  atualizarCliente,
  excluirCliente,
};