import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useState, useCallback, useMemo } from "react";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../services/API";

export default function TeacherQuiz() {
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= FILTER STATE ================= */
  const [standardId, setStandardId] = useState<string | null>(null);
  const [subjectId, setSubjectId] = useState<string | null>(null);

  /* ================= FETCH ================= */
  const fetchTeacherQuizzes = async () => {
    try {
      setLoading(true);
      const res = await API.get("/quizzes/teacher/quizzes");
      setQuizzes(res.data.quizzes || []);
    } catch (err) {
      console.log("❌ Fetch quizzes error:", err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTeacherQuizzes();
    }, [])
  );

  /* ================= DELETE ================= */
  const handleDeleteQuiz = (quizId: string) => {
    Alert.alert("Delete Quiz", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await API.delete(`/quizzes/${quizId}`);
            fetchTeacherQuizzes();
          } catch (err: any) {
            Alert.alert(
              "Cannot Delete",
              err?.response?.data?.message || "Quiz cannot be deleted"
            );
          }
        },
      },
    ]);
  };

  /* ================= FILTER DATA ================= */

  // unique standards
  const standards = useMemo(() => {
    const map = new Map();
    quizzes.forEach((q) => {
      if (q.standard_id?._id) {
        map.set(q.standard_id._id, q.standard_id);
      }
    });
    return Array.from(map.values());
  }, [quizzes]);

  // subjects based on standard
  const subjects = useMemo(() => {
    const map = new Map();
    quizzes.forEach((q) => {
      if (
        (!standardId || q.standard_id?._id === standardId) &&
        q.subject_id?._id
      ) {
        map.set(q.subject_id._id, q.subject_id);
      }
    });
    return Array.from(map.values());
  }, [quizzes, standardId]);

  // filtered quizzes
  const filteredQuizzes = quizzes.filter((q) => {
    if (standardId && q.standard_id?._id !== standardId) return false;
    if (subjectId && q.subject_id?._id !== subjectId) return false;
    return true;
  });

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

      {/* CREATE */}
      <Pressable
        style={styles.createCard}
        onPress={() => router.push("/teacher/quiz/create")}
      >
        <Ionicons name="add-circle-outline" size={26} color="#22c55e" />
        <Text style={styles.createText}>Create New Quiz</Text>
      </Pressable>

      {/* ================= FILTERS ================= */}
      <View style={styles.filterCard}>
        <Text style={styles.filterTitle}>Filter</Text>

        {/* STANDARD FILTER */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <Pressable
            onPress={() => {
              setStandardId(null);
              setSubjectId(null);
            }}
            style={[
              styles.filterChip,
              !standardId && styles.filterChipActive,
            ]}
          >
            <Text style={styles.filterText}>All Standards</Text>
          </Pressable>

          {standards.map((std) => (
            <Pressable
              key={std._id}
              onPress={() => {
                setStandardId(std._id);
                setSubjectId(null);
              }}
              style={[
                styles.filterChip,
                standardId === std._id && styles.filterChipActive,
              ]}
            >
              <Text style={styles.filterText}>{std.name}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* SUBJECT FILTER */}
        {subjects.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginTop: 10 }}
          >
            <Pressable
              onPress={() => setSubjectId(null)}
              style={[
                styles.filterChip,
                !subjectId && styles.filterChipActive,
              ]}
            >
              <Text style={styles.filterText}>All Subjects</Text>
            </Pressable>

            {subjects.map((sub) => (
              <Pressable
                key={sub._id}
                onPress={() => setSubjectId(sub._id)}
                style={[
                  styles.filterChip,
                  subjectId === sub._id && styles.filterChipActive,
                ]}
              >
                <Text style={styles.filterText}>{sub.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}
      </View>

      {/* ================= LIST ================= */}
      {filteredQuizzes.length === 0 ? (
        <Text style={styles.muted}>No quizzes found</Text>
      ) : (
        filteredQuizzes.map((quiz) => (
          <View key={quiz._id} style={styles.quizCard}>
            <View style={styles.topRow}>
              <Text style={styles.quizTitle}>{quiz.title}</Text>

              <View style={styles.iconRow}>
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: "/teacher/quiz/create",
                      params: { edit: "1", quizId: quiz._id },
                    })
                  }
                >
                  <Ionicons
                    name="create-outline"
                    size={18}
                    color="#60a5fa"
                  />
                </Pressable>

                <Pressable onPress={() => handleDeleteQuiz(quiz._id)}>
                  <Ionicons
                    name="trash-outline"
                    size={18}
                    color="#ef4444"
                  />
                </Pressable>
              </View>
            </View>

            <Text style={styles.quizMeta}>
              {quiz.standard_id?.name} • {quiz.subject_id?.name} •{" "}
              {quiz.total_marks} marks
            </Text>

            <View style={styles.actionsRow}>
              <Pressable
                style={styles.actionBtn}
                onPress={() =>
                  router.push(
                    `/teacher/quiz/add-questions?quizId=${quiz._id}`
                  )
                }
              >
                <Ionicons name="add" size={16} color="#22c55e" />
                <Text style={styles.actionText}>Add</Text>
              </Pressable>

              <Pressable
                style={styles.actionBtn}
                onPress={() =>
                  router.push(
                    `/teacher/quiz/questions?quizId=${quiz._id}`
                  )
                }
              >
                <Ionicons
                  name="document-text-outline"
                  size={16}
                  color="#60a5fa"
                />
                <Text style={styles.actionText}>Questions</Text>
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
    marginBottom: 16,
  },
  createText: {
    color: "#22c55e",
    fontSize: 15,
    fontWeight: "600",
  },
  filterCard: {
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#111",
  },
  filterTitle: {
    color: "#9ca3af",
    fontSize: 13,
    marginBottom: 10,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#1f2933",
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: "#312e81",
    borderColor: "#6366f1",
  },
  filterText: {
    color: "#fff",
    fontSize: 13,
  },
  quizCard: {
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
  iconRow: {
    flexDirection: "row",
    gap: 14,
  },
  quizTitle: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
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
  },
  muted: {
    color: "#6b7280",
    textAlign: "center",
    marginTop: 40,
  },
});