import { ScrollView, Text, View, TouchableOpacity, Image } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/lib/auth-provider";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { Ionicons } from "@expo/vector-icons";

interface QuickAction {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  route: any;
  description?: string;
}

export default function HomeScreen() {
  const { user, currentOutstation, isAuthenticated } = useAuth();
  const router = useRouter();
  const colors = useColors();

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="p-6 justify-center items-center">
        <TouchableOpacity
          className="px-6 py-3 rounded-lg bg-primary"
                onPress={() => router.push("/(tabs)" as any)}
        >
          <Text className="text-base font-semibold text-background">Login</Text>
        </TouchableOpacity>
      </ScreenContainer>
    );
  }

  // Define quick actions based on user role
  // This will be customized per role later
  const quickActions: QuickAction[] = [
    {
      id: "minutes",
      title: "Minutes",
      icon: "document-text",
      color: "#0a7ea4",
      route: "/(tabs)/dockets" as any,
      description: "Create & manage meeting minutes",
    },
    {
      id: "members",
      title: "Members",
      icon: "people",
      color: "#22C55E",
      route: "/(tabs)/dockets" as any,
      description: "Register & manage members",
    },
    {
      id: "events",
      title: "Events",
      icon: "calendar",
      color: "#F59E0B",
      route: "/(tabs)/dockets" as any,
      description: "Plan events & activities",
    },
    {
      id: "finances",
      title: "Finances",
      icon: "wallet",
      color: "#8B5CF6",
      route: "/(tabs)/dockets" as any,
      description: "Track income & expenses",
    },
    {
      id: "reminders",
      title: "Reminders",
      icon: "notifications",
      color: "#EC4899",
      route: "/(tabs)/dockets" as any,
      description: "Send member reminders",
    },
    {
      id: "reports",
      title: "Reports",
      icon: "bar-chart",
      color: "#06B6D4",
      route: "/(tabs)/dockets" as any,
      description: "View & create reports",
    },
  ];

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header */}
        <View className="mb-6">
          <Text className="text-2xl font-bold text-foreground">
            Welcome, {user?.name || "Member"}
          </Text>
          {currentOutstation && (
            <Text className="text-sm text-muted mt-1">{currentOutstation.name}</Text>
          )}
        </View>

        {/* Quick Stats */}
        <View className="flex-row gap-4 mb-6">
          <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
            <Text className="text-xs text-muted mb-1">Members</Text>
            <Text className="text-2xl font-bold text-foreground">124</Text>
          </View>
          <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
            <Text className="text-xs text-muted mb-1">Events</Text>
            <Text className="text-2xl font-bold text-foreground">8</Text>
          </View>
          <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
            <Text className="text-xs text-muted mb-1">Balance</Text>
            <Text className="text-2xl font-bold text-success">KES 45K</Text>
          </View>
        </View>

        {/* Quick Actions Grid */}
        <View className="gap-4">
          <Text className="text-lg font-semibold text-foreground">Quick Actions</Text>

          <View className="flex-row flex-wrap gap-3">
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.id}
                className="flex-1 min-w-[45%] rounded-lg p-4 items-center justify-center"
                style={{ backgroundColor: action.color, opacity: 0.9 }}
                onPress={() => router.push(action.route)}
              >
                <Ionicons name={action.icon} size={32} color="white" />
                <Text className="text-xs font-semibold text-white mt-2 text-center">
                  {action.title}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Activity */}
        <View className="mt-8 gap-3">
          <Text className="text-lg font-semibold text-foreground">Recent Activity</Text>

          {[1, 2, 3].map((i) => (
            <View
              key={i}
              className="bg-surface rounded-lg p-4 border border-border flex-row items-center gap-3"
            >
              <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center">
                <Ionicons name="checkmark-circle" size={20} color="#0a7ea4" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-foreground">Meeting Minutes</Text>
                <Text className="text-xs text-muted">2 hours ago</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
