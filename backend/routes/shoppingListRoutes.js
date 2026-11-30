import express from 'express';
import { authenticate } from '../controllers/authController.js';
import {
    getShopping_List,
    addTo_ShoppingList,
    removeFrom_ShoppingList,
    clear_ShoppingList,
    getShoppingList_Ingredients
} from '../controllers/shoppingListController.js';

const shoppingListRouter = express.Router();

shoppingListRouter.use(authenticate);
shoppingListRouter.get('/', getShopping_List);
shoppingListRouter.get('/ingredients', getShoppingList_Ingredients);
shoppingListRouter.post('/', addTo_ShoppingList);
shoppingListRouter.delete('/:recipeId', removeFrom_ShoppingList);
shoppingListRouter.delete('/', clear_ShoppingList);

export default shoppingListRouter;
