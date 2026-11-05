

// Here we should render the list of Recipes stored in a particular folder

import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import RecipeObject from '../components/RecipeObject/RecipeObject';

export default function RecipeListScreen() {

    const { folderId, folderName } = useLocalSearchParams<{ 
        folderId: string; 
        folderName: string; 
    }>();

    const numberOfRecipes = 120; //this number should be coming from the current folder opened which stores recipes.
    const recipesArray = Array(numberOfRecipes).fill(null);

    return  (
        <ScrollView style={styles.container}> 
            <Text style={styles.headerTitle}>Recipe List from folder: {folderName}</Text>
            <View style={styles.listContainer}>
                {recipesArray.map((_, index) => (
                <View key={index} style={styles.listItem}>
                    <RecipeObject 
                        index={index} 
                        recipeObjectId={`recipe-${index + 1}`} 
                        recipeName={`Recipe Name`} 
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