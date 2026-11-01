import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    buttonContainer: {
        width: 120,
        height: 90,
        position: 'relative',
    },
    buttonBody: {
        width: 120,
        height: 40,
        backgroundColor: '#2a2a2aff', 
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
