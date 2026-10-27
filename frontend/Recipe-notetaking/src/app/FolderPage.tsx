import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default function FolderPage() {
  const numberOfFolders = 12;
  const foldersArray = Array(numberOfFolders).fill(null);

  return (
    <ScrollView style={styles.container}>
        <Text style={styles.headerTitle}>Recipe Folders</Text>
        {/* The Grid Container */}
        <View style={styles.gridContainer}>
            {foldersArray.map((_, index) => (
            <View key={index} style={styles.gridItem}>
                
                {/* Render your custom folder design inside each grid item */}
                <View style={styles.folderContainer}>
                <View style={styles.backTab} />
                <View style={styles.folderBody}>
                    <Text style={styles.folderText}>{index + 1}</Text>
                </View>
                </View>

            </View>
            ))}
        </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: '#ffff',
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    input: {
        height: 40,
        borderColor: 'gray',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        marginBottom: 20,
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    gridItem: {
        width: '30%', // 3 folders per row
        marginBottom: 20,
    },
/////////////////////////
    centerContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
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
        borderTopLeftRadius: 0,    // Flattens the corner right below the tab
        position: 'absolute',
        bottom: 0,
        left: 0,
        padding: 12,
        justifyContent: 'center',
        
        // Waydroid-safe shadow/elevation simulation
        borderWidth: 2,
        borderColor: '#dca832', 
    },
    folderText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#555',
    },
    headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center', // Centers the text within its layout box
  },
});