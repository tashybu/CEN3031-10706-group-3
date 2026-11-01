import { View, Text, TouchableOpacity } from 'react-native';
import { styles } from './LogoutButton.styles';
import { useButton } from './LogoutButton.hook';

export default function LogoutButton() {
    const { handleButtonPress } = useButton();
    return (
        <TouchableOpacity onPress={handleButtonPress} style={styles.buttonContainer}>
            <View style={styles.buttonBody}>
                <Text style={styles.folderText}>
                    {'Logout'} 
                </Text>
            </View>
        </TouchableOpacity>
    );
}