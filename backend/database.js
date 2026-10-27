import Database from 'better-sqlite3';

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
        user_id INTEGER,
        name TEXT,
        difficulty INTEGER,
        content BLOB,
        isPrivate INTEGER,

        FOREIGN KEY (folder_id) REFERENCES folders(folder_id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES USERS(user_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS recipe_ingredients (
        recipe_id INTEGER,
        ingredient_id INTEGER PRIMARY KEY,
        ingredient_name TEXT,
        ingredient_amount REAL,
        ingredient_unit TEXT,

        FOREIGN KEY (recipe_id) REFERENCES recipes(recipe_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS recipe_labels (
        recipe_id INTEGER,
        label_id INTEGER PRIMARY KEY,
        label_content TEXT,
        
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

const getIngredientsQuery = db.prepare(`
    SELECT ingredient_id, ingredient_name, ingredient_amount, ingredient_unit
    FROM recipe_ingredients
    WHERE recipe_id = ?
`);

const getLabelsQuery = db.prepare(`
    SELECT label_id, label_content
    FROM recipe_labels
    WHERE recipe_id = ?
`);

const getRecipeQuery = db.prepare(`
    SELECT *
    FROM recipes
    WHERE recipe_id = ?
`);

const findUserQuery = db.prepare(`
    SELECT *
    FROM users
    WHERE username = ?
`);

const addUserQuery = db.prepare(`
    INSERT INTO users (username, password)
    VALUES (?, ?)
`);

const addFolderQuery = db.prepare(`
    INSERT INTO folders (name, user_id, parent_folder_id)
    VALUES (?, ?, ?)
`);

const getFolderQuery = db.prepare(`
    SELECT folder_id, name, parent_folder_id
    FROM folders
    WHERE user_id = ?
`);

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
        AND r.difficulty > ?
        AND r.difficulty < ?

        AND NOT EXISTS(
        SELECT 1 FROM recipe_ingredients excl
        WHERE excl.recipe_id = r.recipe_id
        AND excl.ingredient_name IN (${excl})
        )

        AND(
        SELECT COUNT(DISTINCT incl.ingredient_name)
        FROM recipe_ingredients incl
        WHERE incl.recipe_id = r.recipe_id
        AND incl.ingredient_name IN (${incl})
        ) = (${inclSize})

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
        ...searchParams.ExcludedIng,
        ...searchParams.IncludedIng,
        ...searchParams.Labels
    ];

    const results = db.prepare(query).all(...params);

    return results;
}

async function getRecipeIngredients(recipe_id) {
    const ingredients = getIngredientsQuery.all(recipe_id);
    return ingredients;
}

async function getRecipeLabels(recipe_id) {
    const labels = getLabelsQuery.all(recipe_id);
    return labels;
}

async function getRecipe(recipe_id) {
    const ingredients = getRecipeIngredients(recipe_id);
    const labels = getRecipeLabels(recipe_id);
    const recipe = getRecipeQuery.all(recipe_id);

    return { ingredients, labels, recipe };
}

export async function addUser(username, hashedPassword) {
    const info = addUserQuery.run(username, hashedPassword);
    return info.lastInsertRowid;
}

export async function findUser(username) {
    return findUserQuery.get(username);
}

export function addFolder(name, userId, parentFolderId = null) {
    return addFolderQuery.run(name, userId, parentFolderId).lastInsertRowid;
}

export function getFolders(userId) {
    return getFolderQuery.all(userId);
}

export async function init() {
    const count = db.prepare('SELECT COUNT(*) AS total FROM recipes').get();

    if (count.total === 0) {
        const insert = db.prepare(`
            INSERT INTO recipes (name, difficulty)
            values (?, ?)
            `);
        const addIng = db.prepare(`
            INSERT INTO recipe_ingredients (recipe_id, ingredient_name) VALUES (?, ?)
            `);

        insert.run('Chicken Alfredo', 2);
        addIng.run(1, 'chicken');
        addIng.run(1, 'alfredo');
        insert.run('Chicken Soup', 1);
        addIng.run(2, 'chicken');
        addIng.run(2, 'soup');
        insert.run('Beef Tacos', 3);
        addIng.run(2, 'beef');
        addIng.run(2, 'taco shell');
        insert.run('Pasta Salad', 2);
        addIng.run(2, 'pasta');
        addIng.run(2, 'lettuce');
    }
}
