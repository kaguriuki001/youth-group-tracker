import { ScrollView, Text, View, TouchableOpacity } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/lib/auth-provider";
import { useColors } from "@/hooks/use-colors";
import { Ionicons } from "@expo/vector-icons";

interface Docket {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  description: string;
  items: string[];
}

export default function DocketsScreen() {
  const { user } = useAuth();
  const colors = useColors();

  // Define dockets based on user role
  const dockets: Docket[] = [
    {
      id: "secretary",
      title: "Secretary Docket",
      icon: "document-text",
      color: "#0a7ea4",
      description: "Manage minutes, members & reminders",
      items: ["Minutes", "Member Registration", "Reminders", "Risk & Audit"],
    },
    {
      id: "treasurer",
      title: "Treasurer Docket",
      icon: "wallet",
      color: "#8B5CF6",
      description: "Track finances & budgets",
      items: ["Inflows", "Outflows", "Reports", "Committee"],
    },
    {
      id: "moderator",
      title: "Moderator Docket",
      icon: "person",
      color: "#EC4899",
      description: "Oversee all operations",
      items: ["Roles", "Approvals", "Reports", "Calendar"],
    },
    {
      id: "events",
      title: "Events Planning",
      icon: "calendar",
      color: "#F59E0B",
      description: "Plan & manage events",
      items: ["Create Event", "Participants", "Schedule", "Approvals"],
    },
    {
      id: "capacity",
      title: "Capacity Building",
      icon: "school",
      color: "#22C55E",
      description: "Training & development",
      items: ["Sessions", "Attendance", "Criteria", "AI Advisor"],
    },
    {
      id: "spiritual",
      title: "Spiritual Growth",
      icon: "heart",
      color: "#06B6D4",
      description: "Retreats & spiritual events",
      items: ["Retreats", "Prayer Sessions", "Bible Study", "Pilgrimages"],
    },
  ];

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-2xl font-bold text-foreground">Dockets</Text>
          <Text className="text-sm text-muted mt-1">Access all organizational functions</Text>
        </View>

        {/* Dockets Grid */}
        <View className="gap-4">
          {dockets.map((docket) => (
            <TouchableOpacity
              key={docket.id}
              className="rounded-lg p-4 border border-border bg-surface active:opacity-80"
              style={{ borderLeftWidth: 4, borderLeftColor: docket.color }}
            >
              <View className="flex-row items-start gap-3">
                <View
                  className="w-12 h-12 rounded-lg items-center justify-center"
                  style={{ backgroundColor: docket.color }}
                >
                  <Ionicons name={docket.icon} size={24} color="white" />
                </View>
                <View className="flex-1">
                  <Text className="text-lg font-semibold text-foreground">{docket.title}</Text>
                  <Text className="text-xs text-muted mt-1">{docket.description}</Text>
                  <View className="flex-row flex-wrap gap-2 mt-2">
                    {docket.items.map((item, idx) => (
                      <View
                        key={idx}
                        className="px-2 py-1 rounded"
                        style={{ backgroundColor: docket.color + "20" }}
                      >
                        <Text className="text-xs font-medium" style={{ color: docket.color }}>
                          {item}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
