//import React from 'react';
import React, { useState, useCallback } from 'react';
import {
    View, StyleSheet, TouchableOpacity, Text,
    ScrollView, Image, Platform, Linking
} from 'react-native';
import { Alert } from 'react-native';
import { useRouter, useFocusEffect  } from 'expo-router';
import { domain } from '../globals';

import * as SecureStore from 'expo-secure-store';
//import { IngredientBox } from '../components/IngredientList/IngredientList';
import * as Print from 'expo-print';

export default function ReadRecipeScreen(
    { recipeId }: { recipeId?: string }
) {
    const [recipe, setRecipe] = useState<any>(null);
    const [error, setError] = useState('');
    const router = useRouter();

    useFocusEffect(useCallback(() => {
        async function loadRecipe() {
            const token = Platform.OS === 'web'
                ? localStorage.getItem('token')
                : await SecureStore.getItemAsync('token');

            const res = await fetch(
                `http://${domain}:3000/api/recipes/recipe/${recipeId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!res.ok) throw new Error(`HTTP ${res.status}`);

            setRecipe(await res.json());
        }

        loadRecipe().catch(err => setError(err.message));
    }, [recipeId]));

    if (error) return <Text>{error}</Text>;
    if (!recipe) return <Text>Loading recipe...</Text>;

    const ingredients = recipe.ingredients.map(
        (ing: any) => ing.ingredient_name
    );

    let steps: string[] = [];

    try {
        const parsed = JSON.parse(recipe.steps || '[]');
        steps = Array.isArray(parsed) ? parsed : [];
    } catch {
        steps = recipe.steps ? [recipe.steps] : [];
}

const deleteRecipe = async () => {
    try {
        const token = Platform.OS === 'web'
            ? localStorage.getItem('token')
            : await SecureStore.getItemAsync('token');

        const response = await fetch(
            `http://${domain}:3000/api/recipes/recipe/${recipeId}`,
            {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        router.back();

    } catch (error) {
        console.error(error);
        Alert.alert('Error', 'Recipe could not be deleted');
    }
};

const confirmDelete = () => {
    if (Platform.OS === 'web') {
        if (window.confirm('Permanently delete this recipe?')) {
            deleteRecipe();
        }
    } else {
        Alert.alert(
            'Delete Recipe',
            'Permanently delete this recipe?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: deleteRecipe
                }
            ]
        );
    }
};

    const recipeToPDF = async () => {
        const esc = (s: string) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const html = `
        <html>
            <head>
                <meta charset="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                <style>
                    body { font-family: Arial, sans-serif; margin:0; padding: 20px; }
                    h1 { margin-bottom: 4px; }
                    h2 { margin-bottom: 10px; padding-bottom: 4px; }
                    img { position: absolute; top: 30px; right: 30px; width: 200px }
                    li { margin-bottom: 4px; line-height: 1; }
                </style>
            </head>
            <body>
                ${recipe.image ? `<img src="${recipe.image}" />` : ''}
                <h1>${esc(recipe.name)}</h1>
                <h2> Source </h2>
                ${recipe.source ? `<p>${esc(recipe.source)}</p>` : ''}
                <h2> Link </h2>
                ${recipe.link ? `<p>${esc(recipe.link)}</p>` : ''}

                <h2>Ingredients</h2>
                <ul>${ingredients.map((i: string) => `<li>${esc(i)}</li>`).join('')}</ul>
                <h2>Steps</h2>
                <ol>${steps.map((s: string) => `<li>${esc(s)}</li>`).join('')}</ol>
            </body>
        </html>
        `;

        await Print.printAsync({ html });
    }

return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>

        {/* Recipe title */}
        <Text style={styles.title}>
            {recipe.name}
        </Text>

        {/* Recipe image */}
        {recipe.image ? (
            <Image
                source={{ uri: recipe.image }}
                style={styles.image}
                resizeMode="contain"
            />
        ) : null}

        {/* Ingredients */}
        <View style={styles.section}>
            <Text style={styles.heading}>Ingredients</Text>

            {ingredients.map((ingredient: string, index: number) => (
                <Text key={index} style={styles.bodyText}>
                    • {ingredient}
                </Text>
            ))}
        </View>


        <View style={styles.section}>
            <Text style={styles.heading}>Instructions</Text>

            {steps.map((step, index) => (
                <Text key={index} style={styles.bodyText}>
                    {index + 1}. {step}
                </Text>
            ))}
        </View>

        {/* Source */}
        {recipe.source ? (
            <View style={styles.section}>
                <Text style={styles.heading}>Source</Text>
                <Text>{recipe.source}</Text>
            </View>
        ) : null}

        {/* Video */}
        {recipe.video && /^https?:\/\//i.test(recipe.video) ? (
            <TouchableOpacity
                onPress={() => Linking.openURL(recipe.video)}
            >
                <Text style={styles.link}>
                    Watch Recipe Video
                </Text>
            </TouchableOpacity>
        ) : null}

        {recipe.canEdit && (
            <TouchableOpacity
                style={styles.toPDFButton}
                onPress={() => router.push({
                    pathname: '/goto_NewRecipeScreen',
                    params: {
                        recipeId: String(recipe.recipe_id)
                    }
                })}
            >
                <Text style={styles.toPDFButtonText}>
                    Edit Recipe
                </Text>
            </TouchableOpacity>
        )}

        {recipe.canDelete && (
            <TouchableOpacity
                style={styles.deleteButton}
                onPress={confirmDelete}
            >
                <Text style={styles.deleteButtonText}>
                    Delete Recipe
                </Text>
            </TouchableOpacity>
        )}

        {/* Save as PDF */}
        <TouchableOpacity
            style={styles.toPDFButton}
            onPress={recipeToPDF}
        >
            <Text style={styles.toPDFButtonText}>
                Save as PDF
            </Text>
        </TouchableOpacity>

    </ScrollView>
);
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f2ebd0ff', // #f3f4f6ff light background to make the frosted glass pop
    },

    contentContainer: {
        padding: 20,
        paddingBottom: 40,
    },

    title: {
        fontSize: 32,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 20,
    },

    image: {
        width: '100%',
        height: 250,
        marginBottom: 20,
    },

    section: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },

    heading: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 12,
    },

    bodyText: {
        fontSize: 16,
        marginBottom: 8,
    },

    link: {
        color: '#007AFF',
        textAlign: 'center',
        marginBottom: 16,
    },

    deleteButton: {
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#b34545',
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
        alignSelf: 'center',
        marginTop: 4,
        width: '50%',
    },

    deleteButtonText: {
        color: '#b34545',
        fontWeight: 'bold',
        fontSize: 15,
    },    

    toPDFButton: {
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#007AFF',
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 4,
        alignSelf: 'center',
        width: '50%',
    },

    toPDFButtonText: {
        color: '#007AFF',
        fontWeight: 'bold',
        fontSize: 15,
    },
});