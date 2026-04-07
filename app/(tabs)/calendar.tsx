import { Text, View, ScrollView } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

export default function CalendarScreen() {
  const colors = useColors();

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        <View className="mb-6">
          <Text className="text-2xl font-bold text-foreground">Calendar</Text>
          <Text className="text-sm text-muted mt-1">View upcoming events</Text>
        </View>

        <View className="bg-surface rounded-lg p-6 border border-border items-center justify-center min-h-96">
          <Text className="text-lg text-muted">Calendar feature coming soon</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
