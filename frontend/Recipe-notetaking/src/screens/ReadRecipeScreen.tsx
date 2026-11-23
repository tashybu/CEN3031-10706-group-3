//import React from 'react';
import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { IngredientBox } from '../components/IngredientList/IngredientList';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export default function ReadRecipeScreen() {
    const [ingredients, setIngredients] = useState([
        'first ingredient',
        'second ingredient',
        'third ingredient'
    ]);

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
        <View style={styles.container}>
            <IngredientBox 
                title="Ingredients" 
                content={ingredients}
                onChangeContent={setIngredients}
            />

            {/* Save as PDF */}
            <TouchableOpacity style={styles.toPDFButton} onPress={recipeToPDF}>
                <Text style={styles.toPDFButtonText}>Save as PDF</Text>
            </TouchableOpacity>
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