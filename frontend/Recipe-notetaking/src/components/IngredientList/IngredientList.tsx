import React from 'react';
import { StyleSheet, View, Text, TextInput } from 'react-native';

interface FrostedBoxProps {
    title?: string;
    content: string[];
    onChangeContent: (newContent: string[]) => void; // Returns the updated array
}

export const IngredientBox = ({ 
    title, 
    content, 
    onChangeContent 
}: FrostedBoxProps) => {

    // Update a single line
    const updateLine = (text: string, index: number) => {
        const updated = [...content];
        updated[index] = text;
        onChangeContent(updated);
    };

    // Handle Enter to add a new line
    const handleKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && content[index] === '' && content.length > 1) {
            const updated = content.filter((_, i) => i !== index);
            onChangeContent(updated);
        }
    };

    const handleSumbit = (index: number) => {
        const updated = [...content];
        updated.splice(index + 1, 0, ''); // Insert empty line below
        onChangeContent(updated);
    };

    return (
        <View style={styles.boxContainer}>
            {title && <Text style={styles.title}>{title}</Text>}
            
            {content.map((item, index) => (
                <View key={index} style={styles.row}>
                    <Text style={styles.bullet}>•</Text>
                    <TextInput
                        style={styles.textInput}
                        value={item}
                        onChangeText={(text) => updateLine(text, index)}
                        onKeyPress={(e) => handleKeyPress(e, index)}
                        onSubmitEditing={() => handleSumbit(index)}
                        returnKeyType="next"
                        multiline={false} // Single line per row for a true checklist feel
                    />
                </View>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    boxContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.75)', // rgba(255, 255, 255, 0.75)
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.4)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 12,
        color: '#222',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    bullet: {
        fontSize: 20,
        marginRight: 8,
        fontWeight: 'bold',
        color: '#2a2a2aff', // #444
    },
    textInput: {
        flex: 1,
        fontSize: 16,
        color: '#333',
        paddingVertical: 4,
    },
});