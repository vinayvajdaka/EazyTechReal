import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function TeacherQuiz() {
  return (
    <ScrollView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>

        <Text style={styles.title}>Quizzes</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* CREATE QUIZ */}
      <Pressable
        style={styles.primaryCard}
        onPress={() => router.push("/teacher/quiz/create")}
      >
        <Ionicons name="add-circle-outline" size={26} color="#22c55e" />
        <Text style={styles.primaryText}>Create New Quiz</Text>
      </Pressable>

      {/* LIST PLACEHOLDER */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Quizzes</Text>
        <Text style={styles.muted}>
          Quizzes you create will appear here
        </Text>
      </View>
    </ScrollView>
  );
}

/* STYLES */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    padding: 16,
  },
  header: {
    marginTop: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  primaryCard: {
    backgroundColor: "#020617",
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#22c55e",
    marginBottom: 30,
  },
  primaryText: {
    color: "#22c55e",
    fontSize: 15,
    fontWeight: "600",
  },
  section: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#020617",
    borderWidth: 1,
    borderColor: "#111",
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 6,
  },
  muted: {
    color: "#6b7280",
    fontSize: 13,
  },
});