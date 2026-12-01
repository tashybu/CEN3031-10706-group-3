
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { domain } from '../globals';

import FolderObject from '../components/Folder/Folder';
import LogoutButton from '@/components/LogoutButton/LogoutButton';
import NewRecipeButton from '../components/NewRecipeButton/NewRecipeButton';


export default function FolderListScreen() {
    const [folderNames, setFolderNames] = useState<string[]>([]);
    const router = useRouter();

    const { username } = useLocalSearchParams<{ 
        username: string;  
    }>();

    //const parsedUserId = userId ? Number.parseInt(userId, 10) : null;
    
    //console.log("FolderListScreen -> Folder names are: ", folderNames);

    useEffect(() => {
        async function loadUserFolders() {
            try {
                const token = Platform.OS === 'web' ? localStorage.getItem('token') : await SecureStore.getItemAsync('token');

                if (!token) {
                    router.replace('/');
                    return;
                }

                console.log('Token read on FolderListScreen:', token ? 'present' : 'missing');

                const response = await fetch(`http://${domain}:3000/api/folder/getUserFolders`, {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': `Bearer ${token}`,
                    },
                });

                if (!response.ok) {
                    console.error('Failed to fetch folders, status:', response.status);
                    return;
                }

                const data = await response.json();
                console.log("FolderListScreen -> data is: ", data);
                setFolderNames(data);
            } 
            catch (error) {
                console.error("Failed to fetch folders:", error);
            }
        }
        loadUserFolders();
    }, []);

    const handle_allRecipesButton = async () => {
        // console.log(`using All Recipes button`);
        // console.log("from FolderListCreen.tsx -> userId is: ", userId);
        router.push({
            pathname: '/goto_allRecipeListScreen', 
        });
    }

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.headerTitle}>Welcome {username}</Text>
            <View>
                <LogoutButton/>
                <TouchableOpacity 
                    onPress={handle_allRecipesButton}
                    style={styles.allRecipesButton}
                >
                    <Text style={styles.buttonText}>All Recipes</Text>
                </TouchableOpacity>
                <NewRecipeButton/>
            </View>
            <View style={styles.gridContainer}>
                {folderNames.map((folder: any, index) => (
                <View key={folder.folder_id || index} style={styles.gridItem}>
                    <FolderObject
                        index={index}
                        folderId={folder.folder_id}
                        folderName={folder.name}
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
        fontSize: 48,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
        alignItems: 'center',
        //gap: 12,   
        marginTop: 40,
    },
    gridItem: {
        //width: (screenWidth - 240) / 3,
        width: '30%',
        //margin: '1.5%', 
        alignItems: 'center',
        marginBottom: 16,
        //backgroundColor: '#57a0dfff',
    },
    allRecipesButton: {
        width: 240,
        height: 40,
        backgroundColor: '#2a2a2aff', 
        borderRadius: 8,  
        position: 'absolute',
        bottom: 0,
        left: '50%',
        marginLeft: -120,
        padding: 6,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonText: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#ffffff'
    },
});