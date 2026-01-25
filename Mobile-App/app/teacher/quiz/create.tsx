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
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../../services/API";

export default function CreateQuiz() {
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

      const defaultStdId = stdList[0]?._id ?? null;
      setActiveStandardId(defaultStdId);
      filterSubjects(defaultStdId, subjects);
    } catch (err) {
      console.log("Create quiz load error:", err);
      Alert.alert("Error", "Failed to load quiz data");
    } finally {
      setLoading(false);
    }
  };

  const filterSubjects = (stdId: string | null, list = allSubjects) => {
    if (!stdId) {
      setVisibleSubjects([]);
      return;
    }

    setVisibleSubjects(
      list.filter((s: any) => s.standard_id?._id === stdId)
    );
  };

  const selectStandard = (stdId: string) => {
    setActiveStandardId(stdId);
    setSubjectId(null);
    filterSubjects(stdId);
  };

  const handleCreateQuiz = async () => {
    if (!title || !activeStandardId || !subjectId) {
      Alert.alert("Error", "Please fill all required fields");
      return;
    }

    try {
      setSaving(true);

      const res = await API.post("/quizzes", {
        title,
        description,
        standard_id: activeStandardId,
        subject_id: subjectId,
      });

      const quizId = res.data?.quiz?._id;

      if (!quizId) {
        throw new Error("Quiz ID missing");
      }

      Alert.alert("Quiz Created", "Now add questions", [
        {
          text: "Continue",
          onPress: () =>
            router.replace(
              `/teacher/quiz/add-questions?quizId=${quizId}`
            ),
        },
      ]);
    } catch (err: any) {
      Alert.alert(
        "Error",
        err?.response?.data?.message || "Failed to create quiz"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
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
        <Text style={styles.title}>Create Quiz</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* FORM */}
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

        <Text style={styles.label}>Select Standard</Text>
        <View style={styles.row}>
          {standards.map((std) => (
            <Pressable
              key={std._id}
              onPress={() => selectStandard(std._id)}
              style={[
                styles.chip,
                std._id === activeStandardId && styles.chipActive,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  std._id === activeStandardId && styles.chipTextActive,
                ]}
              >
                {std.name}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Select Subject</Text>
        <View style={styles.row}>
          {visibleSubjects.length === 0 ? (
            <Text style={styles.muted}>No subjects for this standard</Text>
          ) : (
            visibleSubjects.map((sub) => (
              <Pressable
                key={sub._id}
                onPress={() => setSubjectId(sub._id)}
                style={[
                  styles.chip,
                  subjectId === sub._id && styles.chipActive,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    subjectId === sub._id && styles.chipTextActive,
                  ]}
                >
                  {sub.name}
                </Text>
              </Pressable>
            ))
          )}
        </View>

        <Pressable
          style={styles.btn}
          onPress={handleCreateQuiz}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Create Quiz</Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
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
  header: {
    marginTop: 42, // slightly reduced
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
  textarea: {
    height: 90,
    textAlignVertical: "top",
  },
  label: {
    color: "#9ca3af",
    fontSize: 13,
    marginBottom: 6,
    marginTop: 8,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#1f2933",
  },
  chipActive: {
    backgroundColor: "#312e81",
    borderColor: "#6366f1",
  },
  chipText: {
    color: "#9ca3af",
    fontSize: 13,
  },
  chipTextActive: {
    color: "#fff",
    fontWeight: "600", // 🔥 polish
  },
  muted: {
    color: "#6b7280",
    fontSize: 13,
  },
  btn: {
    marginTop: 16,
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
});