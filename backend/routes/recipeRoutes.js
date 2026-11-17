import express from 'express';
import { searchRecipes, getUser_AllRecipes } from '../controllers/recipeController.js'; // Note the .js extension

const recipeRouter = express.Router();

recipeRouter.get('/search', searchRecipes);

recipeRouter.get('/allUserRecipes', getUser_AllRecipes);

export default recipeRouter;