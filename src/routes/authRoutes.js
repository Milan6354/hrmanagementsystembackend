const express = require('express');
const { signIn, signUp, signOut } = require('../controllers/authController');
const { auth } = require('../middlewares/auth');

const router = express.Router();

router.post('/signin', signIn);
router.post('/signup', signUp); // for initial user creation
router.post('/signout', auth, signOut);

module.exports = router;


