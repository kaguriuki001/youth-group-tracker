import { ScrollView, Text, View, TouchableOpacity, TextInput, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { useAuth } from "@/lib/auth-provider";
import { useState, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";

interface Parish {
  id: number;
  name: string;
  location: string;
}

interface Outstation {
  id: number;
  name: string;
  parishId: number;
}

export default function OrganizationSelectScreen() {
  const [step, setStep] = useState<"parish" | "outstation">("parish");
  const [selectedParish, setSelectedParish] = useState<Parish | null>(null);
  const [searchParish, setSearchParish] = useState("");
  const [searchOutstation, setSearchOutstation] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const colors = useColors();
  const { selectOrganization } = useAuth();

  // Mock data - in production, fetch from API
  const parishes: Parish[] = [
    { id: 1, name: "Holy Family Basilica", location: "Nairobi" },
    { id: 2, name: "St. Stephen Cathedral", location: "Nairobi" },
    { id: 3, name: "Christ the King", location: "Nairobi" },
    { id: 4, name: "St. Joseph", location: "Nairobi" },
    { id: 5, name: "Our Lady of Fatima", location: "Nairobi" },
  ];

  const outstations: Outstation[] = [
    { id: 1, name: "Youth Group A", parishId: 1 },
    { id: 2, name: "Youth Group B", parishId: 1 },
    { id: 3, name: "Youth Group C", parishId: 2 },
    { id: 4, name: "Youth Group D", parishId: 2 },
  ];

  const filteredParishes = parishes.filter((p) =>
    p.name.toLowerCase().includes(searchParish.toLowerCase())
  );

  const filteredOutstations = outstations
    .filter((o) => o.parishId === selectedParish?.id)
    .filter((o) => o.name.toLowerCase().includes(searchOutstation.toLowerCase()));

  const handleSelectParish = (parish: Parish) => {
    setSelectedParish(parish);
    setStep("outstation");
  };

  const handleSelectOutstation = async (outstation: Outstation) => {
    setIsLoading(true);
    try {
      await selectOrganization(selectedParish!.id, outstation.id);
      router.replace("/(tabs)" as any);
    } catch (error) {
      console.error("Failed to select organization:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        {step === "parish" ? (
          <>
            {/* Header */}
            <View className="mb-6">
              <Text className="text-2xl font-bold text-foreground">Select Your Parish</Text>
              <Text className="text-sm text-muted mt-2">
                Choose the parish where your youth group is registered
              </Text>
            </View>

            {/* Search */}
            <View className="mb-6">
              <TextInput
                className="w-full px-4 py-3 rounded-lg border border-border bg-surface text-foreground"
                placeholder="Search parishes..."
                placeholderTextColor={colors.muted}
                value={searchParish}
                onChangeText={setSearchParish}
              />
            </View>

            {/* Parish List */}
            <View className="gap-3">
              {filteredParishes.length > 0 ? (
                filteredParishes.map((parish) => (
                  <TouchableOpacity
                    key={parish.id}
                    className="p-4 rounded-lg border border-border bg-surface flex-row items-center justify-between active:opacity-80"
                    onPress={() => handleSelectParish(parish)}
                  >
                    <View className="flex-1">
                      <Text className="text-base font-semibold text-foreground">{parish.name}</Text>
                      <Text className="text-xs text-muted mt-1">{parish.location}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={colors.primary} />
                  </TouchableOpacity>
                ))
              ) : (
                <View className="py-8 items-center">
                  <Ionicons name="search" size={48} color={colors.muted} />
                  <Text className="text-lg text-muted mt-4">No parishes found</Text>
                </View>
              )}
            </View>
          </>
        ) : (
          <>
            {/* Header */}
            <View className="mb-6">
              <TouchableOpacity
                className="flex-row items-center gap-2 mb-4"
                onPress={() => {
                  setStep("parish");
                  setSearchOutstation("");
                }}
              >
                <Ionicons name="chevron-back" size={20} color={colors.primary} />
                <Text className="text-base font-semibold text-primary">Back</Text>
              </TouchableOpacity>
              <Text className="text-2xl font-bold text-foreground">Select Your Outstation</Text>
              <Text className="text-sm text-muted mt-2">
                Choose your youth group in {selectedParish?.name}
              </Text>
            </View>

            {/* Search */}
            <View className="mb-6">
              <TextInput
                className="w-full px-4 py-3 rounded-lg border border-border bg-surface text-foreground"
                placeholder="Search outstations..."
                placeholderTextColor={colors.muted}
                value={searchOutstation}
                onChangeText={setSearchOutstation}
              />
            </View>

            {/* Outstation List */}
            <View className="gap-3">
              {filteredOutstations.length > 0 ? (
                filteredOutstations.map((outstation) => (
                  <TouchableOpacity
                    key={outstation.id}
                    className="p-4 rounded-lg border border-border bg-surface flex-row items-center justify-between active:opacity-80"
                    onPress={() => handleSelectOutstation(outstation)}
                    disabled={isLoading}
                  >
                    <View className="flex-1">
                      <Text className="text-base font-semibold text-foreground">
                        {outstation.name}
                      </Text>
                      <Text className="text-xs text-muted mt-1">Youth Group</Text>
                    </View>
                    {isLoading ? (
                      <ActivityIndicator color={colors.primary} />
                    ) : (
                      <Ionicons name="chevron-forward" size={20} color={colors.primary} />
                    )}
                  </TouchableOpacity>
                ))
              ) : (
                <View className="py-8 items-center">
                  <Ionicons name="search" size={48} color={colors.muted} />
                  <Text className="text-lg text-muted mt-4">No outstations found</Text>
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
