import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
  Alert,
  TextInput,
} from "react-native";
import { useEffect, useState } from "react";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../../services/API";

export default function QuizQuestions() {
  const { quizId } = useLocalSearchParams<{ quizId: string }>();

  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  /* ================= FETCH QUESTIONS ================= */
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await API.get(`/quizzes/${quizId}/questions`);
        if (res.data?.success) {
          setQuestions(res.data.questions || []);
        }
      } catch (err: any) {
        Alert.alert(
          "Error",
          err?.response?.data?.message ||
            "Failed to load questions"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [quizId]);

  /* ================= DELETE QUESTION ================= */
  const deleteQuestion = (id: string) => {
    Alert.alert(
      "Delete Question",
      "Are you sure you want to delete this question?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await API.delete(`/quizzes/questions/${id}`);
              setQuestions((prev) =>
                prev.filter((q) => q._id !== id)
              );
            } catch (err: any) {
              Alert.alert(
                "Cannot Delete Question",
                err?.response?.data?.message ||
                  "Failed to delete question",
                  [
          {
            text:"OK",
            onPress:()=>router.replace("/teacher/quiz")
          }
        ]
              );
            }
          },
        },
      ]
    );
  };

  /* ================= START EDIT ================= */
  const startEdit = (q: any) => {
    setEditingId(q._id);
    setEditData(JSON.parse(JSON.stringify(q))); // deep copy
  };

  /* ================= SAVE EDIT ================= */
  const saveEdit = async () => {
    try {
      setSaving(true);

      const payload = {
        question_text: editData.question_text,
        options: editData.options,
        correct_option: editData.correct_option,
        marks: editData.marks,
      };

      const res = await API.put(
        `/quizzes/questions/${editingId}`,
        payload
      );

      setQuestions((prev) =>
        prev.map((q) =>
          q._id === editingId ? res.data.question : q
        )
      );

      setEditingId(null);
      setEditData(null);
    } catch (err: any) {
      Alert.alert(
        "Cannot Update Question",
        err?.response?.data?.message ||
          "Failed to update question",[
          {
            text:"OK",
            onPress:()=>router.replace("/teacher/quiz")
          }
        ]
      );
    } finally {
      setSaving(false);
    }
  };

  /* ================= UI ================= */
  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.title}>Quiz Questions</Text>
        <View style={{ width: 22 }} />
      </View>

      {loading ? (
        <ActivityIndicator color="#6366f1" style={{ marginTop: 40 }} />
      ) : questions.length === 0 ? (
        <Text style={styles.emptyText}>
          No questions added yet
        </Text>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {questions.map((q, index) => {
            const isEditing = editingId === q._id;

            return (
              <View key={q._id} style={styles.card}>
                {/* QUESTION HEADER */}
                <View style={styles.qHeader}>
                  <Text style={styles.qNumber}>
                    Q{index + 1}
                  </Text>

                  <View style={styles.actions}>
                    {!isEditing && (
                      <>
                        <Pressable onPress={() => startEdit(q)}>
                          <Ionicons
                            name="create-outline"
                            size={18}
                            color="#60a5fa"
                          />
                        </Pressable>
                        <Pressable
                          onPress={() => deleteQuestion(q._id)}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={18}
                            color="#ef4444"
                          />
                        </Pressable>
                      </>
                    )}
                  </View>
                </View>

                {/* EDIT MODE */}
                {isEditing ? (
                  <>
                    <TextInput
                      style={styles.input}
                      value={editData.question_text}
                      onChangeText={(t) =>
                        setEditData({
                          ...editData,
                          question_text: t,
                        })
                      }
                      multiline
                    />

                    {(["A", "B", "C", "D"] as const).map((k) => (
                      <Pressable
                        key={k}
                        style={[
                          styles.option,
                          editData.correct_option === k &&
                            styles.correctOption,
                        ]}
                        onPress={() =>
                          setEditData({
                            ...editData,
                            correct_option: k,
                          })
                        }
                      >
                        <Text style={styles.optionLabel}>
                          {k}.
                        </Text>
                        <TextInput
                          style={styles.optionInput}
                          value={editData.options[k]}
                          onChangeText={(t) =>
                            setEditData({
                              ...editData,
                              options: {
                                ...editData.options,
                                [k]: t,
                              },
                            })
                          }
                        />
                      </Pressable>
                    ))}

                    <TextInput
                      style={styles.input}
                      keyboardType="numeric"
                      value={String(editData.marks)}
                      onChangeText={(t) =>
                        setEditData({
                          ...editData,
                          marks: Number(t),
                        })
                      }
                    />

                    <View style={styles.editActions}>
                      <Pressable
                        style={styles.cancelBtn}
                        onPress={() => {
                          setEditingId(null);
                          setEditData(null);
                        }}
                      >
                        <Text style={styles.btnText}>
                          Cancel
                        </Text>
                      </Pressable>

                      <Pressable
                        style={styles.saveBtn}
                        onPress={saveEdit}
                      >
                        {saving ? (
                          <ActivityIndicator color="#fff" />
                        ) : (
                          <Text style={styles.btnText}>
                            Save
                          </Text>
                        )}
                      </Pressable>
                    </View>
                  </>
                ) : (
                  <>
                    <Text style={styles.questionText}>
                      {q.question_text}
                    </Text>

                    {(["A", "B", "C", "D"] as const).map((k) => (
                      <View
                        key={k}
                        style={[
                          styles.option,
                          q.correct_option === k &&
                            styles.correctOption,
                        ]}
                      >
                        <Text style={styles.optionLabel}>
                          {k}.
                        </Text>
                        <Text
                          style={[
                            styles.optionText,
                            q.correct_option === k &&
                              styles.correctText,
                          ]}
                        >
                          {q.options[k]}
                        </Text>
                      </View>
                    ))}

                    <Text style={styles.marks}>
                      ⭐ {q.marks} Points
                    </Text>
                  </>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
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
  emptyText: {
    color: "#9ca3af",
    textAlign: "center",
    marginTop: 40,
  },
  card: {
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#111",
    marginBottom: 16,
  },
  qHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  qNumber: {
    color: "#60a5fa",
    fontWeight: "600",
  },
  actions: {
    flexDirection: "row",
    gap: 14,
  },
  questionText: {
    color: "#fff",
    fontSize: 15,
    marginBottom: 12,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f2933",
    marginBottom: 8,
  },
  correctOption: {
    borderColor: "#22c55e",
    backgroundColor: "#022c22",
  },
  optionLabel: {
    width: 18,
    color: "#9ca3af",
  },
  optionText: {
    color: "#e5e7eb",
    flex: 1,
  },
  correctText: {
    color: "#22c55e",
    fontWeight: "600",
  },
  input: {
    borderWidth: 1,
    borderColor: "#1f2933",
    borderRadius: 10,
    padding: 10,
    color: "#fff",
    marginBottom: 10,
  },
  optionInput: {
    color: "#fff",
    flex: 1,
  },
  editActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  cancelBtn: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#374151",
    flex: 1,
    marginRight: 8,
    alignItems: "center",
  },
  saveBtn: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#6366f1",
    flex: 1,
    marginLeft: 8,
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontWeight: "600",
  },
  marks: {
    marginTop: 6,
    color: "#facc15",
    fontSize: 13,
  },
});