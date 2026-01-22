import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
  Alert,
} from "react-native";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system/legacy";
import API from "../../services/API";
import { BACKEND_URL } from "../config/env";

/* ================= TYPES ================= */
type NoteFile = {
  file_url: string;
  file_type: string;
};

export default function StudentNotes() {
  console.log("🟢 StudentNotes mounted");

  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<any[]>([]);

  /* ================= LOAD NOTES ================= */
  const loadNotes = async () => {
    console.log("📘 loadNotes START");
    try {
      setLoading(true);
      const res = await API.get("/notes/student");
      console.log("📦 Notes response:", res.data);

      if (res.data?.success) {
        setNotes(res.data.notes || []);
        console.log("✅ Notes count:", res.data.notes.length);
      }
    } catch (err: any) {
      console.log("❌ loadNotes ERROR:", err?.message);
    } finally {
      setLoading(false);
      console.log("📘 loadNotes END");
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  /* ================= DOWNLOAD ================= */
const downloadFile = async (fileUrl: string) => {
  try {
    console.log("📥 DOWNLOAD START");

    if (!fileUrl) return;

    const fullUrl = `${BACKEND_URL}${fileUrl}`;
    const fileName = fileUrl.split("/").pop();
    const localPath = FileSystem.documentDirectory + fileName;

    console.log("🌐 Full URL:", fullUrl);
    console.log("📂 Local Path:", localPath);

    const result = await FileSystem.downloadAsync(fullUrl, localPath);

    console.log("✅ Downloaded:", result.uri);

    Alert.alert(
      "Download complete",
      `File saved successfully:\n${fileName}`
    );

    console.log("📥 DOWNLOAD END");
  } catch (err: any) {
    console.log("❌ DOWNLOAD ERROR:", err.message);
    Alert.alert("Download failed", err.message);
  }
};

  /* ================= UI ================= */
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Notes</Text>

      {notes.length === 0 ? (
        <Text style={styles.muted}>No notes available</Text>
      ) : (
        notes.map((note) => (
          <View key={note._id} style={styles.noteCard}>
            <Text style={styles.title}>{note.title}</Text>

            {note.description && (
              <Text style={styles.desc}>{note.description}</Text>
            )}

            <Text style={styles.meta}>
              {note.subject_id?.name} • {note.standard_id?.name}
            </Text>

            {note.files?.map((file: NoteFile, idx: number) => (
              <Pressable
                key={idx}
                style={styles.fileRow}
                onPress={() => downloadFile(file.file_url)}
              >
                <Ionicons
                  name={
                    file.file_type === "pdf"
                      ? "document-text-outline"
                      : "image-outline"
                  }
                  size={18}
                  color="#a5b4fc"
                />

                <Text style={styles.fileText}>
                  {file.file_url.split("/").pop()}
                </Text>

                <Ionicons
                  name="download-outline"
                  size={18}
                  color="#22c55e"
                />
              </Pressable>
            ))}
          </View>
        ))
      )}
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
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 16,
  },
  muted: {
    color: "#6b7280",
    fontSize: 14,
    textAlign: "center",
  },
  noteCard: {
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#111",
  },
  title: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  desc: {
    color: "#9ca3af",
    fontSize: 13,
    marginTop: 4,
  },
  meta: {
    color: "#a5b4fc",
    fontSize: 12,
    marginTop: 6,
    marginBottom: 8,
  },
  fileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: "#111",
  },
  fileText: {
    flex: 1,
    color: "#c7d2fe",
    fontSize: 13,
  },
});