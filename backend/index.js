import express from 'express';
import { init } from './models/User.js';
import cors from 'cors';
import authRouter from './routes/authRoutes.js';
import folderRouter from './routes/folderRoutes.js';
import recipeRouter from './routes/recipeRoutes.js';

import 'dotenv/config';

const app = express();
const PORT = 3000;

const JWT_SECRET = process.env.JWT_SECRET;
// console.log("JWT_SECRET is:", JWT_SECRET); // Should print your secret

if (!JWT_SECRET) {
    throw new Error("FATAL ERROR: JWT_SECRET is not defined.");
}                                                                                                                               

app.use(cors());
app.use(express.json());

try {
    await init();
    console.log("Database initialized successfully.");
} catch (error) {
    console.error("Failed to initialize database:", error);
}
//app.use('/api/recipes', router);
app.use('/api/auth', authRouter);
app.use('/api/folder', folderRouter);
app.use('/api/recipes', recipeRouter);

app.listen(PORT, () => {
	console.log(`Server running at http://localhost:${PORT}`); //
});


// app.post('/signup', async (req, res) => {
// 	console.log(req.body);
// 	const { username, password } = req.body;
// 	const result = await findUser(username);

// 	if (result) {
// 		return res.status(409).json({ error: "Username is already taken" });
// 	}
// 	try {
// 		const hash = await bcrypt.hash(password, 10);
// 		await addUser(username, hash);
// 		console.log("user succesfully registered!"); 
// 		return res.sendStatus(200);    
// 	} catch (error) {
// 		return res.status(500).json({ error: "Failed to register user" });
// 	}
// });

// app.post('/login', async (req, res) => {
// 	const { username, password } = req.body;
// 	const result = await findUser(username);

// 	if (!result) {
// 		return res.status(401).json({ error: "Invalid username or password" });
// 	}

// 	const match = await verify(password, result.password)

// 	if (match) {
// 		console.log("correct username and password...");
// 		const userPayload = {
// 			id: result.user_id,
// 			username: username
// 		}
// 		const accessToken = jwt.sign(userPayload, JWT_SECRET, { expiresIn: '24h' });

// 		return res.json({ 
// 			token: accessToken,
// 			user_id: result.user_id,
// 		});
// 	}
// 	else { return res.status(401); } 
// });

// function authenticate(req, res, next) {
// 	const header = req.headers.authorization;
// 	const token = header && header.split(' ')[1];
// 	if (!token) return res.sendStatus(401);

// 	jwt.verify(token, JWT_SECRET, (err, payload) => {
// 		if (err) return res.sendStatus(403);
// 		req.user = payload;
// 		next();
// 	});
// }

// app.post('/folders', authenticate, (req, res) => {
// 	const { name, parentFolderId } = req.body;
// 	if (!name) return res.status(400).json({ error: 'Name is required' });

// 	const id = addFolder(name, req.user.id, parentFolderId ?? null);
// 	res.status(201).json({ id, name, parentFolderId: parentFolderId ?? null });
// });

// app.get('/folders', authenticate, (req, res) => {
// 	res.json(getFolders(req.user.id));
// });


// async function verify(password, hash) {
// 	const isMatch = await bcrypt.compare(password, hash);
// 	return isMatch;
// }

//////////////////////////////////////////////////////////////////////////////
// app.get('/userFolders', async (req, res) => {
//     // 1. Extracting user_id
//     const { user_id } = req.query;
	
// 	if (!user_id) {
//         return res.status(400).json({ error: "Missing user_id query parameter" });
//     }

// 	try {
//         const userFolders = await getUserFolders(user_id);
//         return res.json(userFolders);
//     } 
// 	catch (error) {
//         console.error(error);
//         return res.status(500).json({ error: "Internal server error" });
//     }
// });

// app.get('/userAllRecipes', async (req, res) => {
//     const { user_id } = req.query;
	
// 	if (!user_id) {
//         return res.status(400).json({ error: "Missing user_id query parameter" });
//     }

// 	try {
//         const allRecipes = await getUserAllRecipes(user_id);
//         return res.json(allRecipes);
//     } 
// 	catch (error) {
//         console.error(error);
//         return res.status(500).json({ error: "Internal server error" });
//     }
// });


// app.get('/userFolderRecipes', async (req, res) => {
//     const { folder_id } = req.query;
	
// 	if (!folder_id) {
//         return res.status(400).json({ error: "Missing user_id query parameter" });
//     }

// 	try {
//         const folderRecipes = await getFolderRecipes(folder_id);
//         return res.json(folderRecipes);
//     } 
// 	catch (error) {
//         console.error(error);
//         return res.status(500).json({ error: "Internal server error" });
//     }
// });


// app.post('/clearDatabase', async (req, res) => {
// 	const response = await clearDatabase();
// 	return res.json(response);
// });