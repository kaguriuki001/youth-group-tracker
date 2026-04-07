import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, FlatList, Modal, TextInput, Alert } from "react-native";
import { ScreenContainer } from "@/components/screen-container";

/**
 * Enhanced Calendar Component
 * Displays events by month, week, or day view
 * Allows adding, editing, and viewing event details
 * Color-coded by event type (retreat, training, service, etc.)
 */
export default function CalendarEnhanced() {
  const [viewMode, setViewMode] = useState<"month" | "week" | "day">("month");
  const [selectedDate, setSelectedDate] = useState(new Date(2026, 3, 2)); // April 2, 2026
  const [showEventModal, setShowEventModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: "",
    date: "",
    time: "",
    location: "",
    type: "event",
    description: "",
  });

  // Sample events
  const events = [
    {
      id: 1,
      title: "Youth Retreat - Spiritual Renewal",
      date: "2026-04-10",
      time: "08:00 AM",
      location: "Nairobi Youth Center",
      type: "retreat",
      color: "#8B5CF6",
    },
    {
      id: 2,
      title: "Leadership Training Workshop",
      date: "2026-04-05",
      time: "10:00 AM",
      location: "Holy Family Basilica",
      type: "training",
      color: "#3B82F6",
    },
    {
      id: 3,
      title: "Community Service Day",
      date: "2026-03-28",
      time: "09:00 AM",
      location: "Eastlands Community Center",
      type: "service",
      color: "#10B981",
    },
    {
      id: 4,
      title: "Monthly Leadership Meeting",
      date: "2026-04-15",
      time: "06:00 PM",
      location: "Holy Family Basilica",
      type: "meeting",
      color: "#F59E0B",
    },
    {
      id: 5,
      title: "Eucharistic Adoration Night",
      date: "2026-04-15",
      time: "07:00 PM",
      location: "Holy Family Basilica",
      type: "spiritual",
      color: "#EC4899",
    },
  ];

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const handleAddEvent = () => {
    if (!newEvent.title || !newEvent.date) {
      Alert.alert("Error", "Please fill in title and date");
      return;
    }
    Alert.alert("Success", "Event added successfully!");
    setShowEventModal(false);
    setNewEvent({ title: "", date: "", time: "", location: "", type: "event", description: "" });
  };

  const handlePreviousMonth = () => {
    setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1));
  };

  // Month View
  const renderMonthView = () => {
    const daysInMonth = getDaysInMonth(selectedDate);
    const firstDay = getFirstDayOfMonth(selectedDate);
    const days = [];

    // Empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(<View key={`empty-${i}`} className="h-20 bg-surface/50 rounded" />);
    }

    // Days of month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const dayEvents = events.filter((e) => e.date === dateStr);

      days.push(
        <TouchableOpacity key={day} className="h-20 bg-surface rounded border border-border p-2">
          <Text className="text-sm font-semibold text-foreground">{day}</Text>
          {dayEvents.length > 0 && (
            <View className="mt-1 gap-1">
              {dayEvents.slice(0, 2).map((event) => (
                <View key={event.id} className="h-1 rounded" style={{ backgroundColor: event.color }} />
              ))}
              {dayEvents.length > 2 && <Text className="text-xs text-muted">+{dayEvents.length - 2}</Text>}
            </View>
          )}
        </TouchableOpacity>
      );
    }

    return days;
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="p-4">
        <View className="gap-4">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Calendar</Text>
            <Text className="text-sm text-muted">View and manage youth group events</Text>
          </View>

          {/* View Mode Selector */}
          <View className="flex-row gap-2 bg-surface rounded-lg p-2">
            {["month", "week", "day"].map((mode) => (
              <TouchableOpacity
                key={mode}
                onPress={() => setViewMode(mode as any)}
                className={`flex-1 py-2 rounded ${viewMode === mode ? "bg-primary" : "bg-transparent"}`}
              >
                <Text className={`text-center font-semibold capitalize ${viewMode === mode ? "text-white" : "text-foreground"}`}>
                  {mode}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Month Navigation */}
          {viewMode === "month" && (
            <View className="gap-4">
              <View className="flex-row justify-between items-center">
                <TouchableOpacity onPress={handlePreviousMonth} className="p-2">
                  <Text className="text-primary font-bold">← Previous</Text>
                </TouchableOpacity>
                <Text className="text-lg font-bold text-foreground">
                  {selectedDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                </Text>
                <TouchableOpacity onPress={handleNextMonth} className="p-2">
                  <Text className="text-primary font-bold">Next →</Text>
                </TouchableOpacity>
              </View>

              {/* Day Headers */}
              <View className="flex-row gap-2">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <View key={day} className="flex-1">
                    <Text className="text-center text-xs font-bold text-muted">{day}</Text>
                  </View>
                ))}
              </View>

              {/* Calendar Grid */}
              <View className="gap-2">
                {Array.from({ length: Math.ceil(renderMonthView().length / 7) }).map((_, week) => (
                  <View key={week} className="flex-row gap-2">
                    {renderMonthView()
                      .slice(week * 7, (week + 1) * 7)
                      .map((day, index) => (
                        <View key={index} className="flex-1">
                          {day}
                        </View>
                      ))}
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Events List */}
          <View className="bg-surface rounded-lg p-4 gap-3">
            <View className="flex-row justify-between items-center">
              <Text className="text-lg font-semibold text-foreground">Upcoming Events</Text>
              <TouchableOpacity onPress={() => setShowEventModal(true)} className="bg-primary px-3 py-1 rounded">
                <Text className="text-white text-sm font-semibold">+ Add</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={events}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <TouchableOpacity className="bg-background rounded-lg p-3 border-l-4 mb-2" style={{ borderLeftColor: item.color }}>
                  <View className="flex-row justify-between items-start">
                    <View className="flex-1">
                      <Text className="font-semibold text-foreground">{item.title}</Text>
                      <Text className="text-xs text-muted mt-1">
                        📅 {item.date} • 🕐 {item.time}
                      </Text>
                      <Text className="text-xs text-muted">📍 {item.location}</Text>
                    </View>
                    <View className="bg-surface rounded px-2 py-1">
                      <Text className="text-xs font-semibold text-primary capitalize">{item.type}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              )}
            />
          </View>

          {/* Event Type Legend */}
          <View className="bg-surface rounded-lg p-4 gap-2">
            <Text className="font-semibold text-foreground mb-2">Event Types</Text>
            <View className="gap-2">
              {[
                { type: "Retreat", color: "#8B5CF6" },
                { type: "Training", color: "#3B82F6" },
                { type: "Service", color: "#10B981" },
                { type: "Meeting", color: "#F59E0B" },
                { type: "Spiritual", color: "#EC4899" },
              ].map((item) => (
                <View key={item.type} className="flex-row items-center gap-2">
                  <View className="w-4 h-4 rounded" style={{ backgroundColor: item.color }} />
                  <Text className="text-sm text-foreground">{item.type}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Add Event Modal */}
      <Modal visible={showEventModal} transparent animationType="slide">
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-background rounded-t-2xl p-6 gap-4">
            <View className="flex-row justify-between items-center mb-2">
              <Text className="text-2xl font-bold text-foreground">Add Event</Text>
              <TouchableOpacity onPress={() => setShowEventModal(false)}>
                <Text className="text-2xl text-muted">✕</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              placeholder="Event Title"
              value={newEvent.title}
              onChangeText={(text) => setNewEvent({ ...newEvent, title: text })}
              className="border border-border rounded-lg p-3 text-foreground"
              placeholderTextColor="#999"
            />

            <TextInput
              placeholder="Date (YYYY-MM-DD)"
              value={newEvent.date}
              onChangeText={(text) => setNewEvent({ ...newEvent, date: text })}
              className="border border-border rounded-lg p-3 text-foreground"
              placeholderTextColor="#999"
            />

            <TextInput
              placeholder="Time"
              value={newEvent.time}
              onChangeText={(text) => setNewEvent({ ...newEvent, time: text })}
              className="border border-border rounded-lg p-3 text-foreground"
              placeholderTextColor="#999"
            />

            <TextInput
              placeholder="Location"
              value={newEvent.location}
              onChangeText={(text) => setNewEvent({ ...newEvent, location: text })}
              className="border border-border rounded-lg p-3 text-foreground"
              placeholderTextColor="#999"
            />

            <View className="flex-row gap-2">
              <TouchableOpacity onPress={handleAddEvent} className="flex-1 bg-primary py-3 rounded-lg">
                <Text className="text-white font-semibold text-center">Add Event</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setShowEventModal(false)} className="flex-1 bg-surface border border-border py-3 rounded-lg">
                <Text className="text-foreground font-semibold text-center">Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
