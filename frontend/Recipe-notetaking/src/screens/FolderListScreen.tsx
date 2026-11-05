
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
//import { styles as folderStyle} from '../components/Folder/Folder.styles';
import FolderObject from '../components/Folder/Folder';
import LogoutButton from '@/components/LogoutButton/LogoutButton';
import SearchBar from '../components/SearchBar/searchbar';

//import {useFolder} from '../components/Folder/Folder.hook';
export const generateCustomString = (length: number): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    result += chars[randomIndex];
  }
  
  return result;
};

export default function FolderListScreen() {
    
    const numberOfFolders = 12; //this number should be coming from a global variable totalFoldersCreated or something like that.
    const foldersArray = Array(numberOfFolders).fill(null);

    return (
        <ScrollView style={styles.container}>
            <View>
                <LogoutButton/>
                <SearchBar/>
            </View> 
            <Text style={styles.headerTitle}>Recipe Folders</Text>
            <View style={styles.gridContainer}>
                {foldersArray.map((_, index) => (
                <View key={index} style={styles.gridItem}>
                    <FolderObject 
                        index={index} 
                        folderId={`folder-${index + 1}`} 
                        folderName={`${generateCustomString(5)}`} 
                    />
                </View>
                ))}
            </View>
        </ScrollView>
    );
}

const screenWidth = Dimensions.get('window').width;

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: '#f5f6f7', // #ed6b6bff 
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center', 
    },
    gridContainer: {
        flexDirection: 'row',     
        flexWrap: 'wrap',         
        justifyContent: 'center', 
        alignItems: 'center',     
        gap: 12,                  
    },
    gridItem: {
        width: (screenWidth - 240) / 3, 
        alignItems: 'center',          
        marginBottom: 16,
        //backgroundColor: '#57a0dfff',
    },
});