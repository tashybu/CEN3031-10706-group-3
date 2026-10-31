import { StyleSheet, View, Text, Dimensions } from 'react-native';

const screenWidth = Dimensions.get('window').width;

export const styles = StyleSheet.create({
    folderContainer: {
        width: screenWidth - 30,
        height: 90,
        position: 'relative',
    },
    recipeObjectBody: {
        width: (screenWidth - 30),
        height: 90,
        //backgroundColor: '#d1d1d1ff', 
        backgroundColor:'rgba(208, 207, 207, 0.8)',
        backdropFilter: 'blur(10px)',
        borderRadius: 8,
        position: 'absolute',
        bottom: 0,
        left: 0,
        padding: 6,
        justifyContent: 'center',
        
    },
    recipeText: {
        fontSize: 28,
        fontWeight: 'bold',
        textAlignVertical: 'center',
        color: '#212121ff',
    },
});
