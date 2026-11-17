import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';

const db = new Database('database.db', { verbose: console.log });
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        user_id INTEGER PRIMARY KEY,
        username TEXT UNIQUE,
        password TEXT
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
        instructions TEXT,
        isPrivate INTEGER,

        FOREIGN KEY (folder_id) REFERENCES folders(folder_id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ingredients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ingredient_name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS recipe_ingredients (
        recipe_id INTEGER,
        ingredient_id INTEGER,
        ingredient_amount REAL,
        ingredient_unit TEXT,

        PRIMARY KEY (recipe_id, ingredient_id),
        FOREIGN KEY (ingredient_id) REFERENCES ingredients(id),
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

////////////////////////////////////////////////////////////////////////////////////////////////////////

const findUserQuery = db.prepare(`
    SELECT *
    FROM users
    WHERE username = ?
`);
export async function findUser(username) {
    return findUserQuery.get(username);
}


const addUserQuery = db.prepare(`
    INSERT INTO users (username, password)
    VALUES (?, ?)
`);
export async function addUser(username, hashedPassword) {
    const info = addUserQuery.run(username, hashedPassword);
    return info.lastInsertRowid;
}

////////////////////////////////////////////////////////////////////////////////////////////////////////

const addFolderQuery = db.prepare(`
    INSERT INTO folders (name, user_id, parent_folder_id)
    VALUES (?, ?, ?)
`);
export function addFolder(name, userId, parentFolderId = null) {
    return addFolderQuery.run(name, userId, parentFolderId).lastInsertRowid;
}


const getUserFoldersQuery = db.prepare(`
    SELECT name, folder_id FROM folders WHERE user_id = ?
`)
export function getUserFolders(userId) {
    return getUserFoldersQuery.all(userId);
}


export function getFolderRecipes(folderId) {
    return getFolderRecipesquery.all(folderId);
}
const getFolderRecipesquery = db.prepare(`
    SELECT name, recipe_id FROM recipes WHERE folder_id = ?
`)

////////////////////////////////////////////////////////////////////////////////////////////////////////

export async function search(searchParams) {
    // 1. Normalize all incoming search terms to lowercase for reliable matching
    const normalizedExcluded = searchParams.ExcludedIng.map(ing => ing.toLowerCase().trim());
    const normalizedIncluded = searchParams.IncludedIng.map(ing => ing.toLowerCase().trim());
    const normalizedLabels = searchParams.Labels.map(l => l.toLowerCase().trim());

    const incl = normalizedIncluded.length
    ? normalizedIncluded.map(() => '?').join(', ')
    : 'NULL';

    const excl = normalizedExcluded.length
    ? normalizedExcluded.map(() => '?').join(', ')
    : 'NULL';

    const labels = normalizedLabels.length
    ? normalizedLabels.map(() => '?').join(', ')
    : 'NULL';

    const inclSize = normalizedIncluded.length;
    const labelsSize = normalizedLabels.length;

    const query = `
    SELECT r.recipe_id, r.name, r.difficulty
    FROM recipes r
    WHERE r.name LIKE ?
    AND r.difficulty > ?
    AND r.difficulty < ?

    -- Use LOWER() on both the column and comparison for case-insensitivity
    AND NOT EXISTS (
        SELECT 1 FROM recipe_ingredients
        JOIN ingredients ON recipe_ingredients.ingredient_id = ingredients.id
        WHERE recipe_ingredients.recipe_id = r.recipe_id
        AND LOWER(ingredients.ingredient_name) IN (${excl})
    )

    AND (
        SELECT COUNT(DISTINCT recipe_ingredients.ingredient_id)
        FROM recipe_ingredients
        JOIN ingredients ON recipe_ingredients.ingredient_id = ingredients.id
        WHERE recipe_ingredients.recipe_id = r.recipe_id
        AND LOWER(ingredients.ingredient_name) IN (${incl})
    ) = (${inclSize})

    AND (
        SELECT COUNT(DISTINCT recipe_labels.label_content)
        FROM recipe_labels
        WHERE recipe_labels.label_id = r.recipe_id
        AND LOWER(recipe_labels.label_content) IN (${labels})
    ) = (${labelsSize})
    `;

    const params = [
        `%${searchParams.RecipeName}%`,
        searchParams.Difficulty[0],
        searchParams.Difficulty[1],
        ...normalizedExcluded,
        ...normalizedIncluded,
        ...normalizedLabels
    ];

    const results = db.prepare(query).all(...params);
    return results;
}


////////////////////////////////////////////////////////////////////////////////////////////////////////

const getUserAllRecipesquery = db.prepare(`
    SELECT name, recipe_id FROM recipes WHERE user_id = ?
`)
export function getUserAllRecipes(userId) {
    return getUserAllRecipesquery.all(userId);
}

////////////////////////////////////////////////////////////////////////////////////////////////////////

export async function init() {
    const count = db.prepare('SELECT COUNT(*) AS total FROM recipes').get();

if (count.total === 0) {

        const hash = bcrypt.hashSync("123", 10);

        const seedDatabase = db.transaction(() => {
            const createUser = db.prepare(`
                INSERT OR IGNORE INTO users (user_id, username, password) 
                VALUES (?, ?, ?)
            `);
            createUser.run(3, 'Ann', hash);

            const createFolder = db.prepare(`
                INSERT OR IGNORE INTO folders (folder_id, user_id, name)
                VALUES (?, ?, ?)
            `);
            createFolder.run(1, 3, 'first');
            createFolder.run(2, 3, 'second');
            createFolder.run(3, 3, 'third');
            createFolder.run(4, 3, 'fourth');

            const insertIngredient = db.prepare(`
                INSERT OR IGNORE INTO ingredients (id, ingredient_name) VALUES (?, ?)
            `);
            insertIngredient.run(1, 'chicken');     // id: 1
            insertIngredient.run(2, 'alfredo');     // id: 2
            insertIngredient.run(3, 'soup');        // id: 3 (fixed gap)
            insertIngredient.run(4, 'beef');        // id: 4
            insertIngredient.run(5, 'taco shell');  // id: 5
            insertIngredient.run(6, 'pasta');       // id: 6
            insertIngredient.run(7, 'lettuce');     // id: 7

            const insertRecipe = db.prepare(`
                INSERT INTO recipes (recipe_id, folder_id, user_id, name, difficulty)
                VALUES (?, ?, ?, ?, ?)
            `);
            insertRecipe.run(1, 1, 3, 'Chicken Alfredo', 2);
            insertRecipe.run(2, 1, 3, 'Chicken Soup', 1);
            insertRecipe.run(3, 1, 3, 'Beef Tacos', 3);
            insertRecipe.run(4, 1, 3, 'Pasta Salad', 2);

            const linkIngredient = db.prepare(`
                INSERT INTO recipe_ingredients (recipe_id, ingredient_id, ingredient_amount, ingredient_unit)
                VALUES (?, ?, ?, ?)
            `);

            // Recipe 1: Chicken Alfredo (chicken, alfredo, pasta)
            linkIngredient.run(1, 1, 1.5, 'cups');   // Chicken
            linkIngredient.run(1, 2, 1, 'jar');      // Alfredo
            linkIngredient.run(1, 6, 8, 'oz');       // Pasta

            // Recipe 2: Chicken Soup (chicken, soup)
            linkIngredient.run(2, 1, 1, 'cup');      // Chicken
            linkIngredient.run(2, 3, 2, 'cans');     // Soup base

            // Recipe 3: Beef Tacos (beef, taco shell, lettuce)
            linkIngredient.run(3, 4, 1, 'lb');       // Beef
            linkIngredient.run(3, 5, 6, null);   // Taco shell
            linkIngredient.run(3, 7, 1, 'cup');      // Lettuce

            // Recipe 4: Pasta Salad (pasta, lettuce)
            linkIngredient.run(4, 6, 12, 'oz');      // Pasta
            linkIngredient.run(4, 7, 2, 'cups');     // Lettuce
    
        });
        seedDatabase();
        console.log("Database initialized and seeded successfully!");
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
            db.exec('DELETE FROM ingredients;');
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