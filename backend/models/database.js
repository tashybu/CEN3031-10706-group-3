import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';

const LIBRARY_USER_ID = 5;
const db = new Database('database.db', { verbose: console.log });
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        user_id INTEGER PRIMARY KEY,
        username TEXT UNIQUE,
        password TEXT,
        role TEXT NOT NULL DEFAULT 'member'
            CHECK (role IN ('member', 'admin'))
    );

    CREATE TABLE IF NOT EXISTS folders (
        folder_id INTEGER PRIMARY KEY,
        parent_folder_id INTEGER,
        user_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        FOREIGN KEY (parent_folder_id) REFERENCES folders(folder_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS recipes (
        recipe_id INTEGER PRIMARY KEY,
        folder_id INTEGER,
        user_id INTEGER NOT NULL,
        name TEXT,
        difficulty INTEGER,
        steps TEXT,
        source TEXT,
        video TEXT,
        image BLOB,
        isPrivate INTEGER,

        FOREIGN KEY (folder_id) REFERENCES folders(folder_id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS recipe_ingredients (
        recipe_id INTEGER,
        ingredient_name TEXT,
        ingredient_id INTEGER PRIMARY KEY,
        ingredient_amount REAL,
        ingredient_unit TEXT,
        optional INTEGER,

        FOREIGN KEY (recipe_id) REFERENCES recipes(recipe_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS recipe_labels (
        recipe_id INTEGER,
        label_id INTEGER PRIMARY KEY,
        label_content TEXT,

        FOREIGN KEY (recipe_id) REFERENCES recipes(recipe_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS shopping_list (
        user_id INTEGER NOT NULL,
        recipe_id INTEGER NOT NULL,

        PRIMARY KEY (user_id, recipe_id),
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        FOREIGN KEY (recipe_id) REFERENCES recipes(recipe_id) ON DELETE CASCADE
    );
`);

/*
// Object returned from user search
const searchParams = {
    IncludedIng = [],
    ExcludedIng = [],
    RecipeName = "",
    Difficulty = [0, 5],
    Labels = []
}
*/

// const getIngredientsQuery = db.prepare(`
//     SELECT ingredient_id, ingredient_amount, ingredient_unit
//     FROM recipe_ingredients
//     WHERE recipe_id = ?
// `);
// async function getRecipeIngredients(recipe_id) {
//     const ingredients = getIngredientsQuery.all(recipe_id);
//     return ingredients;
// }

// const getLabelsQuery = db.prepare(`
//     SELECT label_id, label_content
//     FROM recipe_labels
//     WHERE recipe_id = ?
// `);
// async function getRecipeLabels(recipe_id) {
//     const labels = getLabelsQuery.all(recipe_id);
//     return labels;
// }


// const getRecipeQuery = db.prepare(`
//     SELECT *
//     FROM recipes
//     WHERE recipe_id = ?
// `);
// async function getRecipe(recipe_id) {
//     const ingredients = getRecipeIngredients(recipe_id);
//     const labels = getRecipeLabels(recipe_id);
//     const recipe = getRecipeQuery.all(recipe_id);

//     return { ingredients, labels, recipe };
// }


const findUserQuery = db.prepare(`
    SELECT *
    FROM users
    WHERE username = ?
`);
export async function findUser(username) {
    return findUserQuery.get(username);
}


const addUserQuery = db.prepare(`
    INSERT INTO users (username, password, role)
    VALUES (?, ?, ?)
`);
export async function addUser(username, hashedPassword, role = 'member') {
    const info = addUserQuery.run(username, hashedPassword, role);
    return info.lastInsertRowid;
}







const addFolderQuery = db.prepare(`
    INSERT INTO folders (name, user_id, parent_folder_id)
    VALUES (?, ?, ?)
`);
export function addFolder(name, userId, parentFolderId = null) {
    return addFolderQuery.run(name, userId, parentFolderId).lastInsertRowid;
}


const getFolderQuery = db.prepare(`
    SELECT folder_id, name, parent_folder_id
    FROM folders
    WHERE user_id = ?
`);
export function getFolders(userId) {
    return getFolderQuery.all(userId);
}

export function getRecipe(recipeId, userId) {
    const recipe = db.prepare(`
        SELECT * FROM recipes
        WHERE recipe_id = ?
        AND (user_id = ? OR isPrivate = 0)
    `).get(recipeId, userId);

    if (!recipe) return null;

    const ingredients = db.prepare(`
        SELECT * FROM recipe_ingredients
        WHERE recipe_id = ?
    `).all(recipeId);

    const labels = db.prepare(`
        SELECT * FROM recipe_labels
        WHERE recipe_id = ?
    `).all(recipeId);

    return {
        ...recipe,
        ingredients,
        labels
    };
}

export async function search(searchParams) {
    /*
    // Placeholders for handling user input
    const incl = searchParams.IncludedIng.map(() => '?').join(', ');
    const excl = searchParams.ExcludedIng.map(() => '?').join(', ');
    const labels = searchParams.Labels.map(() => '?').join(', ');
    */
    console.log(db.prepare("SELECT * FROM recipes").all());
    console.log(searchParams)
    
    const incl = searchParams.IncludedIng.length
        ? searchParams.IncludedIng.map(() => '?').join(', ')
        : 'NULL';

    const excl = searchParams.ExcludedIng.length
        ? searchParams.ExcludedIng.map(() => '?').join(', ')
        : 'NULL';

    const labels = searchParams.Labels.length
        ? searchParams.Labels.map(() => '?').join(', ')
        : 'NULL';


    const inclSize = searchParams.IncludedIng.length;
    //const exclSize = searchParams.ExcludedIng.length;
    const labelsSize = searchParams.Labels.length;

    const query = `
        SELECT r.recipe_id, r.name, r.difficulty
        FROM recipes r
        WHERE r.name LIKE ?
        AND (r.difficulty BETWEEN ? AND ?
            OR r.difficulty IS NULL)

        AND NOT EXISTS(
        SELECT 1 FROM recipe_ingredients excl
        WHERE excl.recipe_id = r.recipe_id
        AND excl.ingredient_name LIKE ?
        )

        AND(
        SELECT COUNT(DISTINCT incl.ingredient_name)
        FROM recipe_ingredients incl
        WHERE incl.recipe_id = r.recipe_id
        AND incl.ingredient_name LIKE ?
        ) >= (${inclSize})

        AND(
        SELECT COUNT(DISTINCT label.label_content)
        FROM recipe_labels label
        WHERE label.recipe_id = r.recipe_id
        AND label.label_content IN (${labels})
        ) = (${labelsSize})
    `;

    const params = [
        `%${searchParams.RecipeName}%`,
        searchParams.Difficulty[0],
        searchParams.Difficulty[1],
        searchParams.ExcludedIng.length ? `%${searchParams.ExcludedIng[0].trim()}%` : null,
        searchParams.IncludedIng.length ? `%${searchParams.IncludedIng[0].trim()}%` : null,
        ...searchParams.Labels
    ];

    const results = db.prepare(query).all(...params);

    return results;
}

const addRecipeQuery = db.prepare(`
    INSERT INTO recipes (folder_id, user_id, name, difficulty, steps, source, video, image, isPrivate)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const addIngredientsQuery = db.prepare(`
    INSERT INTO recipe_ingredients (recipe_id, ingredient_name, ingredient_amount, ingredient_unit, optional)
    VALUES (?, ?, ?, ?, ?)
`);

const addLabelsQuery = db.prepare(`
    INSERT INTO recipe_labels (recipe_id, label_content)
    VALUES (?, ?)
`);

export async function addRecipeDB(recipeParams)
{
    const info = await addRecipeQuery.run(recipeParams.folderId, recipeParams.userId, recipeParams.name, recipeParams.difficulty, recipeParams.steps, recipeParams.source, recipeParams.video, recipeParams.image, recipeParams.isPrivate)
    const recipeID = info.lastInsertRowid;

    console.log("Ingredient count:", recipeParams.ingredients.length);
    console.log("Ingredients received:", recipeParams.ingredients);

    for(const ing of recipeParams.ingredients){{
        await addIngredientsQuery.run(recipeID, ing.name, ing.amount, ing.unit, ing.optional);
    }}

    console.log("Ingredient insertion completed");
    
    for(const lbl of recipeParams.labels){
        await addLabelsQuery.run(recipeID, lbl)
    }

    return recipeID;
}

export function deleteRecipeDB(recipeId, userId, role) {
    const result = db.prepare(`
        DELETE FROM recipes
        WHERE recipe_id = ?
        AND (user_id = ? OR ? = 'admin')
    `).run(recipeId, userId, role);

    return result.changes;
}

export function updateRecipeDB(recipeId, userId, recipeParams) {
    const update = db.transaction(() => {
        const result = db.prepare(`
            UPDATE recipes
            SET name = ?,
                source = ?,
                video = ?,
                image = ?,
                steps = ?
            WHERE recipe_id = ?
            AND user_id = ?
        `).run(
            recipeParams.name,
            recipeParams.source,
            recipeParams.video,
            recipeParams.image,
            recipeParams.steps,
            recipeId,
            userId
        );

        if (result.changes === 0) {
            return 0;
        }

        db.prepare(`
            DELETE FROM recipe_ingredients
            WHERE recipe_id = ?
        `).run(recipeId);

        for (const ing of recipeParams.ingredients) {
            addIngredientsQuery.run(
                recipeId,
                ing.name,
                ing.amount,
                ing.unit,
                ing.optional
            );
        }

        return result.changes;
    });

    return update();
}


const getUserFoldersQuery = db.prepare(`
    SELECT name, folder_id FROM folders WHERE user_id = ?
`)
export function getUserFolders(userId) {
    return getUserFoldersQuery.all(userId);
}

const getUserAllRecipesquery = db.prepare(`
    SELECT name, recipe_id
    FROM recipes
    WHERE user_id = ?
    OR user_id = ?
    ORDER BY name
`);

export function getUserAllRecipes(userId) {
    return getUserAllRecipesquery.all(
        userId,
        LIBRARY_USER_ID
    );
}

const getFolderRecipesquery = db.prepare(`
    SELECT name, recipe_id FROM recipes WHERE folder_id = ?
`)
export function getFolderRecipes(folderId) {
    return getFolderRecipesquery.all(folderId);
}

////////////////////////////////////////////////////////////////////////////////////////////////////////
// Shopping list

const addToShoppingListQuery = db.prepare(`
    INSERT OR IGNORE INTO shopping_list (user_id, recipe_id)
    VALUES (?, ?)
`);
export function addToShoppingList(userId, recipeId) {
    // 1 = added, 0 = already on the list
    return addToShoppingListQuery.run(userId, recipeId).changes;
}

const removeFromShoppingListQuery = db.prepare(`
    DELETE FROM shopping_list
    WHERE user_id = ? AND recipe_id = ?
`);
export function removeFromShoppingList(userId, recipeId) {
    return removeFromShoppingListQuery.run(userId, recipeId).changes;
}

const getShoppingListRecipesQuery = db.prepare(`
    SELECT r.recipe_id, r.name
    FROM shopping_list sl
    JOIN recipes r ON r.recipe_id = sl.recipe_id
    WHERE sl.user_id = ?
    ORDER BY r.name
`);
export function getShoppingListRecipes(userId) {
    return getShoppingListRecipesQuery.all(userId);
}

const clearShoppingListQuery = db.prepare(`
    DELETE FROM shopping_list
    WHERE user_id = ?
`);
export function clearShoppingList(userId) {
    return clearShoppingListQuery.run(userId).changes;
}

// Combines rows only when normalized name AND unit match.
// Optional ingredients are grouped separately so they never add to required totals.
const getShoppingListIngredientsQuery = db.prepare(`
    SELECT
        LOWER(TRIM(ri.ingredient_name)) AS ingredient_name,
        ri.ingredient_unit AS unit,
        SUM(ri.ingredient_amount) AS total_amount,
        CASE WHEN COALESCE(ri.optional, 0) != 0 THEN 1 ELSE 0 END AS optional,
        COUNT(DISTINCT ri.recipe_id) AS recipe_count
    FROM shopping_list sl
    JOIN recipe_ingredients ri ON ri.recipe_id = sl.recipe_id
    WHERE sl.user_id = ?
    GROUP BY
        LOWER(TRIM(ri.ingredient_name)),
        ri.ingredient_unit,
        CASE WHEN COALESCE(ri.optional, 0) != 0 THEN 1 ELSE 0 END
    ORDER BY optional, ingredient_name, unit
`);
export function getShoppingListIngredients(userId) {
    return getShoppingListIngredientsQuery.all(userId);
}


export async function init() {
    const count = db.prepare('SELECT COUNT(*) AS total FROM recipes').get();

    if (count.total === 0) {

        const hash = await bcrypt.hash("123", 10);
        const createUser = db.prepare(`
            INSERT OR IGNORE INTO users (user_id, username, password) 
            VALUES (?, ?, ?)
        `);
        createUser.run(3, 'Ann', hash);

        const createFolder = db.prepare(`
            INSERT INTO folders (folder_id, user_id, name)
            VALUES (?, ?, ?)
        `);
        createFolder.run(1, 3, 'first');
        createFolder.run(2, 3, 'second');
        createFolder.run(3, 3, 'third');
        createFolder.run(4, 3, 'fourth');

        const insert = db.prepare(`
            INSERT INTO recipes (recipe_id, folder_id, user_id, name, difficulty)
            VALUES (?, ?, ?, ?, ?)
        `);

        insert.run(1, 1, 3,'Chicken Alfredo', 2);
        insert.run(2, 1, 3,'Chicken Soup', 1);
        insert.run(3, 1, 3,'Beef Tacos', 3);
        insert.run(4, 1, 3,'Pasta Salad', 2);
    }
}

export function clearDatabase() {
    // 1. Temporarily disable foreign key constraints to prevent order-of-deletion conflicts
    db.exec('PRAGMA foreign_keys = OFF;');

    try {
        // 2. Run deletions inside a transaction for atomicity and performance
        const clearTransaction = db.transaction(() => {
            db.exec('DELETE FROM shopping_list;');
            db.exec('DELETE FROM recipe_ingredients;');
            db.exec('DELETE FROM recipe_labels;');
            db.exec('DELETE FROM recipes;');
            db.exec('DELETE FROM folders;');
            db.exec('DELETE FROM users;');

            // 3. Reset auto-increment counters for tables that use sequences
            db.exec("DELETE FROM sqlite_sequence WHERE name IN ('ingredients', 'users', 'folders', 'recipes');");
        });

        clearTransaction();
        console.log('All table entries cleared successfully.');

        return { success: true, message: 'All tables cleared successfully!' };
        
    } catch (error) {
        console.error('Error clearing database tables:', error);
        // Throw the error so the route handler can catch it
        throw error;
        
    } finally {
        // 4. Always re-enable foreign keys
        db.exec('PRAGMA foreign_keys = ON;');
    }
}