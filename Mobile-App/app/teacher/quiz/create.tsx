import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../../services/API";

export default function CreateQuiz() {
  const { edit, quizId } = useLocalSearchParams<{
    edit?: string;
    quizId?: string;
  }>();

  const isEdit = edit === "1";

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [standards, setStandards] = useState<any[]>([]);
  const [allSubjects, setAllSubjects] = useState<any[]>([]);
  const [visibleSubjects, setVisibleSubjects] = useState<any[]>([]);

  const [activeStandardId, setActiveStandardId] = useState<string | null>(null);
  const [subjectId, setSubjectId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      const me = await API.get("/user/me");
      const user = me.data.user;

      const subRes = await API.get(`/teacher/${user._id}/subjects`);
      const subjects = subRes.data.subjects || [];
      setAllSubjects(subjects);

      const stdMap = new Map();
      subjects.forEach((s: any) => {
        if (s.standard_id?._id) {
          stdMap.set(s.standard_id._id, s.standard_id);
        }
      });

      const stdList = Array.from(stdMap.values());
      setStandards(stdList);

      if (isEdit && quizId) {
        const res = await API.get(`/quizzes/${quizId}`);
        const quiz = res.data.quiz;

        setTitle(quiz.title);
        setDescription(quiz.description || "");
        setActiveStandardId(quiz.standard_id._id);
        setSubjectId(quiz.subject_id._id);

        filterSubjects(quiz.standard_id._id, subjects);
      } else {
        const defaultStdId = stdList[0]?._id ?? null;
        setActiveStandardId(defaultStdId);
        filterSubjects(defaultStdId, subjects);
      }
    } catch (err) {
      Alert.alert("Error", "Failed to load quiz data");
    } finally {
      setLoading(false);
    }
  };

  const filterSubjects = (stdId: string | null, list = allSubjects) => {
    if (!stdId) return setVisibleSubjects([]);
    setVisibleSubjects(list.filter((s: any) => s.standard_id?._id === stdId));
  };

  const selectStandard = (stdId: string) => {
    setActiveStandardId(stdId);
    setSubjectId(null);
    filterSubjects(stdId);
  };

  const handleSubmit = async () => {
  if (!title) {
    Alert.alert("Error", "Quiz title is required");
    return;
  }

  try {
    setSaving(true);

    if (isEdit && quizId) {
      const res = await API.put(`/quizzes/${quizId}`, {
        title,
        description,
      });

      if (!res.data?.success) {
        Alert.alert(
          "Cannot Update Quiz",
          res.data?.message || "Quiz cannot be updated",
          [{ text: "OK", onPress: () => router.replace("/teacher/quiz") }]
        );
        return;
      }

      Alert.alert("Updated", "Quiz updated successfully", [
        { text: "OK", onPress: () => router.replace("/teacher/quiz") },
      ]);
    } else {
      if (!activeStandardId || !subjectId) {
        Alert.alert("Error", "Select standard & subject");
        return;
      }

      const res = await API.post("/quizzes/", {
        title,
        description,
        standard_id: activeStandardId,
        subject_id: subjectId,
      });

      if (!res.data?.success) {
        Alert.alert(
          "Cannot Create Quiz",
          res.data?.message || "Failed to create quiz"
        );
        return;
      }

      router.replace(
        `/teacher/quiz/add-questions?quizId=${res.data.quiz._id}`
      );
    }
  } catch (err: any) {
    Alert.alert(
      "Action Not Allowed",
      err?.response?.data?.message ||
        "This quiz has student attempts and cannot be modified",
      [{ text: "OK", onPress: () => router.replace("/teacher/quiz") }]
    );
  } finally {
    setSaving(false);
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
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.title}>{isEdit ? "Edit Quiz" : "Create Quiz"}</Text>
        <View style={{ width: 22 }} />
      </View>

      <View style={styles.card}>
        <TextInput
          placeholder="Quiz Title"
          placeholderTextColor="#6b7280"
          style={styles.input}
          value={title}
          onChangeText={setTitle}
        />

        <TextInput
          placeholder="Description (optional)"
          placeholderTextColor="#6b7280"
          style={[styles.input, styles.textarea]}
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <Text style={styles.label}>Standard</Text>
        <View style={styles.row}>
          {standards.map((std) =>
            isEdit ? (
              <View
                key={std._id}
                style={[styles.chip, std._id === activeStandardId && styles.chipActive]}
              >
                <Text style={styles.chipTextActive}>{std.name}</Text>
              </View>
            ) : (
              <Pressable
                key={std._id}
                onPress={() => selectStandard(std._id)}
                style={[styles.chip, std._id === activeStandardId && styles.chipActive]}
              >
                <Text style={styles.chipTextActive}>{std.name}</Text>
              </Pressable>
            )
          )}
        </View>

        <Text style={styles.label}>Subject</Text>
        <View style={styles.row}>
          {visibleSubjects.map((sub) =>
            isEdit ? (
              <View
                key={sub._id}
                style={[styles.chip, subjectId === sub._id && styles.chipActive]}
              >
                <Text style={styles.chipTextActive}>{sub.name}</Text>
              </View>
            ) : (
              <Pressable
                key={sub._id}
                onPress={() => setSubjectId(sub._id)}
                style={[styles.chip, subjectId === sub._id && styles.chipActive]}
              >
                <Text style={styles.chipTextActive}>{sub.name}</Text>
              </Pressable>
            )
          )}
        </View>

       <Pressable
  style={[
    styles.btn,
    saving && { opacity: 0.6 },
  ]}
  onPress={handleSubmit}
  disabled={saving}
>
  {saving ? (
    <ActivityIndicator color="#fff" />
  ) : (
    <Text style={styles.btnText}>
      {isEdit ? "Update Quiz" : "Create Quiz"}
    </Text>
  )}
</Pressable>
      </View>
    </ScrollView>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: "#000", justifyContent: "center", alignItems: "center" },
  container: { flex: 1, backgroundColor: "#000", padding: 16 },
  header: { marginTop: 42, flexDirection: "row", justifyContent: "space-between", marginBottom: 20 },
  title: { color: "#fff", fontSize: 18, fontWeight: "600" },
  card: { backgroundColor: "#020617", borderRadius: 16, padding: 16, borderWidth: 1, borderColor: "#111" },
  input: { borderWidth: 1, borderColor: "#1f2933", borderRadius: 10, padding: 12, color: "#fff", marginBottom: 12 },
  textarea: { height: 90, textAlignVertical: "top" },
  label: { color: "#9ca3af", fontSize: 13, marginBottom: 6, marginTop: 8 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: "#1f2933" },
  chipActive: { backgroundColor: "#312e81", borderColor: "#6366f1" },
  chipTextActive: { color: "#fff", fontWeight: "600" },
  btn: { marginTop: 16, backgroundColor: "#6366f1", paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  btnText: { color: "#fff", fontSize: 15, fontWeight: "600" },
});