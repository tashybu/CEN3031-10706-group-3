import React, { useState } from 'react';
import {View, TextInput, Text} from 'react-native';
import { recipeSearch } from './recipeSearch';

type Recipe = {
    recipe_id: number;
    name: string;
    difficulty: number;
};

export default function SearchBar() {
    const [search, setSearch] = useState('');
    const [recipes, setRecipes] = useState([]);

    const updateSearch = async (text: string) => {
        setSearch(text);

        const results = await recipeSearch(text);
        setRecipes(results);
        
        console.log(results);
    };

return (
        <View style={{ padding: 20 }}>
            <TextInput
                placeholder="Search recipes..."
                value={search}
                onChangeText={updateSearch}
                style={{
                    borderWidth: 1,
                    borderColor: 'gray',
                    borderRadius: 8,
                    padding: 12,
                    backgroundColor: 'white',
                }}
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
