import React, { useState } from "react";
import { View, Text, ScrollView, TextInput, TouchableOpacity, Image, Alert } from "react-native";
import { ScreenContainer } from "@/components/screen-container";

/**
 * Letterhead Manager Component
 * Allows Secretary or Moderator to upload and customize organization letterhead
 * Letterhead will be included in all exported documents (minutes, reports, financial statements)
 */
export default function LetterheadManager() {
  const [organizationName, setOrganizationName] = useState("Holy Family Basilica");
  const [organizationSubtitle, setOrganizationSubtitle] = useState("Catholic Youth Group");
  const [address, setAddress] = useState("Nairobi, Kenya");
  const [phone, setPhone] = useState("+254712345678");
  const [email, setEmail] = useState("holyfamily@nairobi.org");
  const [website, setWebsite] = useState("www.holyfamily.org");
  const [footerText, setFooterText] = useState("© 2026 Holy Family Basilica. All rights reserved.");
  const [logoUrl, setLogoUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleUploadLogo = () => {
    Alert.alert("Upload Logo", "Select logo from device or Google Drive");
  };

  const handleSaveLetterhead = async () => {
    setIsSaving(true);
    try {
      // API call to save letterhead
      console.log("Saving letterhead:", {
        organizationName,
        organizationSubtitle,
        address,
        phone,
        email,
        website,
        footerText,
        logoUrl,
      });
      Alert.alert("Success", "Letterhead saved successfully!");
    } catch (error) {
      Alert.alert("Error", "Failed to save letterhead");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePreview = () => {
    Alert.alert("Preview", "Letterhead preview will appear here");
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="p-4">
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Letterhead Manager</Text>
            <Text className="text-sm text-muted">
              Customize your organization letterhead for all exported documents
            </Text>
          </View>

          {/* Logo Section */}
          <View className="bg-surface rounded-lg p-4 gap-3">
            <Text className="text-lg font-semibold text-foreground">Organization Logo</Text>
            {logoUrl ? (
              <Image source={{ uri: logoUrl }} style={{ width: 100, height: 100 }} className="rounded" />
            ) : (
              <View className="w-24 h-24 bg-border rounded items-center justify-center">
                <Text className="text-muted text-xs">No logo</Text>
              </View>
            )}
            <TouchableOpacity
              onPress={handleUploadLogo}
              className="bg-primary px-4 py-2 rounded-lg items-center"
            >
              <Text className="text-white font-semibold">Upload Logo</Text>
            </TouchableOpacity>
          </View>

          {/* Organization Details */}
          <View className="bg-surface rounded-lg p-4 gap-4">
            <Text className="text-lg font-semibold text-foreground">Organization Details</Text>

            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">Organization Name *</Text>
              <TextInput
                value={organizationName}
                onChangeText={setOrganizationName}
                placeholder="e.g., Holy Family Basilica"
                className="border border-border rounded-lg p-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">Subtitle</Text>
              <TextInput
                value={organizationSubtitle}
                onChangeText={setOrganizationSubtitle}
                placeholder="e.g., Catholic Youth Group"
                className="border border-border rounded-lg p-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">Address</Text>
              <TextInput
                value={address}
                onChangeText={setAddress}
                placeholder="Full address"
                className="border border-border rounded-lg p-3 text-foreground"
                placeholderTextColor="#999"
                multiline
              />
            </View>

            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">Phone</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="+254..."
                className="border border-border rounded-lg p-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="email@example.com"
                className="border border-border rounded-lg p-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>

            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">Website</Text>
              <TextInput
                value={website}
                onChangeText={setWebsite}
                placeholder="www.example.com"
                className="border border-border rounded-lg p-3 text-foreground"
                placeholderTextColor="#999"
              />
            </View>
          </View>

          {/* Footer Section */}
          <View className="bg-surface rounded-lg p-4 gap-3">
            <Text className="text-lg font-semibold text-foreground">Document Footer</Text>
            <TextInput
              value={footerText}
              onChangeText={setFooterText}
              placeholder="Footer text for all documents"
              className="border border-border rounded-lg p-3 text-foreground"
              placeholderTextColor="#999"
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Preview Section */}
          <TouchableOpacity
            onPress={handlePreview}
            className="bg-primary/20 border border-primary rounded-lg p-4 items-center"
          >
            <Text className="text-primary font-semibold">Preview Letterhead</Text>
          </TouchableOpacity>

          {/* Action Buttons */}
          <View className="gap-3 pb-6">
            <TouchableOpacity
              onPress={handleSaveLetterhead}
              disabled={isSaving}
              className={`${isSaving ? "bg-primary/50" : "bg-primary"} px-6 py-3 rounded-lg items-center`}
            >
              <Text className="text-white font-semibold">{isSaving ? "Saving..." : "Save Letterhead"}</Text>
            </TouchableOpacity>

            <TouchableOpacity className="bg-surface border border-border px-6 py-3 rounded-lg items-center">
              <Text className="text-foreground font-semibold">Cancel</Text>
            </TouchableOpacity>
          </View>

          {/* Info Box */}
          <View className="bg-success/10 border border-success rounded-lg p-3 mb-6">
            <Text className="text-xs text-success">
              ℹ️ This letterhead will be automatically included in all exported documents including minutes,
              financial reports, and quarterly reports.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
