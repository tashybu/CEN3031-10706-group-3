import { View, Text, TouchableOpacity } from 'react-native'; // Make sure to import View and Text from react-native
import { styles } from './Folder.styles';
import { useFolder } from './Folder.hook';

interface FolderObjectProps {
    index: number;
    folderId: string;
    folderName: string;
}

export default function FolderObject({ index, folderId, folderName }: FolderObjectProps) {
    const { handleFolderPress } = useFolder({
        folderId,
        folderName,
    });
    return (
        <TouchableOpacity onPress={handleFolderPress} style={styles.folderContainer}>
            <View style={styles.backTab} />
            <View style={styles.folderBody}>
                <Text style={styles.folderText}>
                    {folderName} ({index + 1})
                </Text>
            </View>
        </TouchableOpacity>
    );
}