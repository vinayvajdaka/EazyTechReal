import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
  Alert,
  Platform,
} from "react-native";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import API from "../../services/API";
import { BACKEND_URL } from "../config/env";
import { router } from "expo-router";
/* ================= TYPES ================= */
type NoteFile = {
  file_url: string;
  file_type: string;
};

export default function StudentNotes() {
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<any[]>([]);

  /* ================= LOAD NOTES ================= */
  const loadNotes = async () => {
    try {
      setLoading(true);
      const res = await API.get("/notes/student");
      if (res.data?.success) {
        setNotes(res.data.notes || []);
      }
    } catch {
      Alert.alert("Error", "Failed to load notes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  /* ================= DOWNLOAD ================= */
 const downloadFile = async (fileUrl: string) => {
  try {
    if (!fileUrl) {
      Alert.alert("Invalid file");
      return;
    }

    const fullUrl = `${BACKEND_URL}${fileUrl}`;
    const fileName = fileUrl.split("/").pop()!;
    const localUri = FileSystem.documentDirectory + fileName;

    // 1️⃣ DOWNLOAD (legacy API)
    const { uri } = await FileSystem.downloadAsync(fullUrl, localUri);

    // 2️⃣ ANDROID → SAVE TO DOWNLOADS
    if (Platform.OS === "android") {
      const permission =
        await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert("Permission denied");
        return;
      }

      const destUri =
        await FileSystem.StorageAccessFramework.createFileAsync(
          permission.directoryUri,
          fileName,
          "application/octet-stream"
        );

      const data = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      await FileSystem.writeAsStringAsync(destUri, data, {
        encoding: FileSystem.EncodingType.Base64,
      });

      Alert.alert("Downloaded", "Saved to Downloads");
      return;
    }

    // 3️⃣ IOS → FILES APP
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri);
    } else {
      Alert.alert("Downloaded", "Saved locally");
    }
  } catch (err: any) {
    console.log("DOWNLOAD ERROR:", err);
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
      <View style={styles.headerRow}>
  <Pressable onPress={() => router.back()}>
    <Ionicons name="arrow-back" size={24} color="#fff" />
  </Pressable>
  <Text style={styles.header}>Notes</Text>
</View>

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
  headerRow: {
  flexDirection: "row",
  alignItems: "center",
  gap: 12,
  marginTop: 50,
  marginBottom: 16,
},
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
    marginTop:10
  },
  muted: {
    color: "#6b7280",
    fontSize: 14,
    marginTop: 20,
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