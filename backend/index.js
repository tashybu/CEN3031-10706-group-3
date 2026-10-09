import express from 'express';
import { init } from './database.js';
import bcrypt from 'bcryptjs';

const app = express();
const PORT = 3000;

await init();

app.get('/signup', async (req, res) => {
	const { username, password } = req.body;

});

app.listen(PORT, () => {
	console.log(`Server running at http://localhost:${PORT}`); //
});

// bcrypt password hashing
const bcrypt = require('bcrypt');
const rounds = 10;

async function hash(password) {
	const hashed = await bcrypt.hash(password, rounds);
	return hashed;
}

async function verify(password, hash) {
	const isMatch = await bcrypt.compare(password, hash);
	return isMatch;
}
