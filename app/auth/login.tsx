import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/lib/auth-provider";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/use-colors";

export default function LoginScreen() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const { login } = useAuth();
  const router = useRouter();
  const colors = useColors();

  const handleSendOTP = async () => {
    if (!phone || phone.length < 10) {
      setError("Please enter a valid phone number");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // TODO: Call API to send OTP
      // For now, just move to OTP step
      setStep("otp");
    } catch (err) {
      setError("Failed to send OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp || otp.length < 4) {
      setError("Please enter a valid OTP");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      await login(phone, otp);
      router.replace("/auth/terms" as any);
    } catch (err) {
      setError("Invalid OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}>
        <View className="gap-6">
          {/* Header */}
          <View className="items-center gap-2 mb-8">
            <Text className="text-4xl font-bold text-foreground">Youth Group</Text>
            <Text className="text-base text-muted">Catholic Management System</Text>
          </View>

          {step === "phone" ? (
            <>
              {/* Phone Input */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Phone Number</Text>
                <TextInput
                  className="w-full px-4 py-3 rounded-lg border border-border bg-surface text-foreground"
                  placeholder="Enter your phone number"
                  placeholderTextColor={colors.muted}
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                  editable={!isLoading}
                />
              </View>

              {/* Error Message */}
              {error ? <Text className="text-sm text-error">{error}</Text> : null}

              {/* Send OTP Button */}
              <TouchableOpacity
                className="w-full py-3 rounded-lg bg-primary items-center justify-center"
                onPress={handleSendOTP}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color={colors.background} />
                ) : (
                  <Text className="text-base font-semibold text-background">Send OTP</Text>
                )}
              </TouchableOpacity>

              {/* Info Text */}
              <Text className="text-xs text-muted text-center">
                We'll send you a one-time password to verify your identity
              </Text>
            </>
          ) : (
            <>
              {/* OTP Input */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Enter OTP</Text>
                <Text className="text-xs text-muted">Sent to {phone}</Text>
                <TextInput
                  className="w-full px-4 py-3 rounded-lg border border-border bg-surface text-foreground text-center text-2xl tracking-widest"
                  placeholder="000000"
                  placeholderTextColor={colors.muted}
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otp}
                  onChangeText={setOtp}
                  editable={!isLoading}
                />
              </View>

              {/* Error Message */}
              {error ? <Text className="text-sm text-error">{error}</Text> : null}

              {/* Verify Button */}
              <TouchableOpacity
                className="w-full py-3 rounded-lg bg-primary items-center justify-center"
                onPress={handleVerifyOTP}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color={colors.background} />
                ) : (
                  <Text className="text-base font-semibold text-background">Verify OTP</Text>
                )}
              </TouchableOpacity>

              {/* Back Button */}
              <TouchableOpacity
                className="w-full py-3 rounded-lg border border-border items-center justify-center"
                onPress={() => {
                  setStep("phone");
                  setOtp("");
                  setError("");
                }}
                disabled={isLoading}
              >
                <Text className="text-base font-semibold text-foreground">Back</Text>
              </TouchableOpacity>

              {/* Resend OTP */}
              <Text className="text-xs text-muted text-center">
                Didn't receive OTP?{" "}
                <Text className="text-primary font-semibold" onPress={handleSendOTP}>
                  Resend
                </Text>
              </Text>
            </>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
