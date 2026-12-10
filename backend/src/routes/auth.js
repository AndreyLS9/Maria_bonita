const express = require('express');
const { cadastrar, login, perfil } = require('../controllers/authController');
const { autenticar } = require('../middlewares/auth');

const router = express.Router();

router.post('/register', cadastrar);
router.post('/login', login);
router.get('/me', autenticar, perfil);

module.exports = router;