import express from 'express';
import { searchRecipes, getUser_AllRecipes, addRecipe, getRecipeDetails } from '../controllers/recipeController.js'; // Note the .js extension
import { searchRecipes, getUser_AllRecipes, addRecipe, getRecipeDetails } from '../controllers/recipeController.js'; // Note the .js extension
import { authenticate } from '../controllers/authController.js';
import { updateRecipe, deleteRecipe } from '../controllers/recipeController.js';

const recipeRouter = express.Router();

recipeRouter.use(authenticate)
recipeRouter.get('/search', searchRecipes);
recipeRouter.get('/allUserRecipes', getUser_AllRecipes);
recipeRouter.post('/addRecipe', addRecipe)
recipeRouter.put('/recipe/:id', updateRecipe);
recipeRouter.delete('/recipe/:id', deleteRecipe);
recipeRouter.get('/recipe/:id', getRecipeDetails);

export default recipeRouter;