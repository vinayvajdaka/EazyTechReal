import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useState } from "react";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../../services/API";

export default function AddQuestions() {
  const { quizId } = useLocalSearchParams<{ quizId: string }>();

  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctOption, setCorrectOption] = useState<number>(0);
  const [points, setPoints] = useState("1");

  const [questionList, setQuestionList] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);

  if (!quizId) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#fff" }}>Invalid Quiz</Text>
      </View>
    );
  }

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
    };

    console.log("➕ Added to local list:", item);

    setQuestionList((prev) => [...prev, item]);

    // reset inputs
    setQuestion("");
    setOptions(["", "", "", ""]);
    setCorrectOption(0);
    setPoints("1");
  };

  /* ================= SAVE ALL ================= */
  const saveAllQuestions = async () => {
    if (questionList.length === 0) {
      Alert.alert("Error", "No questions added");
      return;
    }

    try {
      setSaving(true);

      for (let i = 0; i < questionList.length; i++) {
        console.log(`📤 Sending question ${i + 1}`, questionList[i]);

        await API.post(
          `/quizzes/${quizId}/question`,
          questionList[i]
        );

        console.log(`✅ Question ${i + 1} saved`);
      }

      Alert.alert("Success", "All questions added");
      setQuestionList([]);
    } catch (err: any) {
      console.log("❌ API error:", err);
      Alert.alert(
        "Error",
        err?.response?.data?.message || "Failed to save questions"
      );
    } finally {
      setSaving(false);
    }
  };

  /* ================= PUBLISH ================= */
  const publishQuiz = async () => {
    try {
      await API.put(`/quizzes/${quizId}/publish`);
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
    <ScrollView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.title}>Add Questions</Text>
        <View style={{ width: 22 }} />
      </View>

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
          <Text style={styles.btnText}>
            Add to List ({questionList.length})
          </Text>
        </Pressable>

        <Pressable style={styles.saveBtn} onPress={saveAllQuestions}>
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Save All Questions</Text>
          )}
        </Pressable>
      </View>

      <Pressable style={styles.publishBtn} onPress={publishQuiz}>
        <Ionicons name="rocket-outline" size={18} color="#22c55e" />
        <Text style={styles.publishText}>Publish Quiz</Text>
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
    marginTop: 20,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#22c55e",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  publishText: {
    color: "#22c55e",
    fontSize: 15,
    fontWeight: "600",
  },
});