import Database from 'better-sqlite3';

const db = new Database('database.db', { verbose: console.log });
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export async function init() {
    await db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            user_id INTEGER PRIMARY KEY,
            username TEXT UNIQUE,
            password TEXT
        );

        CREATE TABLE IF NOT EXISTS folders (
            folder_id INTEGER PRIMARY KEY,
            parent_folder_id INTEGER,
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
}
