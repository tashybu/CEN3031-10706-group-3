
// Here we should render the list of Recipes stored in a particular folder
import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import RecipeObject from '../components/RecipeObject/RecipeObject';
import { domain } from '../globals';

export default function CurrentFolderRecipeListScreen() {

    const { folderId, folderName } = useLocalSearchParams<{ 
        folderId: string; 
        folderName: string; 
    }>();

    const parsedfolderId = folderId ? Number.parseInt(folderId, 10) : null;
    const [folderRecipes, setfolderRecipes] = useState<string[]>([]);
    //console.log("CurrentFolderRecipesScreen -> folderId is: ", folderId);
    //console.log("CurrentFolderRecipesScreen -> recipe names are: ", folderRecipes);

    const router = useRouter();
    
    useEffect(() => {
        async function loadFolderRecipes() {
            try {
                const response = await fetch(`http://${domain}:3000/api/folder/getUserFolderRecipes?folder_id=${parsedfolderId}`, { // LATER IT CAN BE userFolderRecipesAndSubfolders?
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                    },
                });

                const data = await response.json();
                //console.log("CurrenFolderRecipesScreen -> RAW DATA RECEIVED FROM BACKEND:", data);
                setfolderRecipes(data);
            } 
            catch (error) {
                console.error("Failed to fetch folders:", error);
            }
        }
        loadFolderRecipes().catch((error) => {
            console.error("Unhandled error in loadFolderRecipes:", error);
        });
    }, [parsedfolderId]);

    return  (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}> 
            <View style={styles.listContainer}>
                {folderRecipes.map((folder: any, index) => (
                <View key={index} style={styles.listItem}>
                    <RecipeObject 
                        index={index} 
                        recipeObjectId={folder.recipe_id}
                        recipeName={folder.name} 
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
        backgroundColor: '#f2ebd0ff', //#ed6b6bff  #f3f4f6ff
    },
    contentContainer: {
        padding: 16,
        paddingBottom: 40,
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