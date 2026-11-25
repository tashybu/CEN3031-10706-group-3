import express from 'express';
import jwt from 'jsonwebtoken';
import { addNew_Folder, getUser_Folders, getFolder_Recipes } from '../controllers/folderController.js'; // Note the .js extension

const folderRouter = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;

function authenticate(req, res, next) {
	const header = req.headers.authorization;
	const token = header && header.split(' ')[1];
	if (!token) return res.sendStatus(401);

	jwt.verify(token, JWT_SECRET, (err, payload) => {
		if (err) return res.sendStatus(403);
		req.user = payload;
		next();
	});
}

folderRouter.post('/', addNew_Folder, authenticate); // add ,authenticate , as a second paramether for TOKEN verification may need to use expo-secure-store later. 

folderRouter.get('/getUserFolders', authenticate, getUser_Folders); // same here

folderRouter.get('/getUserFolderRecipes', getFolder_Recipes); 
export default folderRouter;
