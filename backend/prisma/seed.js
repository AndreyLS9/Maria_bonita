// Cria o administrador, serviços, profissionais (com vínculos) e horários de trabalho de exemplo.
// Pode ser executado várias vezes: só cria o que ainda não existe.
// Execute com: npm run seed   (ou: node prisma/seed.js)
//
// Em produção, defina ADMIN_SENHA no ambiente para não usar a senha padrão.
require('dotenv').config();
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Dias da semana: 0 = domingo ... 6 = sábado
const SEG_SEX = [1, 2, 3, 4, 5];
const TER_SAB = [2, 3, 4, 5, 6];

// Gera um turno por dia da semana informado
function turnos(dias, horaInicio, horaFim) {
  return dias.map((diaSemana) => ({ diaSemana, horaInicio, horaFim }));
}

const SERVICOS = [
  { nome: 'Corte feminino', descricao: 'Corte com lavagem e finalização', duracaoMin: 60, preco: 90 },
  { nome: 'Corte masculino', descricao: 'Corte tradicional ou degradê', duracaoMin: 40, preco: 55 },
  { nome: 'Coloração', descricao: 'Coloração completa com hidratação', duracaoMin: 120, preco: 180 },
  { nome: 'Manicure', descricao: 'Cuidado completo das unhas das mãos', duracaoMin: 45, preco: 40 },
];

// Cada profissional tem pausa para o almoço (dois turnos por dia)
const PROFISSIONAIS = [
  {
    nome: 'Maria Souza',
    especialidade: 'Cabeleireira e colorista',
    servicos: ['Corte feminino', 'Coloração'],
    horarios: [...turnos(TER_SAB, '09:00', '12:00'), ...turnos(TER_SAB, '13:00', '18:00')],
  },
  {
    nome: 'João Pereira',
    especialidade: 'Barbeiro',
    servicos: ['Corte masculino'],
    horarios: [...turnos(SEG_SEX, '09:00', '12:00'), ...turnos(SEG_SEX, '14:00', '18:00')],
  },
  {
    nome: 'Camila Rocha',
    especialidade: 'Cabeleireira',
    servicos: ['Corte feminino', 'Corte masculino'],
    horarios: [...turnos([1, 3, 5], '10:00', '13:00'), ...turnos([1, 3, 5], '14:00', '19:00')],
  },
  {
    nome: 'Ana Lima',
    especialidade: 'Manicure e pedicure',
    servicos: ['Manicure'],
    horarios: [...turnos(TER_SAB, '09:00', '12:00'), ...turnos(TER_SAB, '13:00', '17:00')],
  },
];

async function main() {
  await prisma.usuario.upsert({
    where: { email: 'admin@salao.com' },
    update: {},
    create: {
      nome: 'Administrador',
      email: 'admin@salao.com',
      senhaHash: await bcrypt.hash(process.env.ADMIN_SENHA || 'admin123', 10),
      perfil: 'ADMIN',
    },
  });

  if ((await prisma.servico.count()) === 0) {
    await prisma.servico.createMany({ data: SERVICOS });
  }

  if ((await prisma.profissional.count()) === 0) {
    const servicos = await prisma.servico.findMany();
    const idPorNome = new Map(servicos.map((s) => [s.nome, s.id]));

    for (const p of PROFISSIONAIS) {
      await prisma.profissional.create({
        data: {
          nome: p.nome,
          especialidade: p.especialidade,
          servicos: { create: p.servicos.map((nome) => ({ servicoId: idPorNome.get(nome) })) },
          horarios: { create: p.horarios },
        },
      });
    }
  }
}

main()
  .then(() => console.log('Seed concluído'))
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
