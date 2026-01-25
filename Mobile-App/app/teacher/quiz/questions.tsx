import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { useEffect, useState } from "react";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../../services/API";

export default function QuizQuestions() {
  const { quizId } = useLocalSearchParams<{ quizId: string }>();

  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await API.get(`/quizzes/${quizId}/questions`);
        if (res.data?.success) {
          setQuestions(res.data.questions || []);
        }
      } catch (err) {
        console.log("❌ Failed to fetch questions", err);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [quizId]);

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
        <Text style={styles.emptyText}>No questions added yet</Text>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {questions.map((q, index) => (
            <View key={q._id} style={styles.card}>
              {/* QUESTION HEADER */}
              <View style={styles.qHeader}>
                <Text style={styles.qNumber}>
                  Q{index + 1}
                </Text>
                <Text style={styles.marks}>
                  {q.marks} Mark{q.marks > 1 ? "s" : ""}
                </Text>
              </View>

              {/* QUESTION TEXT */}
              <Text style={styles.questionText}>
                {q.question_text}
              </Text>

              {/* OPTIONS */}
              {(["A", "B", "C", "D"] as const).map((key) => {
                const isCorrect = q.correct_option === key;
                return (
                  <View
                    key={key}
                    style={[
                      styles.option,
                      isCorrect && styles.correctOption,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionLabel,
                        isCorrect && styles.correctText,
                      ]}
                    >
                      {key}.
                    </Text>
                    <Text
                      style={[
                        styles.optionText,
                        isCorrect && styles.correctText,
                      ]}
                    >
                      {q.options[key]}
                    </Text>
                    {isCorrect && (
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color="#22c55e"
                      />
                    )}
                  </View>
                );
              })}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}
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
    alignItems: "center",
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
    fontSize: 14,
    fontWeight: "600",
  },

  marks: {
    color: "#facc15",
    fontSize: 13,
    fontWeight: "600",
  },

  questionText: {
    color: "#fff",
    fontSize: 15,
    marginBottom: 14,
    lineHeight: 22,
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
    color: "#9ca3af",
    fontSize: 13,
    width: 18,
  },

  optionText: {
    color: "#e5e7eb",
    fontSize: 14,
    flex: 1,
  },

  correctText: {
    color: "#22c55e",
    fontWeight: "600",
  },
});