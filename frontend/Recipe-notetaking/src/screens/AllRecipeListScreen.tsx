
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { useState, useEffect } from 'react';
import { useLocalSearchParams} from 'expo-router';
import SearchBar from '../components/SearchBar/searchbar';
import RecipeObject from '../components/RecipeObject/RecipeObject';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { domain } from '../globals';

export default function AllRecipeListScreen() {

    const { userId } = useLocalSearchParams<{ 
        userId: string; 
    }>();
    //console.log("from AllRecipeListScreen.ts -> userId is: ", userId);

    const parsedUserId = userId ? Number.parseInt(userId, 10) : null;
    const [recipeNames, setRecipeNames] = useState<string[]>([]);

    //console.log("from AllRecipeListScreen.ts -> data is: ", recipeNames);

    const handleSearchResults = (results: any) => {
        setRecipeNames(results);
    };
    
    useEffect(() => {
        async function load_allUserRecipes() {
            try {
                let token;
                if(Platform.OS === 'web'){
                    token = localStorage.getItem('token');
                }
                else{
                    token = await SecureStore.getItemAsync('token');
                }

                const response = await fetch(`http://${domain}:3000/api/recipes/allUserRecipes?user_id=${parsedUserId}`, {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json', 'Authorization': `Bearer ${token}`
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
            <SearchBar onSearchComplete={handleSearchResults}/>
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