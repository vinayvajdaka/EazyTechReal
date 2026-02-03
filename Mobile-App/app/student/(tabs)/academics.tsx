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

export default function StudentAcademics() {
  const [loading, setLoading] = useState(true);
  const [batch, setBatch] = useState<any>(null);
  const [standardName, setStandardName] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadAcademics();
    }, [])
  );

  const loadAcademics = async () => {
    try {
      setLoading(true);

      const userRes = await API.get("/user/me");
      const user = userRes.data.user;

      if (user.standard_id) {
        const stdRes = await API.get(`/standrad/${user.standard_id}`);
        if (stdRes.data?.success) {
          setStandardName(stdRes.data.data.name);
        }
      }

      if (user.batch_id) {
        const batchRes = await API.get(`/batch/${user.batch_id}`);
        if (batchRes.data?.success) {
          setBatch(batchRes.data.batch);
        }
      }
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
        <Text style={styles.batchName}>
          {batch?.name ?? "No Batch Assigned"}
        </Text>

        <Text style={styles.subText}>
          Standard: {standardName ?? "N/A"}
        </Text>

        <View
          style={[
            styles.statusBadge,
            { backgroundColor: batch?.is_active ? "#022c22" : "#3f1d1d" },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: batch?.is_active ? "#22c55e" : "#ef4444" },
            ]}
          >
            {batch?.is_active ? "Active Batch" : "Inactive Batch"}
          </Text>
        </View>
      </View>

      {/* CARDS */}
      <View style={styles.grid}>
        <AcademicCard
          icon="calendar-outline"
          label="Timetable"
          onPress={() => router.push("/student/timetable")}
        />
        <AcademicCard
          icon="book-outline"
          label="Notes"
          onPress={() => router.push("/student/notes")}
        />
        <AcademicCard
          icon="clipboard-outline"
          label="Quizzes"
          onPress={() => router.push("/student/quizzes")}
        />
        <AcademicCard
  icon="checkmark-done-outline"
  label="Attendance"
  onPress={() => router.push("/student/attendance")}
/>
      </View>
    </ScrollView>
  );
}

/* CARD */
const AcademicCard = ({ icon, label, onPress, disabled }: any) => (
  <Pressable
    onPress={disabled ? undefined : onPress}
    style={[styles.academicCard, disabled && { opacity: 0.4 }]}
  >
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
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#111",
    backgroundColor: "#020617",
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
  statusBadge: {
    marginTop: 10,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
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