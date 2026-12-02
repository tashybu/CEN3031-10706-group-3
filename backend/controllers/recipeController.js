import { search, getUserAllRecipes } from '../models/database.js';
import { addRecipeDB } from '../models/database.js';
import { getRecipe } from '../models/database.js';
import { updateRecipeDB, deleteRecipeDB } from '../models/database.js';
import { getRecipesSortedDescQuery } from '../models/database.js';
import { getRecipesSortedAscQuery } from '../models/database.js';


export const searchRecipes = async (req, res) => {
    console.log("🚨 HIT THE SEARCH RECIPES CONTROLLER!");
    try {
        const searchParams = {
            RecipeName: req.query.RecipeName || '',
            IncludedIng: Array.isArray(req.query.IncludedIng) ? req.query.IncludedIng : [req.query.IncludedIng].filter(Boolean),
            ExcludedIng: Array.isArray(req.query.ExcludedIng) ? req.query.ExcludedIng : [req.query.ExcludedIng].filter(Boolean),
            Difficulty: [0, 5],
            Labels: []
        };

        //console.log(searchParams);
        const recipes = await search(searchParams);
        return res.status(200).json(recipes);

    } catch (error) {
        // console.error(error);
        // return res.status(500).json({ error: "Failed to search recipes" });
        console.error("Search error:", error);
        return res.status(500).json({
            error: "Failed to search recipes",
            message: error instanceof Error ? error.message : String(error),
        });
    }
};


export const getUser_AllRecipes = async (req, res) => {
    try {
        const userId = req.query.user_id;

        const allRecipes = await getUserAllRecipes(userId);
        return res.json(allRecipes);
    } 
    catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal server error" });
    }
};


export const addRecipe = async (req, res) => {
    const recipeParams = {
        folderId: 1,
        userId: req.user.id,
        name: req.body.name || '',
        source: req.body.source || '',
        video: req.body.video || '',
        image: req.body.image || '',
        ingredients: Array.isArray(req.body.ingredients) ? req.body.ingredients : [req.body.ingredients].filter(Boolean),
        steps: JSON.stringify(req.body.steps),
        labels: [],
        isPrivate: 0
    }

    try {
        console.log("Expected ingredients:", recipeParams.ingredients.length);

        const recipeId = await addRecipeDB(recipeParams);

        console.log("INSERTION COMPLETE:", recipeId);

        return res.sendStatus(201);

    } catch (error) {
        console.error("INSERTION FAILED:", error);

        return res.sendStatus(500);
    }
}

export const updateRecipe = async (req, res) => {
    try {
        const recipeId = Number(req.params.id);
        const userId = req.user.id;

        if (!req.body.name || !Array.isArray(req.body.ingredients)
            || !Array.isArray(req.body.steps)) {
            return res.sendStatus(400);
        }

        const recipeParams = {
            name: req.body.name,
            source: req.body.source || '',
            video: req.body.video || '',
            image: req.body.image || '',
            steps: JSON.stringify(req.body.steps),
            ingredients: req.body.ingredients
        };

        const result = updateRecipeDB(
            recipeId,
            userId,
            recipeParams
        );

        if (result === 0) {
            return res.sendStatus(404);
        }

        return res.sendStatus(200);

    } catch (error) {
        console.error(error);
        return res.sendStatus(500);
    }
};

export const deleteRecipe = async (req, res) => {
    try {
        const recipeId = Number(req.params.id);
        const userId = req.user.id;

        const result = deleteRecipeDB(
            recipeId,
            userId,
            req.user.role
        );

        if (result === 0) {
            return res.sendStatus(404);
        }

        return res.sendStatus(200);

    } catch (error) {
        console.error(error);
        return res.sendStatus(500);
    }
};

export const getRecipeDetails = async (req, res) => {
    try {
        const recipeId = Number(req.params.id);

        if (!Number.isSafeInteger(recipeId) || recipeId <= 0) {
            return res.status(400).json({
                error: "Invalid recipe ID"
            });
        }

        const recipe = getRecipe(recipeId, req.user.id);

        if (!recipe) {
            return res.status(404).json({
                error: "Recipe not found"
            });
        }

        return res.status(200).json({
            ...recipe,
            canEdit: recipe.user_id === req.user.id,
            canDelete: recipe.user_id === req.user.id
                || req.user.role === 'admin'
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Failed to retrieve recipe"
        });
    }
};

export function sortUserRecipesByDifficulty(req, res) {
  try {
    console.log('sort req.user:', req.user);
    const userId = req.user?.user_id ?? req.user?.id;
    console.log('sort userId:', userId, 'order:', req.query.order);

    if (userId == null) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const order = req.query.order === 'desc' ? 'desc' : 'asc';
    const query =
      order === 'desc' ? getRecipesSortedDescQuery : getRecipesSortedAscQuery;

    const recipes = query.all(userId);
    console.log('sorted recipes count:', recipes.length);
    return res.json(recipes);
    
  } catch (err) {
    console.error('Error sorting recipes by difficulty:', err);
    return res.status(500).json({ error: 'Failed to sort recipes' });
  }

}