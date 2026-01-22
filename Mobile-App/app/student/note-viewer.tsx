import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { WebView } from "react-native-webview";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { BACKEND_URL } from "../config/env";

export default function NoteViewer() {
  const { url, type, name } = useLocalSearchParams();

  if (!url) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#ef4444" }}>Invalid file</Text>
      </View>
    );
  }

  const fullUrl = `${BACKEND_URL}${url}`;

  const shareFile = async () => {
    try {
      console.log("📤 SHARE START");

      const localPath = FileSystem.documentDirectory + name;
      console.log("📂 Local path:", localPath);

      const download = await FileSystem.downloadAsync(fullUrl, localPath);
      console.log("✅ Downloaded:", download.uri);

      await Sharing.shareAsync(download.uri);
      console.log("📤 Share opened");
    } catch (err) {
      console.log("❌ Share error:", err);
    }
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {name}
        </Text>

        <Pressable onPress={shareFile}>
          <Ionicons name="share-outline" size={22} color="#22c55e" />
        </Pressable>
      </View>

      {/* CONTENT */}
      {type === "pdf" ? (
        <WebView
          source={{ uri: fullUrl }}
          startInLoadingState
          renderLoading={() => (
            <ActivityIndicator style={{ marginTop: 20 }} />
          )}
        />
      ) : (
        <WebView source={{ uri: fullUrl }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  header: {
    marginTop:70,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#111",
  },
  title: {
    color: "#fff",
    fontSize: 14,
    flex: 1,
  },
  center: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
});