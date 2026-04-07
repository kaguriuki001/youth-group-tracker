import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAI } from "@/lib/ai-service";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";



export default function FinancialAIScreen() {
  const colors = useColors();
  const { analyzeFinancials, detectFinancialAnomalies } = useAI();
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [anomalies, setAnomalies] = useState<string | null>(null);

  // Mock financial data - in production, fetch from database
  const mockInflows = [
    { source: "Member Donations", amount: 50000, date: "2026-03-01" },
    { source: "Parish Grant", amount: 100000, date: "2026-03-05" },
    { source: "Event Collections", amount: 25000, date: "2026-03-15" },
  ];

  const mockOutflows = [
    { category: "Event Expenses", amount: 30000, date: "2026-03-02" },
    { category: "Training Materials", amount: 15000, date: "2026-03-10" },
    { category: "Venue Rental", amount: 20000, date: "2026-03-20" },
  ];

  const handleAnalyzeFinancials = async () => {
    setIsLoading(true);
    try {
      const response = await analyzeFinancials({
        inflows: mockInflows,
        outflows: mockOutflows,
        budget: 200000,
        period: "March 2026",
      });

      setAnalysis(response.content);
    } catch (error) {
      alert("Failed to analyze financials. Please try again.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDetectAnomalies = async () => {
    setIsLoading(true);
    try {
      const transactions = [
        ...mockInflows.map((t) => ({
          id: `in-${t.source || "donation"}`,
          date: t.date,
          amount: t.amount,
          category: "Inflow",
          description: t.source || "Donation",
          approver: "Moderator",
        })),
        ...mockOutflows.map((t) => ({
          id: `out-${t.category || "expense"}`,
          date: t.date,
          amount: t.amount,
          category: t.category || "Expense",
          description: t.category || "Expense",
          approver: "Treasurer",
        })),
      ];

      const response = await detectFinancialAnomalies(transactions);
      setAnomalies(response.content);
    } catch (error) {
      alert("Failed to detect anomalies. Please try again.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const totalInflows = mockInflows.reduce((sum, t) => sum + t.amount, 0);
  const totalOutflows = mockOutflows.reduce((sum, t) => sum + t.amount, 0);
  const balance = totalInflows - totalOutflows;

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        <View className="mb-6">
          <Text className="text-2xl font-bold text-foreground">AI Financial Analysis</Text>
          <Text className="text-sm text-muted mt-2">
            Get AI-powered insights into your group's finances
          </Text>
        </View>

        {/* Financial Summary Cards */}
        <View className="gap-3 mb-6">
          <View className="bg-success/10 rounded-lg p-4 flex-row items-center justify-between">
            <View>
              <Text className="text-xs text-muted">Total Inflows</Text>
              <Text className="text-lg font-bold text-success">KES {totalInflows.toLocaleString()}</Text>
            </View>
            <Ionicons name="arrow-up-circle" size={32} color={colors.success} />
          </View>

          <View className="bg-error/10 rounded-lg p-4 flex-row items-center justify-between">
            <View>
              <Text className="text-xs text-muted">Total Outflows</Text>
              <Text className="text-lg font-bold text-error">KES {totalOutflows.toLocaleString()}</Text>
            </View>
            <Ionicons name="arrow-down-circle" size={32} color={colors.error} />
          </View>

          <View className={`${balance >= 0 ? "bg-primary/10" : "bg-error/10"} rounded-lg p-4 flex-row items-center justify-between`}>
            <View>
              <Text className="text-xs text-muted">Balance</Text>
              <Text className={`text-lg font-bold ${balance >= 0 ? "text-primary" : "text-error"}`}>
                KES {balance.toLocaleString()}
              </Text>
            </View>
            <Ionicons name="wallet" size={32} color={balance >= 0 ? colors.primary : colors.error} />
          </View>
        </View>

        {/* Analysis Buttons */}
        <View className="gap-3 mb-6">
          <TouchableOpacity
            className={`w-full py-3 rounded-lg items-center justify-center flex-row gap-2 ${
              isLoading ? "bg-muted/30" : "bg-primary"
            }`}
            onPress={handleAnalyzeFinancials}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.background} />
            ) : (
              <>
                <Ionicons name="analytics" size={20} color={colors.background} />
                <Text className="text-base font-semibold text-background">Analyze Financials</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            className={`w-full py-3 rounded-lg items-center justify-center flex-row gap-2 border ${
              isLoading ? "border-muted/30" : "border-error"
            }`}
            onPress={handleDetectAnomalies}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.error} />
            ) : (
              <>
                <Ionicons name="alert-circle" size={20} color={colors.error} />
                <Text className="text-base font-semibold text-error">Detect Anomalies</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Analysis Results */}
        {analysis && (
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-lg font-bold text-foreground">Financial Analysis</Text>
              <TouchableOpacity onPress={() => setAnalysis(null)}>
                <Ionicons name="close" size={20} color={colors.muted} />
              </TouchableOpacity>
            </View>
            <View className="bg-surface rounded-lg p-4 border border-border">
              <Text className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                {analysis}
              </Text>
            </View>
          </View>
        )}

        {/* Anomaly Detection Results */}
        {anomalies && (
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-lg font-bold text-foreground">Anomaly Detection</Text>
              <TouchableOpacity onPress={() => setAnomalies(null)}>
                <Ionicons name="close" size={20} color={colors.muted} />
              </TouchableOpacity>
            </View>
            <View className="bg-surface rounded-lg p-4 border border-border">
              <Text className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                {anomalies}
              </Text>
            </View>
          </View>
        )}

        {/* AI Info */}
        <View className="bg-primary/10 rounded-lg p-4">
          <View className="flex-row gap-3">
            <Ionicons name="sparkles" size={20} color={colors.primary} />
            <Text className="flex-1 text-sm text-foreground">
              AI analyzes your financial data to identify trends, anomalies, and provides recommendations for budget optimization.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
