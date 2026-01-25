import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { useState, useCallback } from "react";
import { router, useLocalSearchParams, useFocusEffect } from "expo-router";
import API from "../../../services/API";
import { Ionicons } from "@expo/vector-icons";

export default function QuizResult() {
  const { quizId } = useLocalSearchParams<{ quizId: string }>();

  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState<any>(null);

  /* ================= LOAD RESULT ================= */
  const loadResult = async () => {
    try {
      setLoading(true);

      const res = await API.get(
        `/quizzes/${quizId}/attempts/self`
      );

      console.log("✅ QUIZ RESULT:", res.data);
      setAttempt(res.data.attempt);
    } catch (err) {
      console.log("❌ Result fetch error:", err);
      setAttempt(null);
    } finally {
      setLoading(false);
    }
  };

  /* ================= REFRESH ON FOCUS ================= */
  useFocusEffect(
    useCallback(() => {
      loadResult();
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
  if (!attempt) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>No result found</Text>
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

      {/* SUMMARY */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Quiz Result</Text>

        <View style={styles.scoreRow}>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreValue}>
              {attempt.total_score}
            </Text>
            <Text style={styles.scoreLabel}>Score</Text>
          </View>

          <View style={styles.scoreBox}>
            <Text style={styles.scoreValue}>
              {attempt.percentage}%
            </Text>
            <Text style={styles.scoreLabel}>Percentage</Text>
          </View>
        </View>
      </View>

      {/* QUESTIONS */}
      {attempt.answers.map((ans: any, index: number) => {
        const q = ans.question_id;
        if (!q) return null;

        return (
          <View key={q._id} style={styles.questionCard}>
            <Text style={styles.questionText}>
              {index + 1}. {q.question_text}
            </Text>

            {Object.entries(q.options).map(([key, value]) => {
              const isCorrect = q.correct_option === key;
              const isSelected = ans.selected_option === key;

              return (
                <View
                  key={key}
                  style={[
                    styles.option,
                    isCorrect && styles.correctOption,
                    isSelected && !isCorrect && styles.wrongOption,
                  ]}
                >
                  <Text style={styles.optionText}>
                    {key}. {value}
                  </Text>
                </View>
              );
            })}

            <Text
              style={[
                styles.resultText,
                ans.is_correct
                  ? styles.correctText
                  : styles.wrongText,
              ]}
            >
              {ans.is_correct
                ? `✔ Correct (+${ans.marks_awarded})`
                : "✘ Wrong (0)"}
            </Text>
          </View>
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

  backRow: {
    marginTop:50,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  backText: {

    color: "#a5b4fc",
    fontSize: 14,
  },

  muted: {
    color: "#6b7280",
    fontSize: 14,
  },

  /* SUMMARY */
  summaryCard: {
    backgroundColor: "#020617",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#111",
  },
  summaryTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },
  scoreRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  scoreBox: {
    width: "48%",
    backgroundColor: "#020617",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#1f2933",
  },
  scoreValue: {
    color: "#22c55e",
    fontSize: 22,
    fontWeight: "700",
  },
  scoreLabel: {
    color: "#9ca3af",
    fontSize: 12,
    marginTop: 4,
  },

  /* QUESTION */
  questionCard: {
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#111",
  },
  questionText: {
    color: "#fff",
    fontWeight: "600",
    marginBottom: 12,
  },

  option: {
    padding: 10,
    borderRadius: 8,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: "#1f2933",
  },
  correctOption: {
    backgroundColor: "#022c22",
    borderColor: "#22c55e",
  },
  wrongOption: {
    backgroundColor: "#3f1d1d",
    borderColor: "#ef4444",
  },
  optionText: {
    color: "#fff",
    fontSize: 13,
  },

  resultText: {
    marginTop: 8,
    fontWeight: "600",
    fontSize: 13,
  },
  correctText: {
    color: "#22c55e",
  },
  wrongText: {
    color: "#ef4444",
  },
});