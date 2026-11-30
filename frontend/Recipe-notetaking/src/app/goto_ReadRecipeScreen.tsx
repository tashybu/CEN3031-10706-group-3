import { useLocalSearchParams } from 'expo-router';
import ReadRecipeScreen from '../screens/ReadRecipeScreen';

export default function goto_ReadRecipeScreen() {
    const { recipeId } = useLocalSearchParams<{
        recipeId: string;
    }>();

    return <ReadRecipeScreen recipeId={recipeId} />;
}