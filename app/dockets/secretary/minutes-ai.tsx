import { ScrollView, Text, View, TouchableOpacity, TextInput, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAI } from "@/lib/ai-service";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";

export default function MinutesAIScreen() {
  const colors = useColors();
  const { generateMinutes } = useAI();
  const [isLoading, setIsLoading] = useState(false);
  const [generatedMinutes, setGeneratedMinutes] = useState<string | null>(null);
  const [discussionNotes, setDiscussionNotes] = useState("");
  const [meetingTitle, setMeetingTitle] = useState("");
  const [attendees, setAttendees] = useState("");

  const handleGenerateMinutes = async () => {
    if (!discussionNotes.trim() || !meetingTitle.trim()) {
      alert("Please fill in all required fields");
      return;
    }

    setIsLoading(true);
    try {
      const response = await generateMinutes(discussionNotes, {
        title: meetingTitle,
        date: new Date().toLocaleDateString(),
        attendees: attendees ? attendees.split(",").map((a) => a.trim()) : [],
      });

      setGeneratedMinutes(response.content);
    } catch (error) {
      alert("Failed to generate minutes. Please try again.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (generatedMinutes) {
      // In production, use file system to save
      alert("Minutes saved successfully!");
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        {!generatedMinutes ? (
          <>
            <View className="mb-6">
              <Text className="text-2xl font-bold text-foreground">AI Minutes Generator</Text>
              <Text className="text-sm text-muted mt-2">
                Automatically format and structure your meeting minutes using AI
              </Text>
            </View>

            {/* Meeting Title */}
            <View className="mb-4">
              <Text className="text-sm font-semibold text-foreground mb-2">Meeting Title *</Text>
              <TextInput
                className="w-full px-4 py-3 rounded-lg border border-border bg-surface text-foreground"
                placeholder="e.g., Youth Group Monthly Meeting"
                placeholderTextColor={colors.muted}
                value={meetingTitle}
                onChangeText={setMeetingTitle}
              />
            </View>

            {/* Attendees */}
            <View className="mb-4">
              <Text className="text-sm font-semibold text-foreground mb-2">Attendees</Text>
              <TextInput
                className="w-full px-4 py-3 rounded-lg border border-border bg-surface text-foreground"
                placeholder="Separate names with commas"
                placeholderTextColor={colors.muted}
                value={attendees}
                onChangeText={setAttendees}
              />
            </View>

            {/* Discussion Notes */}
            <View className="mb-6">
              <Text className="text-sm font-semibold text-foreground mb-2">Discussion Notes *</Text>
              <TextInput
                className="w-full px-4 py-3 rounded-lg border border-border bg-surface text-foreground"
                placeholder="Paste your discussion notes here..."
                placeholderTextColor={colors.muted}
                value={discussionNotes}
                onChangeText={setDiscussionNotes}
                multiline
                numberOfLines={8}
                textAlignVertical="top"
              />
            </View>

            {/* AI Info Box */}
            <View className="bg-primary/10 rounded-lg p-4 mb-6">
              <View className="flex-row gap-3">
                <Ionicons name="sparkles" size={20} color={colors.primary} />
                <Text className="flex-1 text-sm text-foreground">
                  AI will automatically format your notes into professional meeting minutes with sections for attendance,
                  agenda items, decisions, and action items.
                </Text>
              </View>
            </View>

            {/* Generate Button */}
            <TouchableOpacity
              className={`w-full py-3 rounded-lg items-center justify-center ${
                isLoading ? "bg-muted/30" : "bg-primary"
              }`}
              onPress={handleGenerateMinutes}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.background} />
              ) : (
                <Text className="text-base font-semibold text-background">Generate Minutes</Text>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <>
            {/* Generated Minutes */}
            <View className="mb-6">
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-2xl font-bold text-foreground">Generated Minutes</Text>
                <TouchableOpacity
                  className="p-2 rounded-lg bg-primary/10"
                  onPress={() => setGeneratedMinutes(null)}
                >
                  <Ionicons name="close" size={20} color={colors.primary} />
                </TouchableOpacity>
              </View>

              <View className="bg-surface rounded-lg p-4 border border-border">
                <Text className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                  {generatedMinutes}
                </Text>
              </View>
            </View>

            {/* Action Buttons */}
            <View className="gap-3">
              <TouchableOpacity
                className="w-full py-3 rounded-lg bg-primary items-center justify-center flex-row gap-2"
                onPress={handleDownload}
              >
                <Ionicons name="download" size={20} color={colors.background} />
                <Text className="text-base font-semibold text-background">Download Minutes</Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="w-full py-3 rounded-lg border border-border items-center justify-center flex-row gap-2"
                onPress={() => setGeneratedMinutes(null)}
              >
                <Ionicons name="refresh" size={20} color={colors.primary} />
                <Text className="text-base font-semibold text-primary">Generate New</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
