export async function recipeSearch(query: string) {
    console.log(query);
    const response = await fetch(
        `http://localhost:3000/api/recipes/search?${query}`
    );

    return response.json();
}