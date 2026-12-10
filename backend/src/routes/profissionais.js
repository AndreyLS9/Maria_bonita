const router = require('express').Router();
const controller = require('../controllers/profissionaisController');
const { autenticar, somenteAdmin } = require('../middlewares/auth');

router.get('/', controller.listar);
router.get('/:id/horarios-disponiveis', controller.horariosDisponiveis);
router.get('/:id', controller.buscar);
router.post('/', autenticar, somenteAdmin, controller.criar);
router.put('/:id', autenticar, somenteAdmin, controller.atualizar);
router.delete('/:id', autenticar, somenteAdmin, controller.excluir);

module.exports = router;