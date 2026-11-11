
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { useState, useEffect } from 'react';
import { useLocalSearchParams} from 'expo-router';
import SearchBar from '../components/SearchBar/searchbar';
import RecipeObject from '../components/RecipeObject/RecipeObject';

export default function AllRecipeListScreen() {

    const { userId } = useLocalSearchParams<{ 
        userId: string; 
    }>();
    console.log("from AllRecipeListScreen.ts -> userId is: ", userId);
    //const numberOfRecipes = 120; //this number should be coming from the current folder opened which stores recipes.
    //const recipesArray = Array(numberOfRecipes).fill(null);

    const parsedUserId = userId ? Number.parseInt(userId, 10) : null;
    const [recipeNames, setRecipeNames] = useState<string[]>([]);

    console.log("from AllRecipeListScreen.ts -> data is: ", recipeNames, userId);
    
    useEffect(() => {
        async function load_allUserRecipes() {
            try {
                const response = await fetch(`http://localhost:3000/userAllRecipes?user_id=${parsedUserId}`, {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                    },
                });

                const data = await response.json();
                
                setRecipeNames(data);
            } 
            catch (error) {
                console.error("Failed to fetch folders:", error);
            }
        }
        load_allUserRecipes().catch((error) => {
            console.error("Unhandled error in load_allUserRecipes:", error);
        });
    }, [parsedUserId]);

    return  (
        <ScrollView style={styles.container}> 
            <Text style={styles.headerTitle}>All Recipes List</Text>
            <SearchBar/>
            <View style={styles.listContainer}>
                {recipeNames.map((recipe: any, index)=> (
                <View key={index} style={styles.listItem}>
                    <RecipeObject 
                        index={index} 
                        recipeObjectId={recipe.recipe_id} 
                        recipeName={recipe.name} 
                    />
                </View>
                ))}
            </View>
        </ScrollView>
    )
};

const screenWidth = Dimensions.get('window').width;

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: '#f2ebd0ff', //#ed6b6bff  #f3f4f6ff
    },
    headerTitle: {
        fontSize: 36,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
    },
    listContainer: {
        flexDirection: 'column',
        flexWrap: 'nowrap',
        justifyContent: 'center',
        gap: 12,
    },
    listItem: {
        width: (screenWidth - 30),
        alignItems: 'center',
        marginBottom: 0,
        //backgroundColor: '#13a15cff',
    },
});