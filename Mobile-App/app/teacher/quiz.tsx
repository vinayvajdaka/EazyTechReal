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

  const [showStd, setShowStd] = useState(false);
  const [showSub, setShowSub] = useState(false);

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

  const standards = useMemo(() => {
    const map = new Map();
    quizzes.forEach((q) => {
      if (q.standard_id?._id) {
        map.set(q.standard_id._id, q.standard_id);
      }
    });
    return Array.from(map.values());
  }, [quizzes]);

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
      <View style={styles.filterBox}>
        {/* STANDARD */}
        <Pressable
          style={styles.dropdown}
          onPress={() => setShowStd(!showStd)}
        >
          <Text style={styles.dropdownText}>
            {standardId
              ? standards.find((s) => s._id === standardId)?.name
              : "All Standards"}
          </Text>
          <Ionicons
            name={showStd ? "chevron-up" : "chevron-down"}
            size={18}
            color="#9ca3af"
          />
        </Pressable>

        {showStd && (
          <View style={styles.dropdownList}>
            <Pressable
              style={styles.option}
              onPress={() => {
                setStandardId(null);
                setSubjectId(null);
                setShowStd(false);
              }}
            >
              <Text style={styles.optionText}>All Standards</Text>
            </Pressable>

            {standards.map((std) => (
              <Pressable
                key={std._id}
                style={styles.option}
                onPress={() => {
                  setStandardId(std._id);
                  setSubjectId(null);
                  setShowStd(false);
                }}
              >
                <Text style={styles.optionText}>{std.name}</Text>
              </Pressable>
            ))}
          </View>
        )}

        {/* SUBJECT */}
        <Pressable
          style={styles.dropdown}
          onPress={() => setShowSub(!showSub)}
        >
          <Text style={styles.dropdownText}>
            {subjectId
              ? subjects.find((s) => s._id === subjectId)?.name
              : "All Subjects"}
          </Text>
          <Ionicons
            name={showSub ? "chevron-up" : "chevron-down"}
            size={18}
            color="#9ca3af"
          />
        </Pressable>

        {showSub && (
          <View style={styles.dropdownList}>
            <Pressable
              style={styles.option}
              onPress={() => {
                setSubjectId(null);
                setShowSub(false);
              }}
            >
              <Text style={styles.optionText}>All Subjects</Text>
            </Pressable>

            {subjects.map((sub) => (
              <Pressable
                key={sub._id}
                style={styles.option}
                onPress={() => {
                  setSubjectId(sub._id);
                  setShowSub(false);
                }}
              >
                <Text style={styles.optionText}>{sub.name}</Text>
              </Pressable>
            ))}
          </View>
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
                  <Ionicons name="create-outline" size={18} color="#60a5fa" />
                </Pressable>

                <Pressable onPress={() => handleDeleteQuiz(quiz._id)}>
                  <Ionicons name="trash-outline" size={18} color="#ef4444" />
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

              <Pressable
                style={styles.actionBtn}
                onPress={() =>
                  router.push(
                    `/teacher/quiz/attempts?quizId=${quiz._id}`
                  )
                }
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
    borderWidth: 1,
    borderColor: "#22c55e",
    marginBottom: 16,
  },
  createText: {
    color: "#22c55e",
    fontSize: 15,
    fontWeight: "600",
  },
  filterBox: {
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#111",
    marginBottom: 16,
  },
  dropdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#1f2933",
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  dropdownText: {
    color: "#fff",
    fontSize: 14,
  },
  dropdownList: {
    borderWidth: 1,
    borderColor: "#1f2933",
    borderRadius: 10,
    marginBottom: 10,
    overflow: "hidden",
  },
  option: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#111",
  },
  optionText: {
    color: "#e5e7eb",
    fontSize: 14,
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