import {
    getRecipe,
    addToShoppingList,
    removeFromShoppingList,
    getShoppingListRecipes,
    clearShoppingList,
    getShoppingListIngredients
} from '../models/database.js';

function parseRecipeId(value) {
    const recipeId = Number(value);
    return Number.isSafeInteger(recipeId) && recipeId > 0 ? recipeId : null;
}

export const getShopping_List = async (req, res) => {
    try {
        const userId = req.user.id;
        const recipes = getShoppingListRecipes(userId);
        return res.json(recipes);
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to get shopping list" });
    }
};

export const addTo_ShoppingList = async (req, res) => {
    try {
        const userId = req.user.id;
        const recipeId = parseRecipeId(req.body?.recipeId);

        if (!recipeId) {
            return res.status(400).json({ error: "Invalid recipe ID" });
        }

        // Only allow recipes the user can see (their own, or public ones)
        if (!getRecipe(recipeId, userId)) {
            return res.status(404).json({ error: "Recipe not found" });
        }

        const added = addToShoppingList(userId, recipeId);
        return res.status(added ? 201 : 200).json({ recipeId });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to add recipe to shopping list" });
    }
};

export const removeFrom_ShoppingList = async (req, res) => {
    try {
        const userId = req.user.id;
        const recipeId = parseRecipeId(req.params.recipeId);

        if (!recipeId) {
            return res.status(400).json({ error: "Invalid recipe ID" });
        }

        const removed = removeFromShoppingList(userId, recipeId);
        if (removed === 0) {
            return res.status(404).json({ error: "Recipe not on shopping list" });
        }

        return res.status(200).json({ recipeId });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to remove recipe from shopping list" });
    }
};

export const clear_ShoppingList = async (req, res) => {
    try {
        const userId = req.user.id;
        const removed = clearShoppingList(userId);
        return res.status(200).json({ removed });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to clear shopping list" });
    }
};

export const getShoppingList_Ingredients = async (req, res) => {
    try {
        const userId = req.user.id;
        const ingredients = getShoppingListIngredients(userId);
        return res.json(ingredients);
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Failed to get shopping list ingredients" });
    }
};
