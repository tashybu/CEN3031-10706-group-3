import { useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';

export const useButton = () => {

    //const [isOpen, setIsOpen] = useState(false);
    const router = useRouter();

    const handleButtonPress = () => {
        //setIsOpen((prev) => !prev);
        console.log(`Loggin out`);
        router.push({
            pathname: '/goto_LoginScreen', 
            //params: { folderId, folderName }, 
        });
    };

    return {
        //isOpen,
        handleButtonPress,
    };
};