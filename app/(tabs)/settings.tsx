import { Text, View, ScrollView, TouchableOpacity, Switch } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/lib/auth-provider";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";

export default function SettingsScreen() {
  const { user, logout, currentOutstation } = useAuth();
  const router = useRouter();
  const colors = useColors();
  const colorScheme = useColorScheme();
  const [darkMode, setDarkMode] = useState(colorScheme === "dark");

  const handleLogout = async () => {
    await logout();
    router.replace("/(tabs)" as any);
  };

  const SettingItem = ({
    icon,
    title,
    subtitle,
    onPress,
    rightElement,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    rightElement?: React.ReactNode;
  }) => (
    <TouchableOpacity
      className="flex-row items-center justify-between py-4 px-4 border-b border-border"
      onPress={onPress}
    >
      <View className="flex-row items-center gap-3 flex-1">
        <View className="w-10 h-10 rounded-lg bg-primary/10 items-center justify-center">
          <Ionicons name={icon} size={20} color={colors.primary} />
        </View>
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground">{title}</Text>
          {subtitle && <Text className="text-xs text-muted mt-1">{subtitle}</Text>}
        </View>
      </View>
      {rightElement}
    </TouchableOpacity>
  );

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        <View className="px-4 py-6 border-b border-border">
          <Text className="text-2xl font-bold text-foreground">Settings</Text>
        </View>

        <View className="mt-4">
          <Text className="text-xs font-semibold text-muted px-4 mb-3">PROFILE</Text>
          <SettingItem
            icon="person-circle"
            title={user?.name || "User"}
            subtitle={user?.email}
          />
          <SettingItem
            icon="location"
            title={currentOutstation?.name || "Select Organization"}
            subtitle="Tap to change"
          />
        </View>

        <View className="mt-6">
          <Text className="text-xs font-semibold text-muted px-4 mb-3">PREFERENCES</Text>
          <SettingItem
            icon="moon"
            title="Dark Mode"
            rightElement={
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            }
          />
          <SettingItem
            icon="language"
            title="Language"
            subtitle="English"
          />
          <SettingItem
            icon="notifications"
            title="Notifications"
            subtitle="Manage notification settings"
          />
        </View>

        <View className="mt-6">
          <Text className="text-xs font-semibold text-muted px-4 mb-3">DATA & STORAGE</Text>
          <SettingItem
            icon="cloud-offline"
            title="Offline Mode"
            subtitle="Synced 2 hours ago"
          />
          <SettingItem
            icon="trash"
            title="Clear Cache"
            subtitle="Free up storage space"
          />
        </View>

        <View className="mt-6">
          <Text className="text-xs font-semibold text-muted px-4 mb-3">ABOUT</Text>
          <SettingItem
            icon="information-circle"
            title="App Version"
            subtitle="1.0.0"
          />
          <SettingItem
            icon="help-circle"
            title="Help & Support"
            subtitle="Get help or report issues"
          />
          <SettingItem
            icon="document-text"
            title="Privacy Policy"
            subtitle="Read our privacy policy"
          />
        </View>

        <View className="mt-8 px-4 mb-6">
          <TouchableOpacity
            className="w-full py-3 rounded-lg bg-error items-center justify-center"
            onPress={handleLogout}
          >
            <Text className="text-base font-semibold text-background">Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
