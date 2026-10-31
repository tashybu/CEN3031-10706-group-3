import { StyleSheet, View, Text } from 'react-native';

export const styles = StyleSheet.create({
    folderContainer: {
        width: 120,
        height: 90,
        position: 'relative',
    },
    backTab: {
        width: 50,
        height: 18,
        backgroundColor: '#eec35f', 
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
        position: 'absolute',
        top: 2,
        left: 0,
        borderWidth: 2,
        borderColor: '#dca832',
    },
    folderBody: {
        width: 120,
        height: 76,
        backgroundColor: '#eec35f', 
        borderRadius: 8,
        borderTopLeftRadius: 0,   
        position: 'absolute',
        bottom: 0,
        left: 0,
        padding: 6,
        justifyContent: 'center',
        
        // Waydroid-safe shadow/elevation simulation
        borderWidth: 2,
        borderColor: '#dca832', 
    },
    folderText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#555',
    },
});
