export async function recipeSearch(query: string) {
    const response = await fetch(
        `http://localhost:3000/api/recipes/search?q=${encodeURIComponent(query)}`
    );

    return response.json();
}