import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import API from "../../services/API";
import { router } from "expo-router";

/* ================= TYPES ================= */
type PickedFile = {
  uri: string;
  name: string;
  mimeType?: string;
};

export default function TeacherNotes() {
  console.log("🟢 TeacherNotes mounted");

  /* ================= STATE ================= */
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<any[]>([]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [standards, setStandards] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [filteredSubjects, setFilteredSubjects] = useState<any[]>([]);

  const [standardId, setStandardId] = useState<string | null>(null);
  const [subjectId, setSubjectId] = useState<string | null>(null);

  const [files, setFiles] = useState<PickedFile[]>([]);

  const [showStd, setShowStd] = useState(false);
  const [showSub, setShowSub] = useState(false);

  /* ================= LOAD NOTES ================= */
  const loadNotes = async () => {
    console.log("📘 loadNotes START");
    setLoading(true);
    try {
      const res = await API.get("/notes/teacher");
      console.log("📦 Notes response:", res.data);

      if (res.data?.success) {
        setNotes(res.data.notes || []);
        console.log("✅ Notes count:", res.data.notes.length);
      }
    } catch (err: any) {
      console.log("❌ loadNotes ERROR:", err?.response?.data || err.message);
    }
    setLoading(false);
    console.log("📘 loadNotes END");
  };

  /* ================= LOAD SUBJECTS ================= */
  const loadTeacherSubjects = async () => {
    try {
      console.log("📗 loadTeacherSubjects");

      const me = await API.get("/user/me");
      const teacherId = me.data.user._id;

      const res = await API.get(`/teacher/${teacherId}/subjects`);
      if (!res.data?.success) return;

      const subs = res.data.subjects;
      setSubjects(subs);

      const map = new Map();
      subs.forEach((s: any) => {
        if (s.standard_id?._id) {
          map.set(s.standard_id._id, s.standard_id);
        }
      });

      setStandards(Array.from(map.values()));
    } catch (err) {
      console.log("❌ loadTeacherSubjects ERROR", err);
    }
  };

  useEffect(() => {
    loadNotes();
    loadTeacherSubjects();
  }, []);

  /* ================= FILE PICKER ================= */
  const pickFiles = async () => {
    console.log("📂 pickFiles clicked");

    const res = await DocumentPicker.getDocumentAsync({
      multiple: true,
      type: ["application/pdf", "image/*"],
      copyToCacheDirectory: true,
    });

    if (!res.canceled) {
      setFiles(res.assets as any);
      console.log("📎 Files selected:", res.assets.length);
    }
  };

  /* ================= RESET FORM ================= */
  const resetForm = () => {
    setTitle("");
    setDescription("");
    setStandardId(null);
    setSubjectId(null);
    setFiles([]);
    setEditingId(null);
    setShowForm(false);
  };

  /* ================= SUBMIT ================= */
  const submitNote = async () => {
    console.log("🚀 submitNote");

    if (!title || !standardId || !subjectId || files.length === 0) {
      Alert.alert("Missing data", "All fields and files are required");
      return;
    }

    try {
      const form = new FormData();
      form.append("title", title);
      form.append("description", description);
      form.append("standard_id", standardId);
      form.append("subject_id", subjectId);

      files.forEach((f) => {
        form.append("files", {
          uri: f.uri,
          name: f.name,
          type: f.mimeType || "application/octet-stream",
        } as any);
      });

      let res;
      if (editingId) {
        console.log("✏ Updating note:", editingId);
        res = await API.put(`/notes/${editingId}`, form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        console.log("➕ Creating note");
        res = await API.post("/notes", form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      console.log("✅ submit response:", res.data);
      resetForm();
      loadNotes();
    } catch (err: any) {
      console.log("❌ submitNote ERROR:", err?.response?.data || err.message);
    }
  };

  /* ================= EDIT ================= */
  const editNote = (note: any) => {
    console.log("✏ editNote:", note._id);

    setEditingId(note._id);
    setTitle(note.title);
    setDescription(note.description || "");
    setStandardId(note.standard_id?._id);
    setFilteredSubjects(
      subjects.filter(
        (s) => s.standard_id?._id === note.standard_id?._id
      )
    );
    setSubjectId(note.subject_id?._id);
    setFiles([]);
    setShowForm(true);
  };

  /* ================= DELETE ================= */
  const deleteNote = async (id: string) => {
    Alert.alert("Delete Note", "Are you sure?", [
      { text: "Cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await API.delete(`/notes/${id}`);
          loadNotes();
        },
      },
    ]);
  };

  /* ================= UI ================= */
  return (
    <ScrollView style={styles.container}>
      <View style={styles.headerRow}>
  <Pressable onPress={() => router.back()}>
    <Ionicons name="arrow-back" size={24} color="#fff" />
  </Pressable>
  <Text style={styles.header}>Notes</Text>
</View>

      <Pressable
        style={styles.addBtn}
        onPress={() => {
          resetForm();
          setShowForm(true);
        }}
      >
        <Ionicons name="add" size={18} color="#fff" />
        <Text style={{ color: "#fff" }}>Add Note</Text>
      </Pressable>

      {/* FORM */}
      {showForm && (
        <View style={styles.form}>
          <TextInput
            placeholder="Title"
            placeholderTextColor="#9ca3af"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
          />

          <TextInput
            placeholder="Description"
            placeholderTextColor="#9ca3af"
            value={description}
            onChangeText={setDescription}
            style={styles.input}
          />

          {/* STANDARD */}
          <Pressable
            style={styles.selectBox}
            onPress={() => setShowStd(!showStd)}
          >
            <Text style={styles.selectText}>
              {standardId
                ? standards.find((s) => s._id === standardId)?.name
                : "Select Standard"}
            </Text>
          </Pressable>

          {showStd &&
            standards.map((std) => (
              <Pressable
                key={std._id}
                style={styles.option}
                onPress={() => {
                  setStandardId(std._id);
                  setFilteredSubjects(
                    subjects.filter(
                      (s) => s.standard_id?._id === std._id
                    )
                  );
                  setSubjectId(null);
                  setShowStd(false);
                }}
              >
                <Text style={styles.optionText}>{std.name}</Text>
              </Pressable>
            ))}

          {/* SUBJECT */}
          <Pressable
            style={styles.selectBox}
            onPress={() => {
              if (!standardId) return;
              setShowSub(!showSub);
            }}
          >
            <Text style={styles.selectText}>
              {subjectId
                ? filteredSubjects.find((s) => s._id === subjectId)?.name
                : "Select Subject"}
            </Text>
          </Pressable>

          {showSub &&
            filteredSubjects.map((sub) => (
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

          <Pressable style={styles.fileBtn} onPress={pickFiles}>
            <Text style={{ color: "#fff" }}>
              Choose Files ({files.length})
            </Text>
          </Pressable>

          <Pressable style={styles.submitBtn} onPress={submitNote}>
            <Text style={{ color: "#fff" }}>
              {editingId ? "Update" : "Upload"}
            </Text>
          </Pressable>
        </View>
      )}

      {/* LIST */}
      {loading ? (
        <ActivityIndicator color="#6366f1" />
      ) : notes.length === 0 ? (
        <Text style={styles.muted}>No notes available</Text>
      ) : (
        notes.map((n) => (
          <View key={n._id} style={styles.note}>
            <Text style={styles.noteTitle}>{n.title}</Text>
            <Text style={styles.meta}>
              {n.subject_id?.name} • {n.standard_id?.name}
            </Text>

            <View style={styles.actions}>
              <Pressable onPress={() => editNote(n)}>
                <Ionicons name="create-outline" size={18} color="#a5b4fc" />
              </Pressable>
              <Pressable onPress={() => deleteNote(n._id)}>
                <Ionicons name="trash-outline" size={18} color="#ef4444" />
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
  headerRow: {
  flexDirection: "row",
  alignItems: "center",
  gap: 12,
  marginTop: 50,

},
  container: { flex: 1, backgroundColor: "#000", padding: 16 },
  header: { color: "#fff", fontSize: 22, fontWeight: "700", marginBottom: 16,marginTop:10 },

  addBtn: {
    
    flexDirection: "row",
    gap: 6,
    backgroundColor: "#312e81",
    padding: 10,
    borderRadius: 20,
    alignItems: "center",
    marginBottom: 12,
  },

  form: {
    backgroundColor: "#020617",
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },

  input: {
    borderWidth: 1,
    borderColor: "#1f2933",
    borderRadius: 8,
    padding: 10,
    color: "#fff",
    marginBottom: 8,
  },

  selectBox: {
    borderWidth: 1,
    borderColor: "#1f2933",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    backgroundColor: "#020617",
  },

  selectText: { color: "#fff" },

  option: {
    padding: 10,
    backgroundColor: "#020617",
    borderBottomWidth: 1,
    borderBottomColor: "#1f2933",
  },

  optionText: { color: "#a5b4fc" },

  fileBtn: {
    backgroundColor: "#1e293b",
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },

  submitBtn: {
    backgroundColor: "#4f46e5",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },

  note: {
    backgroundColor: "#020617",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },

  noteTitle: { color: "#fff", fontSize: 16, fontWeight: "600" },
  meta: { color: "#9ca3af", fontSize: 12 },

  actions: { flexDirection: "row", gap: 16, marginTop: 8 },

  muted: { color: "#6b7280", fontSize: 13 },
});