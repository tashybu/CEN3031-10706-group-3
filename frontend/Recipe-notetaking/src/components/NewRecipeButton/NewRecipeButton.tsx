import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

export const useButton = () => {
    const router = useRouter();
    const handleButtonPress = () => {
        //setIsOpen((prev) => !prev);
        console.log(`Loggin out`);
        router.push({
            pathname: './goto_NewRecipeScreen', 
            //params: { folderId, folderName }, 
        });
    };

    return {
        handleButtonPress,
    };
};

export default function NewRecipeButton() {
    const { handleButtonPress } = useButton();
    return (
        <TouchableOpacity onPress={handleButtonPress} style={styles.buttonContainer}>
            <View style={styles.buttonBody}>
                <Text style={styles.folderText}>
                    {'New Recipe'} 
                </Text>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    buttonContainer: {
        width: 120,
        height: 90,
        position: 'relative',
    },
    buttonBody: {
        width: 120,
        height: 40,
        backgroundColor: '#5c4484ff', 
        borderRadius: 8,  
        position: 'absolute',
        bottom: 0,
        left: 0,
        padding: 6,
        justifyContent: 'center',
        // borderWidth: 2,
        // borderColor: '#dca832', 
    },
    folderText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#e4e4e4ff',
        textAlign: 'center'
    },
});
