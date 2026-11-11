import { View, Text, TouchableOpacity } from 'react-native';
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
                    {folderName} 
                </Text>
            </View>
        </TouchableOpacity>
    );
}
//({index + 1}) next to {folderName} to show the index