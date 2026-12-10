// Cria um administrador e alguns serviços de exemplo.
// Execute com: node prisma/seed.js
require('dotenv').config();
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  await prisma.usuario.upsert({
    where: { email: 'admin@salao.com' },
    update: {},
    create: {
      nome: 'Administrador',
      email: 'admin@salao.com',
      senhaHash: await bcrypt.hash('admin123', 10),
      perfil: 'ADMIN',
    },
  });

  const servicos = [
    { nome: 'Corte feminino', descricao: 'Corte com lavagem e finalização', duracaoMin: 60, preco: 90 },
    { nome: 'Corte masculino', descricao: 'Corte tradicional ou degradê', duracaoMin: 40, preco: 55 },
    { nome: 'Coloração', descricao: 'Coloração completa com hidratação', duracaoMin: 120, preco: 180 },
    { nome: 'Manicure', descricao: 'Cuidado completo das unhas das mãos', duracaoMin: 45, preco: 40 },
  ];

  const existentes = await prisma.servico.count();
  if (existentes === 0) {
    await prisma.servico.createMany({ data: servicos });
  }
}

main()
  .then(() => console.log('Seed concluído'))
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());