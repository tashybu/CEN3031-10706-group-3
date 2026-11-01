import React, { useState } from 'react';
import { View, TextInput, Text, Button } from 'react-native';
import { recipeSearch } from './recipeSearch';

type Recipe = {
    recipe_id: number;
    name: string;
    difficulty: number;
};

export default function SearchBar() {
    const [search, setSearch] = useState('');
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [exclude, setExclude] = useState('');
    const [include, setInclude] = useState('');

    const updateSearch = async () => {
        const params = new URLSearchParams({
            RecipeName: search
        })
        for (const ing of include.split(",").map((val) => val.trim()).filter(Boolean)) {
            params.append("IncludedIng", ing);
        }
        for (const ing of exclude.split(",").map((val) => val.trim()).filter(Boolean)) {
            params.append("ExcludedIng", ing);
        }
        const results = await recipeSearch(params.toString());
        setRecipes(results);
    }

    return (
        <View style={{ padding: 20 }}>
            <TextInput
                placeholder="Search recipes..."
                value={search}
                onChangeText={setSearch}
                style={{
                    borderWidth: 1,
                    borderColor: 'gray',
                    borderRadius: 8,
                    padding: 12,
                    backgroundColor: 'white',
                }}
            />
            <TextInput
                placeholder="Exclude ingredients... (use ',' to separate)"
                value={exclude}
                onChangeText={setExclude}
                style={{
                    borderWidth: 1,
                    borderColor: 'gray',
                    borderRadius: 8,
                    padding: 12,
                    backgroundColor: 'white',
                }}
            />
            <TextInput
                placeholder="Include ingredients... (use ',' to separate)"
                value={include}
                onChangeText={setInclude}
                style={{
                    borderWidth: 1,
                    borderColor: 'gray',
                    borderRadius: 8,
                    padding: 12,
                    backgroundColor: 'white',
                }}
            />
            <Button
                title="Search"
                onPress={updateSearch}
                color="#2196F3"
            />
            {recipes.map((recipe) => (
                <Text
                    key={recipe.recipe_id}
                    style={{ padding: 10, fontSize: 16 }}
                >
                    {recipe.name} - Difficulty: {recipe.difficulty}
                </Text>
            ))}
        </View>
    );
}
