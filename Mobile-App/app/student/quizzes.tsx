import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Pressable,
} from "react-native";
import { useState, useCallback } from "react";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../services/API";

export default function StudentQuizzes() {
  const [loading, setLoading] = useState(true);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [attemptedIds, setAttemptedIds] = useState<string[]>([]);

  /* ================= LOAD DATA ================= */
  const loadData = async () => {
    try {
      setLoading(true);

      const [quizRes, attemptRes] = await Promise.all([
        API.get("/quizzes/student"),
        API.get("/quizzes/student/attempted"),
      ]);

      setQuizzes(quizRes.data.quizzes || []);
      setAttemptedIds(attemptRes.data.attemptedQuizIds || []);
    } catch (err) {
      console.log("❌ Student quiz error:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= REFRESH ON FOCUS ================= */
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  /* ================= UI ================= */
  return (
    <ScrollView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.title}>My Quizzes</Text>
        <View style={{ width: 22 }} />
      </View>

      {quizzes.length === 0 ? (
        <Text style={styles.muted}>No quizzes available</Text>
      ) : (
        quizzes.map((quiz) => {
          const attempted = attemptedIds.includes(quiz._id);

          return (
            <View key={quiz._id} style={styles.quizCard}>
              <Text style={styles.quizTitle}>{quiz.title}</Text>

              <Text style={styles.quizMeta}>
                {quiz.subject_id?.name} • {quiz.total_marks} marks
              </Text>

              {attempted ? (
                <Pressable
                  style={styles.viewBtn}
                  onPress={() =>
                    router.push(
                      `/student/quiz/result?quizId=${quiz._id}`
                    )
                  }
                >
                  <Ionicons
                    name="bar-chart-outline"
                    size={18}
                    color="#60a5fa"
                  />
                  <Text style={styles.viewText}>View Result</Text>
                </Pressable>
              ) : (
                <Pressable
                  style={styles.attemptBtn}
                  onPress={() =>
                    router.push(
                      `/student/quiz/attempt?quizId=${quiz._id}`
                    )
                  }
                >
                  <Ionicons
                    name="play-circle-outline"
                    size={18}
                    color="#22c55e"
                  />
                  <Text style={styles.attemptText}>Start Quiz</Text>
                </Pressable>
              )}
            </View>
          );
        })
      )}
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
    flex: 1,
    backgroundColor: "#000",
    padding: 16,
  },

  header: {
    marginTop: 42,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },

  quizCard: {
    backgroundColor: "#020617",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#111",
  },

  quizTitle: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 6,
  },

  quizMeta: {
    color: "#9ca3af",
    fontSize: 12,
    marginBottom: 14,
  },

  attemptBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#22c55e",
    backgroundColor: "#022c22",
  },

  attemptText: {
    color: "#22c55e",
    fontSize: 14,
    fontWeight: "600",
  },

  viewBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#60a5fa",
    backgroundColor: "#020617",
  },

  viewText: {
    color: "#60a5fa",
    fontSize: 14,
    fontWeight: "600",
  },

  muted: {
    color: "#6b7280",
    textAlign: "center",
    marginTop: 40,
    fontSize: 14,
  },
});