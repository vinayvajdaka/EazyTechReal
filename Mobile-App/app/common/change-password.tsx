import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../services/API";

export default function ChangePassword() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      Alert.alert("Error", "All fields are required");
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert(
        "Error",
        "New password must be at least 6 characters"
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      const res = await API.put("/user/change-password", {
        old_password: oldPassword,
        new_password: newPassword,
      });

      if (res.data?.success) {
        Alert.alert(
          "Success",
          "Password changed successfully",
          [
            {
              text: "OK",
              onPress: () => router.back(),
            },
          ]
        );
      } else {
        Alert.alert("Error", res.data?.message);
      }
    } catch (err: any) {
      Alert.alert(
        "Error",
        err.response?.data?.message || "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <Pressable
        style={styles.backRow}
        onPress={() => router.back()}
      >
        <Ionicons
          name="arrow-back"
          size={20}
          color="#a5b4fc"
        />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      <Text style={styles.title}>Change Password</Text>

      {/* OLD PASSWORD */}
      <TextInput
        placeholder="Old Password"
        placeholderTextColor="#6b7280"
        secureTextEntry
        value={oldPassword}
        onChangeText={setOldPassword}
        style={styles.input}
      />

      {/* NEW PASSWORD */}
      <TextInput
        placeholder="New Password"
        placeholderTextColor="#6b7280"
        secureTextEntry
        value={newPassword}
        onChangeText={setNewPassword}
        style={styles.input}
      />

      {/* CONFIRM PASSWORD */}
      <TextInput
        placeholder="Confirm New Password"
        placeholderTextColor="#6b7280"
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        style={styles.input}
      />

      {/* BUTTON */}
      <Pressable
        style={styles.saveBtn}
        onPress={handleChangePassword}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.saveText}>
            Update Password
          </Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    padding: 20,
  },
  backRow: {
    marginTop: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 20,
  },
  backText: {
    color: "#a5b4fc",
    fontSize: 14,
  },
  title: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 20,
  },
  input: {
    backgroundColor: "#020617",
    borderWidth: 1,
    borderColor: "#1f2933",
    borderRadius: 10,
    padding: 14,
    color: "#fff",
    marginBottom: 14,
  },
  saveBtn: {
    marginTop: 10,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#6366f1",
    alignItems: "center",
  },
  saveText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
});