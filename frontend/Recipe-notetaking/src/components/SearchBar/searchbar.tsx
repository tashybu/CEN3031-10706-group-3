import { useState } from 'react';
import { View, TextInput, Text, Button } from 'react-native';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { domain } from '../../globals';

type Recipe = {
    recipe_id: number;
    name: string;
    difficulty: number;
};

export default function SearchBar({ onSearchComplete }: { onSearchComplete?: (results: any[]) => void }) {
    const [search, setSearch] = useState('');
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [exclude, setExclude] = useState('');
    const [include, setInclude] = useState('');

    const updateSearch = async () => {
    try {
        const params = new URLSearchParams({
            RecipeName: search
        });
        
        include.split(",").map(v => v.trim()).filter(Boolean).forEach(ing => params.append("IncludedIng", ing));
        exclude.split(",").map(v => v.trim()).filter(Boolean).forEach(ing => params.append("ExcludedIng", ing));

        const url = `http://${domain}:3000/api/recipes/search?${params.toString()}`;
                
        let token;
        if(Platform.OS === 'web'){
            token = localStorage.getItem('token');
        }
        else{
            token = await SecureStore.getItemAsync('token');
        }

        const response = await fetch(url, {
            method: 'GET',
            headers: { 'Accept': 'application/json', 'Authorization': `Bearer ${token}` },
        });

        // If the server returned an error status, read the text to see why
        if (!response.ok) {
            const errorText = await response.text();
            console.error(`Server error (${response.status}):`, errorText);
            return;
        }

        const results = await response.json();
        
        if (onSearchComplete) {
            onSearchComplete(results);
        }
    } catch (error) {
        // This catches network failures, CORS blocks, or bad JSON parsing
        console.error("Network or parsing exception caught in updateSearch:", error);
    }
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
