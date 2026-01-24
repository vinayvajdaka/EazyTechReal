import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import API from "../services/API";

export default function ForgotPassword() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const submitRequest = async () => {
    if (!username.trim() || !email.trim()) {
      Alert.alert("Error", "Username and email are required");
      return;
    }

    try {
      setLoading(true);

      const res = await API.post("/forgot-password", {
        username: username.trim(),
        email: email.trim(),
      });

      if (res.data?.success) {
        Alert.alert(
          "Request sent",
          "Admin will reset your password and send it to your email.",
          [{ text: "OK", onPress: () => router.back() }]
        );
      } else {
        Alert.alert("Error", res.data?.message || "Failed");
      }
    } catch (err: any) {
      Alert.alert(
        "Error",
        err?.response?.data?.message || "Failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Forgot Password</Text>
      <Text style={styles.sub}>
        Enter your username and email
      </Text>

      <TextInput
        placeholder="Username"
        placeholderTextColor="#6b7280"
        style={styles.input}
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />

      <TextInput
        placeholder="Email (where admin will reply)"
        placeholderTextColor="#6b7280"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <Pressable
        style={styles.btn}
        onPress={submitRequest}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.btnText}>Send Request</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 6,
  },
  sub: {
    color: "#9ca3af",
    fontSize: 13,
    marginBottom: 20,
  },
  input: {
    height: 52,
    borderRadius: 10,
    backgroundColor: "#020617",
    paddingHorizontal: 16,
    color: "#fff",
    borderWidth: 1,
    borderColor: "#111827",
    marginBottom: 16,
  },
  btn: {
    height: 52,
    borderRadius: 10,
    backgroundColor: "#6366f1",
    justifyContent: "center",
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});