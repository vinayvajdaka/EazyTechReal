import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

const ITEMS = [
  { title: "Attendance", icon: "checkbox-outline", route: "/teacher/attendance" },
  { title: "Assignments", icon: "document-text-outline", route: null },
  { title: "Quizzes", icon: "help-circle-outline", route: null },
  { title: "Timetable", icon: "calendar-outline", route: null },
];

export default function TeacherAcademics() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Academics</Text>

      {ITEMS.map((item, index) => (
        <Pressable
          key={index}
          style={styles.card}
          onPress={() => item.route && router.push(item.route)}
        >
          <Ionicons name={item.icon as any} size={24} color="#6366f1" />
          <Text style={styles.cardText}>{item.title}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    padding: 20,
  },
  heading: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 20,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#020617",
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#111",
  },
  cardText: {
    color: "#fff",
    fontSize: 16,
    marginLeft: 14,
  },
});
