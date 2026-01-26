import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";
import { useState, useCallback } from "react";
import { useLocalSearchParams, router, useFocusEffect } from "expo-router";
import API from "../../../services/API";

export default function StudentQuizAttempt() {
  const { quizId } = useLocalSearchParams<{ quizId: string }>();

  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  /* ================= LOAD QUESTIONS ================= */
  const loadQuestions = async () => {
    try {
      setLoading(true);
      setAnswers({}); // reset previous answers

      const res = await API.get(
        `/quizzes/${quizId}/questions`
      );

      setQuestions(res.data.questions || []);
    } catch (err: any) {
      Alert.alert(
        "Error",
        err?.response?.data?.message ||
          "Failed to load quiz"
      );
      router.back();
    } finally {
      setLoading(false);
    }
  };

  /* ================= REFRESH ON FOCUS ================= */
  useFocusEffect(
    useCallback(() => {
      loadQuestions();
    }, [quizId])
  );

  /* ================= SELECT OPTION ================= */
  const selectOption = (questionId: string, option: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  };

  /* ================= SUBMIT QUIZ ================= */
  const submitQuiz = async () => {
    if (questions.length !== Object.keys(answers).length) {
      Alert.alert(
        "Incomplete",
        "Please answer all questions"
      );
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        answers: questions.map((q) => ({
          question_id: q._id,
          selected_option: answers[q._id],
        })),
      };

      await API.post(
        `/quizzes/${quizId}/attempt`,
        payload
      );

      Alert.alert("Success", "Quiz submitted", [
        {
          text: "View Result",
          onPress: () =>
            router.replace(
              `/student/quiz/result?quizId=${quizId}`
            ),
        },
      ]);
    } catch (err: any) {
      Alert.alert(
        "Error",
        err?.response?.data?.message ||
          "Submission failed"
      );
    } finally {
      setSubmitting(false);
    }
  };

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
      <Text style={styles.title}>Attempt Quiz</Text>

      {questions.map((q, index) => (
        <View key={q._id} style={styles.card}>
          <Text style={styles.question}>
            {index + 1}. {q.question_text}
          </Text>

          {Object.entries(q.options).map(([key, value]) => {
            const selected = answers[q._id] === key;

            return (
              <Pressable
                key={key}
                onPress={() =>
                  selectOption(q._id, key)
                }
                style={[
                  styles.option,
                  selected && styles.optionActive,
                ]}
              >
                <Text style={styles.optionText}>
                  {key}. {value}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}

      <Pressable
        style={[
          styles.submitBtn,
          submitting && { opacity: 0.6 },
        ]}
        onPress={submitQuiz}
        disabled={submitting}
      >
        <Text style={styles.submitText}>
          {submitting
            ? "Submitting..."
            : "Submit Quiz"}
        </Text>
      </Pressable>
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

  title: {
    marginTop:50,
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },

  card: {
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#111",
  },

  question: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12,
  },

  option: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f2933",
    marginBottom: 8,
  },

  optionActive: {
    backgroundColor: "#312e81",
    borderColor: "#6366f1",
  },

  optionText: {
    color: "#e5e7eb",
    fontSize: 13,
  },

  submitBtn: {
    backgroundColor: "#22c55e",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginVertical: 24,
  },

  submitText: {
    color: "#022c22",
    fontSize: 15,
    fontWeight: "700",
  },
});