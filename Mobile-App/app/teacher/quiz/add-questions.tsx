import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useState, useRef, useEffect } from "react";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../../services/API";

export default function AddQuestions() {
  const { quizId } = useLocalSearchParams<{ quizId: string }>();
  const scrollRef = useRef<ScrollView>(null);

  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctOption, setCorrectOption] = useState<number>(0);
  const [points, setPoints] = useState("1");

  const [questionList, setQuestionList] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  if (!quizId) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#fff" }}>Invalid Quiz</Text>
      </View>
    );
  }

  /* ================= FETCH EXISTING QUESTIONS ================= */
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await API.get(`/quizzes/${quizId}/questions`);

        if (res.data?.success) {
          setQuestionList(res.data.questions || []);

          // auto scroll after load
          setTimeout(() => {
            scrollRef.current?.scrollToEnd({ animated: true });
          }, 200);
        }
      } catch (err) {
        Alert.alert("Error", "Failed to load existing questions");
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [quizId]);

  /* ================= ADD TO LIST ================= */
  const addToList = () => {
    if (!question.trim()) {
      Alert.alert("Error", "Question is required");
      return;
    }

    if (options.some((o) => !o.trim())) {
      Alert.alert("Error", "All 4 options are required");
      return;
    }

    const item = {
      question_text: question,
      options: {
        A: options[0],
        B: options[1],
        C: options[2],
        D: options[3],
      },
      correct_option: ["A", "B", "C", "D"][correctOption],
      marks: Number(points),
      __local: true, // 🔑 mark as not saved yet
    };

    setQuestionList((prev) => [...prev, item]);

    setQuestion("");
    setOptions(["", "", "", ""]);
    setCorrectOption(0);
    setPoints("1");

    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 120);
  };

  /* ================= SAVE ONLY NEW QUESTIONS ================= */
  const saveAllQuestions = async () => {
    const newQuestions = questionList.filter((q) => q.__local);

    if (newQuestions.length === 0) {
      Alert.alert("Info", "No new questions to save");
      return;
    }

    try {
      setSaving(true);

      for (let q of newQuestions) {
        const payload = { ...q };
        delete payload.__local;

        await API.post(`/quizzes/add-que/${quizId}`, payload);
      }

      Alert.alert("Success", "Questions saved");

      // remove local flag
      setQuestionList((prev) =>
        prev.map((q) => {
          const copy = { ...q };
          delete copy.__local;
          return copy;
        })
      );
    } catch (err: any) {
      Alert.alert(
        "Error",
        err?.response?.data?.message || "Failed to save questions",[
          {
            text:"OK",
             onPress: () => router.replace("/teacher/quiz"),
           
          }
        ]
      );
    } finally {
      setSaving(false);
    }
  };

  /* ================= PUBLISH ================= */
  const publishQuiz = async () => {
    try {
      await API.put(`/quizzes/publish/${quizId}`);
      Alert.alert("Published", "Quiz is now live", [
        {
          text: "OK",
          onPress: () => router.replace("/teacher/quiz"),
        },
      ]);
    } catch {
      Alert.alert("Error", "Failed to publish quiz");
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        ref={scrollRef}
        style={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </Pressable>
          <Text style={styles.title}>Add Questions</Text>
          <View style={{ width: 22 }} />
        </View>

        {/* LOADING */}
        {loading && (
          <ActivityIndicator color="#6366f1" style={{ marginVertical: 20 }} />
        )}

        {/* FORM CARD */}
        {!loading && (
          <View style={styles.card}>
            <TextInput
              placeholder="Question"
              placeholderTextColor="#6b7280"
              style={styles.input}
              value={question}
              onChangeText={setQuestion}
              multiline
            />

            {options.map((opt, idx) => (
              <Pressable
                key={idx}
                style={[
                  styles.optionRow,
                  correctOption === idx && styles.correctOption,
                ]}
                onPress={() => setCorrectOption(idx)}
              >
                <Text style={styles.optionLabel}>
                  {String.fromCharCode(65 + idx)}.
                </Text>

                <TextInput
                  placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                  placeholderTextColor="#6b7280"
                  style={styles.optionInput}
                  value={opt}
                  onChangeText={(text) => {
                    const copy = [...options];
                    copy[idx] = text;
                    setOptions(copy);
                  }}
                />
              </Pressable>
            ))}

            <TextInput
              placeholder="Points"
              placeholderTextColor="#6b7280"
              style={styles.input}
              keyboardType="numeric"
              value={points}
              onChangeText={setPoints}
            />

            <Pressable style={styles.addBtn} onPress={addToList}>
              <Text style={styles.btnText}>Add Question</Text>
            </Pressable>

            <Pressable style={styles.saveBtn} onPress={saveAllQuestions}>
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnText}>Save New Questions</Text>
              )}
            </Pressable>
          </View>
        )}

        {/* PREVIEW LIST */}
{questionList.length > 0 && (
  <View style={styles.previewBox}>
    <Text style={styles.previewTitle}>
      Added Questions ({questionList.length})
    </Text>

    <ScrollView
      contentContainerStyle={{paddingBottom:12}}
      showsVerticalScrollIndicator={true}
    >
      {questionList.map((q, idx) => (
        <View key={idx} style={styles.previewItem}>
          <Text style={styles.previewQ}>
            {idx + 1}. {q.question_text}
          </Text>

          <View style={styles.previewMeta}>
            <Text style={styles.previewMetaText}>
              ✔ Correct: {q.correct_option} :- {q.options[q.correct_option]}
            </Text>
            <Text style={styles.previewMetaText}>
              ⭐ Marks: {q.marks}
            </Text>
            {q.__local && (
              <Text style={{ color: "#facc15", fontSize: 12 }}>
                ● Unsaved
              </Text>
            )}
          </View>
        </View>
      ))}
    </ScrollView>
  </View>
)}

        {/* PUBLISH */}
        <Pressable style={styles.publishBtn} onPress={publishQuiz}>
          <Ionicons name="rocket-outline" size={18} color="#22c55e" />
          <Text style={styles.publishText}>Publish Quiz</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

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

  /* HEADER */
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

  /* FORM CARD */
  card: {
    backgroundColor: "#020617",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#111",
  },

  input: {
    borderWidth: 1,
    borderColor: "#1f2933",
    borderRadius: 10,
    padding: 12,
    color: "#fff",
    marginBottom: 12,
    fontSize: 14,
  },

  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#1f2933",
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },

  correctOption: {
    borderColor: "#22c55e",
    backgroundColor: "#022c22",
  },

  optionLabel: {
    color: "#9ca3af",
    width: 18,
    fontSize: 13,
  },

  optionInput: {
    flex: 1,
    color: "#fff",
    fontSize: 14,
  },

  /* BUTTONS */
  addBtn: {
    backgroundColor: "#312e81",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 10,
  },

  saveBtn: {
    backgroundColor: "#6366f1",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },

  publishBtn: {
    marginTop: 24,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#22c55e",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginBottom:80
  },

  publishText: {
    color: "#22c55e",
    fontSize: 15,
    fontWeight: "600",
    
  },

  /* PREVIEW LIST */
  previewBox: {
    marginTop: 24,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#020617",
    borderWidth: 1,
    borderColor: "#111",
  },

  previewTitle: {
    color: "#e5e7eb",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 12,
  },

  previewItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#111",
  },

  previewQ: {
    color: "#fff",
    fontSize: 14,
    marginBottom: 6,
    lineHeight: 20,
  },

  previewMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },

  previewMetaText: {
    color: "#9ca3af",
    fontSize: 12,
  },

  /* UNSAVED TAG */
  unsavedTag: {
    color: "#facc15",
    fontSize: 12,
    fontWeight: "600",
  },
});