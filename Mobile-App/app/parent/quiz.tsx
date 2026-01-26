import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { useState, useCallback } from "react";
import { useLocalSearchParams, useFocusEffect, router } from "expo-router";
import API from "../../services/API";
import { Ionicons } from "@expo/vector-icons";

export default function ParentQuizList() {
  const { studentId } = useLocalSearchParams<{ studentId: string }>();

  const [loading, setLoading] = useState(true);
  const [attempts, setAttempts] = useState<any[]>([]);

  const loadAttempts = async () => {
    try {
      setLoading(true);
      const res = await API.get(
        `/quizzes/parent/${studentId}`
      );
console.log(res)
      if (res.data?.success) {
        setAttempts(res.data.attempts || []);
      } else {
        setAttempts([]);
      }
    } catch (err) {
      console.log("Parent quiz fetch error:", err);
      setAttempts([]);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadAttempts();
    }, [studentId])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  if (attempts.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>No quiz attempts yet</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Pressable style={styles.backRow} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={20} color="#a5b4fc" />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      {attempts.map((a) => (
        <Pressable
          key={a._id}
          style={styles.card}
          onPress={() =>
            router.push(
              `/parent/quiz/detail?attemptId=${a._id}`
            )
          }
        >
          <Text style={styles.quizTitle}>
            {a.quiz_id?.title}
          </Text>

          <View style={styles.row}>
            <Text style={styles.stat}>
              Score: {a.total_score}
            </Text>
            <Text style={styles.stat}>
              {a.percentage}%
            </Text>
          </View>

          <Text style={styles.date}>
            {new Date(a.createdAt).toLocaleDateString()}
          </Text>
        </Pressable>
      ))}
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
  },
  card: {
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
    marginBottom: 6,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stat: {
    color: "#22c55e",
    fontSize: 13,
    fontWeight: "600",
  },
  date: {
    marginTop: 6,
    color: "#9ca3af",
    fontSize: 12,
  },
});