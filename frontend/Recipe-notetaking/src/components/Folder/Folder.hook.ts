import { useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';

type UseFolderParams = {
  folderId: string;
  folderName: string;
}

export const useFolder = ({ folderId, folderName }: UseFolderParams) => {
//export const useFolder = () => {
    const [isFavorite, setIsFavorite] = useState<boolean>(false);
    const [isOpen, setIsOpen] = useState(false);
    const router = useRouter();

    const handleFolderPress = () => {
        setIsOpen((prev) => !prev);
        //console.log(`Expanding ${folderId}`);
        router.push({
            pathname: '/goto_CurrentFolderRecipeListScreen', 
            params: { folderId, folderName },
        });
    };

    // const handleFavoriteToggle = () => {
    //     setIsFavorite((prev) => !prev);
    // };

    // const handleDeletePress = () => {
    //     Alert.alert(
    //     'Delete Folder',
    //     `Are you sure you want to delete "${folderName}"?`,
    //     [
    //         { text: 'Cancel', style: 'cancel' },
    //         { 
    //         text: 'Delete', 
    //         style: 'destructive', 
    //         onPress: () => console.log(`Deleted folder ${folderId}`) 
    //         },
    //     ]
    //     );
    // };

    return {
        isFavorite,
        isOpen,
        handleFolderPress,
//        handleFavoriteToggle,
//        handleDeletePress,
    };
};