import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Pressable,
} from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../../services/API";

export default function TeacherAcademics() {
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadAcademics();
    }, []),
  );

  const loadAcademics = async () => {
    try {
      setLoading(true);
      await API.get("/user/me");
    } catch (err) {
      console.log("Academics error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* HEADER */}
      <View style={styles.headerCard}>
        <Text style={styles.batchName}>Teacher Academics</Text>
        <Text style={styles.subText}>Manage timetable, notes & quizzes</Text>
      </View>

      {/* CARDS */}
      <View style={styles.grid}>
        <AcademicCard
          icon="calendar-outline"
          label="Timetable"
          onPress={() => router.push("/teacher/timetable")}
        />

        <AcademicCard
          icon="book-outline"
          label="Notes"
          onPress={() => router.push("/teacher/notes")}
        />

        <AcademicCard
          icon="clipboard-outline"
          label="Quiz"
          onPress={() => router.push("/teacher/quiz")}
        />

        <AcademicCard
          icon="trophy-outline"
          label="Leaderboard"
          onPress={() => router.push("/teacher/leaderboard")}
        />
      </View>
    </ScrollView>
  );
}

/* CARD */
const AcademicCard = ({ icon, label, onPress }: any) => (
  <Pressable onPress={onPress} style={styles.academicCard}>
    <Ionicons name={icon} size={26} color="#a5b4fc" />
    <Text style={styles.cardLabel}>{label}</Text>
  </Pressable>
);

/* STYLES */
const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    flex: 1,
    backgroundColor: "#000",
    padding: 16,
  },
  headerCard: {
    marginTop: 50,
    padding: 18,
    borderRadius: 16,
    backgroundColor: "#020617",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#111",
  },
  batchName: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },
  subText: {
    color: "#9ca3af",
    fontSize: 13,
    marginTop: 4,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  academicCard: {
    width: "48%",
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#111",
  },
  cardLabel: {
    color: "#fff",
    marginTop: 8,
    fontSize: 14,
    fontWeight: "500",
  },
});
