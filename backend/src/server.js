require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ mensagem: 'API do salão funcionando' });
});

app.use('/auth', authRoutes);
// Próximas rotas (use autenticar / somenteAdmin conforme o caso):
// app.use('/servicos', require('./routes/servicos'));
// app.use('/profissionais', require('./routes/profissionais'));
// app.use('/agendamentos', require('./routes/agendamentos'));
// app.use('/clientes', require('./routes/clientes'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));