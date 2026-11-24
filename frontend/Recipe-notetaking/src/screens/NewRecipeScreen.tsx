import{ useState } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, TouchableOpacity, Alert, Image, Button } from 'react-native';
import { Checkbox } from 'expo-checkbox';
import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as SecureStore from 'expo-secure-store';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';


type FocusedInputState = {
    type: 'name' | 'ingredient' | 'step';
    index?: number; // Optional because 'name' doesn't need an index
} | null;

export default function NewRecipeScreen() {
    const [recipeName, setRecipeName] = useState<string>('');
    const [recipeSource, setRecipeSource] = useState<string>('');
    const [recipeLink, setRecipeLink] = useState<string>('');
    const [recipeSource, setRecipeSource] = useState<string>('');
    const [recipeLink, setRecipeLink] = useState<string>('');
    const [ingredients, setIngredients] = useState<string[]>(['']);
    const [isOptional, setOptional] = useState<boolean[]>([false]);
    const [isOptional, setOptional] = useState<boolean[]>([false]);
    const [steps, setSteps] = useState<string[]>(['']);
    const [focusedInput, setFocusedInput] = useState<FocusedInputState>(null);
    const [recipeImage, setRecipeImage] = useState<string | null>(null);
    const [recipeImage, setRecipeImage] = useState<string | null>(null);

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

    const handleOptionalChange = (val: boolean, index: number) => {
        const updatedOptionals = [...isOptional];
        updatedOptionals[index] = val;
        setOptional(updatedOptionals);
    };

    const addIngredient = () => {
        setIngredients([...ingredients, '']);
    };

    // Update a specific step's text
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
                amount: 0,
                unit: 'x',
                optional: isOptional[i] ? 1 : 0,
            })
        }

        const payload = {
            name: recipeName,
            source: recipeSource,
            video: recipeLink,
            image: recipeImage,
            ingredients: ingredientPayload,
            steps: steps
        }

        const url = `http://localhost:3000/api/recipes/addRecipe`;
        
        let token;
        if(Platform.OS === 'web'){
            token = localStorage.getItem('token');
        }
        else{
            token = await SecureStore.getItemAsync('token');
        }
        
        const response = await fetch(url, {
           method: 'POST',
           headers: { 'Accept': 'application/json', 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
           body: JSON.stringify(payload),
        });

        if(response.ok){
            Alert.alert('Success', 'Recipe added')
            console.log('Success', 'Recipe added')
        }
        else{
            Alert.alert('Failed', 'Recipe not added')
            console.log('Failed', 'Recipe not added')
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
            quality: 1,
        })

        if(!result.canceled) {
            setRecipeImage(result.assets[0].uri);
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
            <Text style={styles.finalizeRecipeButtonText}>Finalize Recipe</Text>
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
    
} as const);