import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useEffect, useState } from "react";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../services/API";

export default function TeacherQuiz() {
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeacherQuizzes();
  }, []);

  /* ================= FETCH QUIZZES ================= */
  const fetchTeacherQuizzes = async () => {
    try {
      console.log("📡 Fetching teacher quizzes...");
      const res = await API.get("/quizzes/teacher/quizzes");
      console.log("✅ Teacher quizzes response:", res.data);

      setQuizzes(res.data.quizzes || []);
    } catch (err) {
      console.log("❌ Error fetching quizzes:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#6366f1" />
      </View>
    );
  }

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

      {/* CREATE QUIZ */}
      <Pressable
        style={styles.createCard}
        onPress={() => {
          console.log("➕ Navigate to create quiz");
          router.push("/teacher/quiz/create");
        }}
      >
        <Ionicons name="add-circle-outline" size={26} color="#22c55e" />
        <Text style={styles.createText}>Create New Quiz</Text>
      </Pressable>

      {/* QUIZ LIST */}
      {quizzes.length === 0 ? (
        <Text style={styles.muted}>
          No quizzes created yet
        </Text>
      ) : (
        quizzes.map((quiz) => (
          <View key={quiz._id} style={styles.quizCard}>
            <Text style={styles.quizTitle}>{quiz.title}</Text>

            <Text style={styles.quizMeta}>
              {quiz.subject_id?.name} • {quiz.total_marks} marks
            </Text>

            <View style={styles.actionsRow}>
              {/* ADD QUESTIONS */}
              <Pressable
                style={styles.actionBtn}
                onPress={() => {
                  console.log(
                    "➕ Add questions for quiz:",
                    quiz._id
                  );
                  router.push(
                    `/teacher/quiz/add-questions?quizId=${quiz._id}`
                  );
                }}
              >
                <Ionicons
                  name="add"
                  size={16}
                  color="#22c55e"
                />
                <Text style={styles.actionText}>Add</Text>
              </Pressable>

              {/* VIEW QUESTIONS */}
              <Pressable
                style={styles.actionBtn}
                onPress={() => {
                  console.log(
                    "📄 View questions for quiz:",
                    quiz._id
                  );
                  router.push(
                    `/teacher/quiz/questions?quizId=${quiz._id}`
                  );
                }}
              >
                <Ionicons
                  name="document-text-outline"
                  size={16}
                  color="#60a5fa"
                />
                <Text style={styles.actionText}>Questions</Text>
              </Pressable>

              {/* VIEW ATTEMPTS */}
              <Pressable
                style={styles.actionBtn}
                onPress={() => {
                  console.log(
                    "👥 View attempts for quiz:",
                    quiz._id
                  );
                  router.push(
                    `/teacher/quiz/attempts?quizId=${quiz._id}`
                  );
                }}
              >
                <Ionicons
                  name="people-outline"
                  size={16}
                  color="#facc15"
                />
                <Text style={styles.actionText}>Attempts</Text>
              </Pressable>
            </View>
          </View>
        ))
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
  createCard: {
    backgroundColor: "#020617",
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#22c55e",
    marginBottom: 24,
  },
  createText: {
    color: "#22c55e",
    fontSize: 15,
    fontWeight: "600",
  },
  quizCard: {
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#111",
  },
  quizTitle: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 4,
  },
  quizMeta: {
    color: "#9ca3af",
    fontSize: 12,
    marginBottom: 12,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f2933",
  },
  actionText: {
    color: "#e5e7eb",
    fontSize: 13,
    fontWeight: "500",
  },
  muted: {
    color: "#6b7280",
    fontSize: 13,
    textAlign: "center",
    marginTop: 40,
  },
});