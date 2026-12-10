const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');
const { autenticar } = require('../middlewares/auth');

const router = express.Router();

function gerarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, perfil: usuario.perfil },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// Remove o hash da senha antes de devolver o usuário
function limparUsuario(usuario) {
  const { senhaHash, ...dados } = usuario;
  return dados;
}

// POST /auth/register - sempre cria um usuário com perfil CLIENTE
router.post('/register', async (req, res) => {
  try {
    const { nome, email, senha, telefone, cep, logradouro, bairro, cidade, uf } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ erro: 'Nome, e-mail e senha são obrigatórios' });
    }
    if (senha.length < 6) {
      return res.status(400).json({ erro: 'A senha deve ter pelo menos 6 caracteres' });
    }

    const emailNormalizado = email.trim().toLowerCase();
    const existente = await prisma.usuario.findUnique({ where: { email: emailNormalizado } });
    if (existente) {
      return res.status(409).json({ erro: 'E-mail já cadastrado' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const usuario = await prisma.usuario.create({
      data: { nome, email: emailNormalizado, senhaHash, telefone, cep, logradouro, bairro, cidade, uf },
    });

    res.status(201).json({ usuario: limparUsuario(usuario), token: gerarToken(usuario) });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao cadastrar usuário' });
  }
});

// POST /auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ erro: 'E-mail e senha são obrigatórios' });
    }

    const usuario = await prisma.usuario.findUnique({ where: { email: email.trim().toLowerCase() } });
    const senhaCorreta = usuario && (await bcrypt.compare(senha, usuario.senhaHash));

    if (!senhaCorreta) {
      return res.status(401).json({ erro: 'E-mail ou senha incorretos' });
    }

    res.json({ usuario: limparUsuario(usuario), token: gerarToken(usuario) });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao fazer login' });
  }
});

// GET /auth/me - dados do usuário logado
router.get('/me', autenticar, async (req, res) => {
  const usuario = await prisma.usuario.findUnique({ where: { id: req.usuario.id } });
  if (!usuario) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }
  res.json(limparUsuario(usuario));
});

module.exports = router;