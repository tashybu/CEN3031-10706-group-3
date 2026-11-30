
import NewRecipeScreen from '../screens/NewRecipeScreen';
import { useLocalSearchParams } from 'expo-router';

export default function goto_NewRecipeScreen() {
    const { recipeId } = useLocalSearchParams<{
        recipeId?: string
    }>();

    return <NewRecipeScreen recipeId={recipeId} />;
}