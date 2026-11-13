import { useState } from 'react';
import { View, StyleSheet, ScrollView,Text } from 'react-native';

export default function NewRecipeScreen() {
    // const [ingredients, setIngredients] = useState([
    //     'first ingredient',
    //     'second ingredient',
    //     'third ingredient'
    // ]);

    return (
        <ScrollView style={styles.container}> 
            <Text style={styles.headerTitle}>All Recipes List</Text>
            {/* <IngredientBox 
                title="Ingredients"
                content={ingredients}
                onChangeContent={setIngredients}
            /> */}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f2ebd0ff', // 
        padding: 20,
        // justifyContent: 'center',
    },
        headerTitle: {
        fontSize: 36,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
    },
});

//TODO: new to finish this screen for when the user wants to create a new BLANK recipe