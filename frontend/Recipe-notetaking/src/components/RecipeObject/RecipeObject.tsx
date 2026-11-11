import { View, Text, TouchableOpacity } from 'react-native';
import { styles } from './RecipeObject.styles';
import { useRecipe } from './RecipeObject.hook';

type RecipeObjectProps = {
    index: number;
    recipeObjectId: string;
    recipeName: string;
}

export default function RecipeObject({ index, recipeObjectId, recipeName }: RecipeObjectProps) {
    const { handleRecipePress } = useRecipe({
        recipeObjectId,
        recipeName,
    });
    return (
        <TouchableOpacity onPress={handleRecipePress} style={styles.folderContainer}>
            <View style={styles.recipeObjectBody}>
                <Text style={styles.recipeText}>
                    {index + 1}{". "}{recipeName} 
                </Text>
            </View>
        </TouchableOpacity>
    );
}