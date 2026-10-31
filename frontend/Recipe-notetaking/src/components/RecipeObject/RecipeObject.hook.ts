import { useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';

interface UseFolderParams {
  recipeObjectId: string;
  recipeName: string;
}

export const useRecipe = ({ recipeObjectId, recipeName }: UseFolderParams) => {

    const [isFavorite, setIsFavorite] = useState<boolean>(false);
    const [isOpen, setIsOpen] = useState(false);
    const router = useRouter();

    const handleRecipePress = () => {
        setIsOpen((prev) => !prev);
        console.log(`Expanding ${recipeObjectId}`);
        // router.push({
        //     pathname: '/folder-details', // Make sure this file exists in your app/router folder!
        //     params: { folderId, folderName },
        // });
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
        handleRecipePress,
        // handleFavoriteToggle,
        // handleDeletePress,
    };
};