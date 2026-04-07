import { ScrollView, Text, View, TouchableOpacity, TextInput, ActivityIndicator, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAI } from "@/lib/ai-service";
import { useState, useRef, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function AIChatbotScreen() {
  const colors = useColors();
  const { chatbotResponse } = useAI();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "Hello! I'm your AI assistant for the Catholic Youth Group Tracker. I can help you with questions about group activities, spiritual guidance, event planning, and more. What can I help you with today?",
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    try {
      const response = await chatbotResponse(inputText, {
        userName: "Member",
        userRole: "Member",
        groupName: "Youth Group",
        conversationHistory: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.content,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Failed to get response:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const MessageBubble = ({ message }: { message: Message }) => {
    const isUser = message.role === "user";

    return (
      <View className={`flex-row mb-4 ${isUser ? "justify-end" : "justify-start"}`}>
        <View
          className={`max-w-xs rounded-lg px-4 py-3 ${
            isUser ? "bg-primary" : "bg-surface border border-border"
          }`}
        >
          <Text className={`text-sm ${isUser ? "text-background" : "text-foreground"} leading-relaxed`}>
            {message.content}
          </Text>
          <Text className={`text-xs mt-1 ${isUser ? "text-background/70" : "text-muted"}`}>
            {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <ScreenContainer className="p-0 flex-1">
      <View className="flex-1 flex-col">
        {/* Header */}
        <View className="px-4 py-4 border-b border-border bg-surface">
          <View className="flex-row items-center gap-3">
            <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center">
              <Ionicons name="sparkles" size={20} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-lg font-bold text-foreground">AI Assistant</Text>
              <Text className="text-xs text-muted">Always here to help</Text>
            </View>
          </View>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          className="flex-1 px-4 py-4"
          contentContainerStyle={{ paddingBottom: 20 }}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}

          {isLoading && (
            <View className="flex-row justify-start mb-4">
              <View className="bg-surface border border-border rounded-lg px-4 py-3">
                <ActivityIndicator color={colors.primary} />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Area */}
        <View className="px-4 py-4 border-t border-border bg-surface">
          <View className="flex-row gap-2 items-center">
            <TextInput
              className="flex-1 px-4 py-3 rounded-full border border-border bg-background text-foreground"
              placeholder="Ask me anything..."
              placeholderTextColor={colors.muted}
              value={inputText}
              onChangeText={setInputText}
              editable={!isLoading}
              multiline
              maxLength={500}
            />
            <TouchableOpacity
              className={`w-10 h-10 rounded-full items-center justify-center ${
                isLoading || !inputText.trim() ? "bg-muted/30" : "bg-primary"
              }`}
              onPress={handleSendMessage}
              disabled={isLoading || !inputText.trim()}
            >
              <Ionicons
                name="send"
                size={18}
                color={isLoading || !inputText.trim() ? colors.muted : colors.background}
              />
            </TouchableOpacity>
          </View>

          {/* Quick Suggestions */}
          <View className="mt-3 flex-row gap-2 flex-wrap">
            {[
              "📅 Upcoming events",
              "💰 Financial info",
              "👥 Member roles",
              "🙏 Spiritual guidance",
            ].map((suggestion, index) => (
              <TouchableOpacity
                key={index}
                className="px-3 py-2 rounded-full bg-primary/10 border border-primary/20"
                onPress={() => setInputText(suggestion)}
              >
                <Text className="text-xs text-primary font-medium">{suggestion}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}
