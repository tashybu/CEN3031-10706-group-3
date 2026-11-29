import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, Text, TextInput, ScrollView, StyleSheet, TouchableOpacity, Alert, Image, Button } from 'react-native';
import { Checkbox } from 'expo-checkbox';
import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as SecureStore from 'expo-secure-store';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';


type FocusedInputState = {
    type: 'name' | 'ingredient' | 'step';
    index?: number;
} | null;

 export default function NewRecipeScreen(
     { recipeId }: { recipeId?: string }
) {
    const router = useRouter();
    const isEditing = Boolean(recipeId);
    const [recipeName, setRecipeName] = useState<string>('');
    const [recipeSource, setRecipeSource] = useState<string>('');
    const [recipeLink, setRecipeLink] = useState<string>('');
    const [ingredients, setIngredients] = useState<string[]>(['']);
    const [isOptional, setOptional] = useState<boolean[]>([false]);
    const [steps, setSteps] = useState<string[]>(['']);
    const [focusedInput, setFocusedInput] = useState<FocusedInputState>(null);
    const [recipeImage, setRecipeImage] = useState<string | null>(null);

    const [loading, setLoading] = useState(isEditing);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!recipeId) return;

        async function loadRecipe() {
            const token = Platform.OS === 'web'
                ? localStorage.getItem('token')
                : await SecureStore.getItemAsync('token');

            const response = await fetch(
                `http://localhost:3000/api/recipes/recipe/${recipeId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error('Could not load recipe');
            }

            const recipe = await response.json();

            if (!recipe.canEdit) {
                throw new Error('You cannot edit this recipe');
            }

            setRecipeName(recipe.name);
            setRecipeSource(recipe.source || '');
            setRecipeLink(recipe.video || '');
            setRecipeImage(recipe.image || null);

            setIngredients(recipe.ingredients.map(
                (ing: any) => ing.ingredient_name
            ));

            setOptional(recipe.ingredients.map(
                (ing: any) => Boolean(ing.optional)
            ));

            setSteps(JSON.parse(recipe.steps || '[]'));
        }

        loadRecipe()
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));

    }, [recipeId]);

    const handleIngredientChange = (text: string, index: number) => {
        const updatedIngredients = [...ingredients];
        updatedIngredients[index] = text;
        setIngredients(updatedIngredients);
    };

    const handleOptionalChange = (val: boolean, index: number) => {
        const updatedOptionals = [...isOptional];
        updatedOptionals[index] = val;
        setOptional(updatedOptionals);
    };

    const addIngredient = () => {
        setIngredients([...ingredients, '']);
        setOptional([...isOptional, false]);
        setOptional([...isOptional, false]);
    };

    const handleStepChange = (text: string, index: number) => {
        const updatedSteps = [...steps];
        updatedSteps[index] = text;
        setSteps(updatedSteps);
    };

    const addStep = () => {
        setSteps([...steps, '']);
    };

    const removeStep = (indexToRemove: number) => {
        setSteps(steps.filter((_, index) => index !== indexToRemove));
    };
    
    const removeIngredient = (indexToRemove: number) => {
        setIngredients(ingredients.filter((_, index) => index !== indexToRemove));
        setOptional(isOptional.filter((_, index) => index !== indexToRemove));
        setOptional(isOptional.filter((_, index) => index !== indexToRemove));
    };

    const finalizeRecipe = async () => {
        if(!recipeName) {
            Alert.alert('Error', 'Recipe name must be provided')
            console.log('Error', 'Recipe name must be provided')
        }

        const ingredientPayload = []
        for(let i = 0; i < ingredients.length; i++){
            ingredientPayload.push({
                name: ingredients[i],
                amount: null,
                unit: null,
                amount: null,
                unit: null,
                optional: isOptional[i] ? 1 : 0,
            })
        }

        const payload = {
            name: recipeName,
            source: recipeSource,
            video: recipeLink,
            image: recipeImage,
            ingredients: ingredientPayload,
            steps: steps,
            difficulty: difficulty,
        }

        const url = isEditing
            ? `http://localhost:3000/api/recipes/recipe/${recipeId}`
            : `http://localhost:3000/api/recipes/addRecipe`;
        const url = isEditing
            ? `http://localhost:3000/api/recipes/recipe/${recipeId}`
            : `http://localhost:3000/api/recipes/addRecipe`;
        
        let token;
        if(Platform.OS === 'web'){
            token = localStorage.getItem('token');
        }
        else{
            token = await SecureStore.getItemAsync('token');
        }
        
        const response = await fetch(url, {
           method: isEditing ? 'PUT' : 'POST',
           method: isEditing ? 'PUT' : 'POST',
           headers: { 'Accept': 'application/json', 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
           body: JSON.stringify(payload),
        });

        if (response.ok) {
            Alert.alert(
                'Success',
                isEditing ? 'Recipe updated' : 'Recipe added'
            );

            if (isEditing) {
                router.back();
            }
        } else {
            Alert.alert('Failed', 'Recipe could not be saved');
}
    }

    const pickRecipeImage = async () => {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if(!perm.granted) {
            Alert.alert('Error', 'Image access permissions not granted')
            console.log('Error', 'Image access permissions not granted')
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            aspect: [4, 3],
            quality: 0.5,
            base64: true,
            quality: 0.5,
            base64: true,
        })

        if (!result.canceled && result.assets[0].base64) {
            setRecipeImage(
                `data:image/jpeg;base64,${result.assets[0].base64}`
            );
        if (!result.canceled && result.assets[0].base64) {
            setRecipeImage(
                `data:image/jpeg;base64,${result.assets[0].base64}`
            );
        }
    }

    const removeRecipeImage = () => {
        setRecipeImage(null);
    }

    const recipeToPDF = async () => {
        const html = `
            <html>
                <head>
                    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
                </head>
            </html>
        `;

        const { uri } = await Print.printToFileAsync({ html }) ?? {};
        if(!uri){ return; }
        await Sharing.shareAsync(uri, { UTI: '.pdf.', mimeType: "application/pdf" });
    }

    if (loading) return <Text>Loading recipe...</Text>;
    if (error) return <Text>{error}</Text>;

    if (loading) return <Text>Loading recipe...</Text>;
    if (error) return <Text>{error}</Text>;

  return (
    <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Name</Text>
            <TextInput
            style={styles.recipeNameInput}
            placeholder="e.g., Homemade Margherita Pizza"
            value={recipeName}
            onChangeText={setRecipeName}
            />
        </View>

        {/* Source of recipe */}
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Source</Text>
            <TextInput
            style={styles.recipeSourceInput}
            placeholder="Author name"
            value={recipeSource}
            onChangeText={setRecipeSource}
            />
        </View>

        {/* Video of recipe */}
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Video</Text>
            <TextInput
            style={styles.recipeSourceInput}
            placeholder="Video link"
            value={recipeLink}
            onChangeText={setRecipeLink}
            />
        </View>

        {/* Source of recipe */}
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Source</Text>
            <TextInput
            style={styles.recipeSourceInput}
            placeholder="Author name"
            value={recipeSource}
            onChangeText={setRecipeSource}
            />
        </View>

        {/* Video of recipe */}
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Video</Text>
            <TextInput
            style={styles.recipeSourceInput}
            placeholder="Video link"
            value={recipeLink}
            onChangeText={setRecipeLink}
            />
        </View>

        {/* Ingredients */}
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ingredients</Text>
            
            {ingredients.map((ingredient, index) => (
            <View key={index}
                style={[styles.ingredientCard,
                    focusedInput?.type === 'ingredient' && styles.activeCardBorder
                ]}
            >
                {/* Index number on the left */}
                <View style={styles.indexContainer}>
                    <View style={[styles.ingredientDot]} />
                </View>

                {/* Ingredient text input */}
                <TextInput
                    style={styles.ingredientInput}
                    onFocus={() => setFocusedInput({ type: 'ingredient', index })}
                    onBlur={() => setFocusedInput(null)}
                    placeholder={`...`}
                    value={ingredient}
                    onChangeText={(text) => handleIngredientChange(text, index)}
                />

                {/* Optional ingredient checkbox */}
                <Text style={styles.addButtonText}>Optional</Text>
                <Checkbox
                    style={styles.checkbox}
                    value={isOptional[index]}
                    onValueChange={(val) => handleOptionalChange(val, index)}
                    color={isOptional ? '#007AFF' : undefined}
                />

                <TouchableOpacity 
                    style={styles.deleteButton} 
                    onPress={() => removeIngredient(index)}
                >
                    <Text style={styles.deleteButtonText}>✕</Text>
                </TouchableOpacity>
            </View>
            ))}

            {/* Add Ingredient Button */}
            <TouchableOpacity style={styles.addButton} onPress={addIngredient}>
                <Text style={styles.addButtonText}>Add Ingredient</Text>
            </TouchableOpacity>
        </View>

        {/* Steps with index */}
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Steps</Text>
            
            {steps.map((step, index) => (
            <View key={index}
                style={[styles.stepCard,
                    focusedInput?.type === 'step' && focusedInput?.index === index && styles.activeCardBorder
                ]}
            >
                {/* Index number on the left */}
                <View style={styles.indexContainer}>
                    <Text style={styles.indexText}>{index + 1}</Text>
                </View>

                {/* Step text input */}
                <TextInput
                    style={styles.stepInput}
                    onFocus={() => setFocusedInput({ type: 'step', index })}
                    onBlur={() => setFocusedInput(null)}
                    placeholder={`Describe step ${index + 1}...`}
                    value={step}
                    onChangeText={(text) => handleStepChange(text, index)}
                    multiline
                />
                <TouchableOpacity 
                    style={styles.deleteButton} 
                    onPress={() => removeStep(index)}
                >
                    <Text style={styles.deleteButtonText}>✕</Text>
                </TouchableOpacity>
            </View>
            ))}

            {/* Add Step Button */}
            <TouchableOpacity style={styles.addButton} onPress={addStep}>
                <Text style={styles.addButtonText}> Add Step</Text>
            </TouchableOpacity>
        </View>

        {/* Difficulty */}
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Difficulty</Text>
            <View style={styles.difficultyRow}>
                {DIFFICULTIES.map((item) => {
                    const isSelected = difficulty === item.level;
                    return (
                        <TouchableOpacity
                        key={item.level}
                        style={[
                            styles.difficultyCard,
                            isSelected && styles.activeCardBorder,
                        ]}
                        onPress={() => setDifficulty(item.level)}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: isSelected }}
                        >
                        <Text
                            style={[
                            styles.difficultyNumber,
                            isSelected && styles.activeDifficultyText,
                            ]}
                        >
                            {item.level}
                        </Text>
                        <Text
                            style={[
                            styles.difficultyLabel,
                            isSelected && styles.activeDifficultyText,
                            ]}
                            numberOfLines={1}
                        >
                            {item.label}
                        </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>






        {/* Recipe image picker */}
        <View style={styles.imageContainer}>
            <Button title="Select Recipe Image" onPress={pickRecipeImage} />
            {recipeImage && <Image source={{ uri: recipeImage }} style={styles.image} />}

            <TouchableOpacity 
                style={styles.deleteButton} 
                onPress={() => removeRecipeImage()}
            >
                <Text style={styles.deleteButtonText}>✕</Text>
            </TouchableOpacity>
        </View>

        {/* Finalize recipe */}
        <TouchableOpacity style={styles.finalizeRecipeButton} onPress={finalizeRecipe}>
            <Text style={styles.finalizeRecipeButtonText}>
                {isEditing ? 'Save Changes' : 'Finalize Recipe'}
            </Text>
            <Text style={styles.finalizeRecipeButtonText}>
                {isEditing ? 'Save Changes' : 'Finalize Recipe'}
            </Text>
        </TouchableOpacity>

        {/* Save as PDF */}
        <TouchableOpacity style={styles.addButton} onPress={recipeToPDF}>
            <Text style={styles.addButtonText}>Save as PDF</Text>
        </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        backgroundColor: '#f5f5f5',
        flexGrow: 1,
    },
    
    section: {
        marginBottom: 20,
    },
    
    sectionTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },

    recipeNameInput: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 12,
        backgroundColor: '#fff',
        fontSize: 16, color: '#000',
        height: 60,
        fontWeight: 'bold',
     },

    recipeSourceInput: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 12,
        backgroundColor: '#fff',
        fontSize: 16, color: '#000',
        height: 60,
    },


    textArea: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    
    ingredientCard: {
        flexDirection: 'row',
        alignItems: 'center', 
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 8,
        marginBottom: 10,
        overflow: 'hidden',
    },

    ingredientDot: { 
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#1b1b1bff', 
    },

    ingredientInput: {
        flex: 1,
        padding: 16,
        fontSize: 16,
        color: '#000',
        //paddingVertical: 14,
        //minHeight: 50,
        textAlignVertical: 'center',
    },

    checkbox: {
        margin: 8,
    },

    stepCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 8,
        marginBottom: 10,
        overflow: 'hidden',
    },

    activeCardBorder: {
        borderColor: '#007AFF',
        borderWidth: 2, 
    },

    indexContainer: {
        width: 40,
        backgroundColor: '#f0f0f0',
        alignItems: 'center',   // centers horizontally
        justifyContent: 'center', // centers vertically
        alignSelf: 'stretch',
        borderRightWidth: 1,
        borderRightColor: '#e0e0e0',
    },

    indexText: {
        fontWeight: 'bold',
        color: '#121212ff',
        fontSize: 20,
    },

    stepInput: {
        flex: 1,
        padding: 6,
        fontSize: 16,
        color: '#000',
        minHeight: 50,
    },
    
    addButton: {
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

    addButtonText: {
        color: '#007AFF',
        fontWeight: 'bold',
        fontSize: 15,
    },

    finalizeRecipeButton: {
        backgroundColor: '#007AFF',
        borderWidth: 2,
        borderColor: '#fff',
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 4,
        alignSelf: 'center',
        width: '50%',
    },

    finalizeRecipeButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 15,
    },

    deleteButton: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    
    deleteButtonText: {
        fontSize: 18,
        color: '#b34545ff', // #aaa    
        fontWeight: 'bold',
    }, 

    image: {
        width: 200,
        height: 200,
    },

    imageContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },

    difficultyRow: {
        flexDirection: 'row',
        gap: 6,
    },

    difficultyCard: {
        flex: 1,
        paddingVertical: 10,
        paddingHorizontal: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ccc',
        alignItems: 'center',
        justifyContent: 'center',
    },

    difficultyNumber: {
        fontSize: 16,
        fontWeight: '700',
        color: '#333',
    },

    difficultyLabel: {
        fontSize: 10,
        fontWeight: '500',
        color: '#666',
        marginTop: 2,
    },

    activeDifficultyText: {
        color: '#000',
    },

} as const);