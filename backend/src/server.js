require('dotenv').config();
if (!process.env.JWT_SECRET) {
  throw new Error('Defina JWT_SECRET no ambiente');
}
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const servicosRoutes = require('./routes/servicos');
const profissionaisRoutes = require('./routes/profissionais');
const agendamentosRoutes = require('./routes/agendamentos');
const clientesRoutes = require('./routes/clientes');

const app = express();

const origensPermitidas = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || origensPermitidas.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origem não permitida pelo CORS'));
    },
  })
);
app.use(express.json());
app.use((req, res, next) => { req.body = req.body || {}; next(); });

app.get('/', (req, res) => {
  res.json({ mensagem: 'API do salão funcionando' });
});

app.use('/auth', authRoutes);
app.use('/servicos', servicosRoutes);
app.use('/profissionais', profissionaisRoutes);
app.use('/agendamentos', agendamentosRoutes);
app.use('/clientes', clientesRoutes);

app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 'P2002') {
    return res.status(409).json({ erro: 'Registro duplicado no banco de dados' });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ erro: 'Registro não encontrado' });
  }
  res.status(500).json({ erro: 'Erro interno do servidor' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));