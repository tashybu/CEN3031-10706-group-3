//import React from 'react';
import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { IngredientBox } from '../components/IngredientList/IngredientList';

export default function ReadRecipeScreen() {
    const [ingredients, setIngredients] = useState([
        'first ingredient',
        'second ingredient',
        'third ingredient'
    ]);

    return (
        <View style={styles.container}>
            <IngredientBox 
                title="Ingredients" 
                content={ingredients}
                onChangeContent={setIngredients}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f2ebd0ff', // #f3f4f6ff light background to make the frosted glass pop
        padding: 20,
        justifyContent: 'center',
    },
});