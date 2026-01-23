import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
} from "react-native";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import API from "../../services/API";

export default function StudentReport() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const submitReport = async () => {
    if (!title.trim() || !message.trim()) {
      Alert.alert("Missing data", "Title and message are required");
      return;
    }

    try {
      setLoading(true);

      const res = await API.post("/reports", {
        title,
        message,
      });

      if (res.data?.success) {
        Alert.alert(
          "Report submitted",
          "Your report has been sent to admin",
          [{ text: "OK", onPress: () => router.back() }]
        );
      } else {
        Alert.alert("Error", res.data?.message || "Failed");
      }
    } catch (err: any) {
      Alert.alert("Error", err?.response?.data?.message || "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.headerTitle}>Report an Issue</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* FORM */}
      <View style={styles.form}>
        <TextInput
          placeholder="Title"
          placeholderTextColor="#9ca3af"
          value={title}
          onChangeText={setTitle}
          style={styles.input}
        />

        <TextInput
          placeholder="Describe your issue..."
          placeholderTextColor="#9ca3af"
          value={message}
          onChangeText={setMessage}
          style={[styles.input, styles.textarea]}
          multiline
        />

        <Pressable
          style={styles.submitBtn}
          onPress={submitReport}
          disabled={loading}
        >
          <Ionicons name="send-outline" size={18} color="#fff" />
          <Text style={styles.submitText}>
            {loading ? "Sending..." : "Submit Report"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    padding: 16,
  },

  header: {
    marginTop: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },

  form: {
    backgroundColor: "#020617",
    borderRadius: 14,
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
  },

  textarea: {
    height: 120,
    textAlignVertical: "top",
  },

  submitBtn: {
    backgroundColor: "#312e81",
    padding: 14,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
  },

  submitText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "500",
  },
});