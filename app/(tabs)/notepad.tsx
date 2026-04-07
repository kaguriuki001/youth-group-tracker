import { Text, View, ScrollView, TouchableOpacity } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { Ionicons } from "@expo/vector-icons";

export default function NotepadScreen() {
  const colors = useColors();

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        <View className="flex-row items-center justify-between mb-6">
          <View>
            <Text className="text-2xl font-bold text-foreground">Notepad</Text>
            <Text className="text-sm text-muted mt-1">Your personal notes</Text>
          </View>
          <TouchableOpacity className="w-12 h-12 rounded-lg bg-primary items-center justify-center">
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>

        <View className="bg-surface rounded-lg p-6 border border-border items-center justify-center min-h-96">
          <Ionicons name="document-text-outline" size={48} color={colors.muted} />
          <Text className="text-lg text-muted mt-4">No notes yet</Text>
          <Text className="text-sm text-muted text-center mt-2">Create your first note to get started</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
