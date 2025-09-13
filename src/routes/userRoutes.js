const express = require('express');
const { auth } = require('../middlewares/auth');
const { getMe } = require('../controllers/userController');

const router = express.Router();

router.get('/me', auth, getMe);

module.exports = router;


