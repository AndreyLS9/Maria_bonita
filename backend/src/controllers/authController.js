const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function gerarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, perfil: usuario.perfil },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

const SELECT_USUARIO = {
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
};

async function cadastrar(req, res, next) {
  try {
    const { nome, email, senha, telefone, cep, logradouro, bairro, cidade, uf } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ erro: 'Nome, e-mail e senha são obrigatórios.' });
    }
    if (String(senha).length < 6) {
      return res.status(400).json({ erro: 'A senha deve ter pelo menos 6 caracteres.' });
    }

    const emailNormalizado = String(email).trim().toLowerCase();
    const existente = await prisma.usuario.findUnique({
      where: { email: emailNormalizado },
    });

    if (existente) {
      return res.status(409).json({ erro: 'E-mail já cadastrado.' });
    }

    const senhaHash = await bcrypt.hash(String(senha), 10);

    const usuario = await prisma.usuario.create({
      data: {
        nome: String(nome).trim(),
        email: emailNormalizado,
        senhaHash,
        telefone: telefone ? String(telefone).trim() : null,
        perfil: 'CLIENTE',
        cep: cep ? String(cep).replace(/\D/g, '') : null,
        logradouro: logradouro ? String(logradouro).trim() : null,
        bairro: bairro ? String(bairro).trim() : null,
        cidade: cidade ? String(cidade).trim() : null,
        uf: uf ? String(uf).trim().toUpperCase() : null,
      },
      select: SELECT_USUARIO,
    });

    const token = gerarToken(usuario);
    return res.status(201).json({ token, usuario });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ erro: 'E-mail e senha são obrigatórios.' });
    }

    const emailNormalizado = String(email).trim().toLowerCase();
    const usuario = await prisma.usuario.findUnique({
      where: { email: emailNormalizado },
    });

    if (!usuario) {
      return res.status(401).json({ erro: 'Credenciais inválidas.' });
    }

    const senhaValida = await bcrypt.compare(String(senha), usuario.senhaHash);
    if (!senhaValida) {
      return res.status(401).json({ erro: 'Credenciais inválidas.' });
    }

    const token = gerarToken(usuario);
    const { senhaHash, ...usuarioSeguro } = usuario;

    return res.status(200).json({ token, usuario: usuarioSeguro });
  } catch (err) {
    next(err);
  }
}

async function perfil(req, res, next) {
  try {
    const usuario = await prisma.usuario.findUnique({
      where: { id: Number(req.usuario.id) },
      select: SELECT_USUARIO,
    });

    if (!usuario) {
      return res.status(404).json({ erro: 'Usuário não encontrado.' });
    }

    return res.status(200).json({ usuario });
  } catch (err) {
    next(err);
  }
}

module.exports = { cadastrar, login, perfil };