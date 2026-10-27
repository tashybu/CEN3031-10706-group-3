import express from 'express';
import { init, findUser, addUser } from './database.js';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import recipeRoutes from './recipesearch.js';

const app = express();
const PORT = 3000;
dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET;

app.use(cors());
app.use(express.json());

await init();

app.use('/api/recipes', recipeRoutes);

app.post('/signup', async (req, res) => {
	console.log(req.body);
	const { username, password } = req.body;
	const result = await findUser(username);
	
	if(result){
		return res.sendStatus(204);
	}
	bcrypt.hash(password, 10, function(error, hash){addUser(username, hash)});
	return res.sendStatus(200);
});

app.post('/login', async (req, res) => {
	const { username, password } = req.body;
	const result = await findUser(username);
	const match = await verify(password, result.password)

	if(match){
		const userPayload = {
			id: result.user_id,
			username: username
		}
		const accessToken = jwt.sign(userPayload, JWT_SECRET, { expiresIn: '24h' });

		return res.json({token: accessToken});
	}
	else{return res.status(401);}
});

app.listen(PORT, () => {
	console.log(`Server running at http://localhost:${PORT}`); //
});

async function verify(password, hash) {
	const isMatch = await bcrypt.compare(password, hash);
	return isMatch;
}
