
import{ useState } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';


type FocusedInputState = {
    type: 'name' | 'ingredient' | 'step';
    index?: number; // Optional because 'name' doesn't need an index
} | null;

export default function NewRecipeScreen() {
    const [recipeName, setRecipeName] = useState<string>('');
    const [ingredients, setIngredients] = useState<string[]>(['']);
    const [steps, setSteps] = useState<string[]>(['']);
    const [focusedInput, setFocusedInput] = useState<FocusedInputState>(null);

    const handleIngredientChange = (text: string, index: number) => {
        const updatedIngredients = [...ingredients];
        updatedIngredients[index] = text;
        setIngredients(updatedIngredients);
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
    
} as const);