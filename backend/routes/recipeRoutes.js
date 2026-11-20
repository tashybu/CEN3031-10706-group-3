import express from 'express';
import { searchRecipes, getUser_AllRecipes, addRecipe } from '../controllers/recipeController.js'; // Note the .js extension
import { authenticate } from '../controllers/authController.js';

const recipeRouter = express.Router();

recipeRouter.use(authenticate)
recipeRouter.get('/search', searchRecipes);
recipeRouter.get('/allUserRecipes', getUser_AllRecipes);
recipeRouter.post('/addRecipe', addRecipe)

export default recipeRouter;