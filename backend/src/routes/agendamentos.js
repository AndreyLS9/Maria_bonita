const express = require('express');
const {
  listarHorariosDisponiveis,
  listarAgendamentos,
  obterAgendamento,
  criarAgendamento,
  atualizarAgendamento,
  excluirAgendamento,
} = require('../controllers/agendamentosController');
const { autenticar } = require('../middlewares/auth');

const router = express.Router();

router.use(autenticar);

router.get('/disponibilidade', listarHorariosDisponiveis);
router.get('/', listarAgendamentos);
router.get('/:id', obterAgendamento);
router.post('/', criarAgendamento);
router.put('/:id', atualizarAgendamento);
router.patch('/:id', atualizarAgendamento);
router.delete('/:id', excluirAgendamento);

module.exports = router;