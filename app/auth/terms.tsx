import { ScrollView, Text, View, TouchableOpacity, Switch } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";

export default function TermsScreen() {
  const [accepted, setAccepted] = useState(false);
  const router = useRouter();
  const colors = useColors();

  const handleAccept = () => {
    if (accepted) {
      router.push("/auth/organization-select" as any);
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Header */}
        <View className="px-4 py-6 border-b border-border">
          <Text className="text-2xl font-bold text-foreground">Terms & Conditions</Text>
          <Text className="text-sm text-muted mt-2">
            Please read and accept our terms before continuing
          </Text>
        </View>

        {/* Terms Content */}
        <View className="px-4 py-6 gap-4">
          <View>
            <Text className="text-lg font-semibold text-foreground mb-2">1. Purpose</Text>
            <Text className="text-sm text-muted leading-relaxed">
              The Catholic Youth Group Tracker is designed to organize youth group activities across
              the Archdiocese of Nairobi, facilitate communication, and maintain records of
              organizational decisions.
            </Text>
          </View>

          <View>
            <Text className="text-lg font-semibold text-foreground mb-2">2. User Eligibility</Text>
            <Text className="text-sm text-muted leading-relaxed">
              You must be at least 18 years old (or have parental consent), be a registered member
              of a Catholic youth group, and provide accurate information during registration.
            </Text>
          </View>

          <View>
            <Text className="text-lg font-semibold text-foreground mb-2">3. Data Privacy</Text>
            <Text className="text-sm text-muted leading-relaxed">
              Your personal information is encrypted and protected. We collect data to facilitate
              group management, track attendance, manage finances, and comply with organizational
              requirements. Data is retained for 7 years for audit purposes.
            </Text>
          </View>

          <View>
            <Text className="text-lg font-semibold text-foreground mb-2">4. Acceptable Use</Text>
            <Text className="text-sm text-muted leading-relaxed">
              You agree not to use the app for illegal purposes, harass other users, share false
              information, or violate Church teachings. All actions are logged for audit purposes.
            </Text>
          </View>

          <View>
            <Text className="text-lg font-semibold text-foreground mb-2">5. Financial Transactions</Text>
            <Text className="text-sm text-muted leading-relaxed">
              All financial contributions are voluntary. The Treasurer maintains transparent
              records. Financial data is protected and shared only with authorized committee
              members.
            </Text>
          </View>

          <View>
            <Text className="text-lg font-semibold text-foreground mb-2">6. Approval Workflows</Text>
            <Text className="text-sm text-muted leading-relaxed">
              Certain actions require approval from designated authorities (Moderator, Patron,
              Treasurer, etc.). All approvals are tracked and audited.
            </Text>
          </View>

          <View>
            <Text className="text-lg font-semibold text-foreground mb-2">7. Offline Functionality</Text>
            <Text className="text-sm text-muted leading-relaxed">
              The app supports offline operation. Core features work without internet. Data syncs
              automatically when connection is restored.
            </Text>
          </View>

          <View>
            <Text className="text-lg font-semibold text-foreground mb-2">8. Limitation of Liability</Text>
            <Text className="text-sm text-muted leading-relaxed">
              The Archdiocese is not liable for data loss, unauthorized access, service
              interruptions, or errors in the app. The app is provided "as is" without warranties.
            </Text>
          </View>

          <View>
            <Text className="text-lg font-semibold text-foreground mb-2">9. Termination</Text>
            <Text className="text-sm text-muted leading-relaxed">
              Your access may be terminated if you violate these terms, engage in illegal
              activities, or are no longer a member of the youth group.
            </Text>
          </View>

          <View className="bg-primary/10 rounded-lg p-4 mt-4">
            <Text className="text-sm text-foreground">
              For the complete Terms and Conditions, see the{" "}
              <Text className="font-semibold">TERMS_AND_CONDITIONS.md</Text> file.
            </Text>
          </View>
        </View>

        {/* Acceptance Section */}
        <View className="px-4 py-6 border-t border-border gap-4">
          <View className="flex-row items-center gap-3">
            <Switch
              value={accepted}
              onValueChange={setAccepted}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
            <Text className="flex-1 text-sm text-foreground">
              I have read and agree to the Terms and Conditions
            </Text>
          </View>

          <TouchableOpacity
            className={`w-full py-3 rounded-lg items-center justify-center ${
              accepted ? "bg-primary" : "bg-muted/30"
            }`}
            onPress={handleAccept}
            disabled={!accepted}
          >
            <Text
              className={`text-base font-semibold ${
                accepted ? "text-background" : "text-muted"
              }`}
            >
              Accept & Continue
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="w-full py-3 rounded-lg border border-border items-center justify-center"
            onPress={() => router.back()}
          >
            <Text className="text-base font-semibold text-foreground">Back</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
