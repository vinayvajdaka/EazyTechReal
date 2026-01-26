import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Pressable,
  StyleSheet,
} from "react-native";
import { useState, useCallback } from "react";
import { useLocalSearchParams, useFocusEffect, router } from "expo-router";
import API from "../../../services/API";
import { Ionicons } from "@expo/vector-icons";

export default function QuizAttempts() {
  const { quizId } = useLocalSearchParams<{ quizId: string }>();

  const [loading, setLoading] = useState(true);
  const [attempts, setAttempts] = useState<any[]>([]);

  /* ================= LOAD ATTEMPTS ================= */
  const loadAttempts = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/quizzes/${quizId}/attempts`);

      if (res.data?.success) {
        setAttempts(res.data.attempts || []);
      } else {
        setAttempts([]);
      }
    } catch (err) {
      console.log("❌ Attempts fetch error:", err);
      setAttempts([]);
    } finally {
      setLoading(false);
    }
  };

  /* 🔁 REFRESH ON FOCUS */
  useFocusEffect(
    useCallback(() => {
      loadAttempts();
    }, [quizId])
  );

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  /* ================= EMPTY ================= */
  if (attempts.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>No student attempts yet</Text>
      </View>
    );
  }

  /* ================= UI ================= */
  return (
    <ScrollView style={styles.container}>
      {/* BACK */}
      <Pressable style={styles.backRow} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={20} color="#a5b4fc" />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      {/* ATTEMPTS LIST */}
      {attempts.map((a) => {
        const studentName = a.student_id
          ? `${a.student_id.first_name || ""} ${a.student_id.last_name || ""}`.trim()
          : "Student";

        return (
          <Pressable
            key={a._id}
            style={styles.attemptCard}
            onPress={() =>
              router.push(
                `/teacher/quiz/attempt-detail?quizId=${quizId}&attemptId=${a._id}`
              )
            }
          >
            {/* TOP */}
            <View style={styles.topRow}>
              <View>
                <Text style={styles.name}>{studentName}</Text>
                <Text style={styles.meta}>
                  Submitted on{" "}
                  {new Date(a.createdAt).toLocaleDateString()}
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={18}
                color="#9ca3af"
              />
            </View>

            {/* STATS */}
            <View style={styles.statsRow}>
              <Text style={styles.stat}>
                Score: {a.total_score}
              </Text>
              <Text style={styles.stat}>
                {a.percentage}%
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    backgroundColor: "#000",
    padding: 16,
  },
  muted: {
    color: "#6b7280",
    textAlign: "center",
    marginTop: 40,
  },
  backRow: {
    marginTop: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  backText: {
    color: "#a5b4fc",
    fontSize: 14,
  },
  attemptCard: {
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#111",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  name: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  meta: {
    color: "#9ca3af",
    fontSize: 12,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  stat: {
    color: "#22c55e",
    fontSize: 13,
    fontWeight: "600",
  },
});