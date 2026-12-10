const express = require('express');
const {
  buscarCep,
  listarClientes,
  obterCliente,
  atualizarCliente,
  excluirCliente,
} = require('../controllers/clientesController');
const { autenticar, somenteAdmin } = require('../middlewares/auth');

const router = express.Router();

router.get('/cep/:cep', buscarCep);

router.use(autenticar);
router.get('/', somenteAdmin, listarClientes);
router.get('/:id', obterCliente);
router.put('/:id', atualizarCliente);
router.patch('/:id', atualizarCliente);
router.delete('/:id', somenteAdmin, excluirCliente);

module.exports = router;