import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import API from "../../services/API";
import { BACKEND_URL } from "../config/env";

export default function TeacherEditProfile() {
  const { profile }: any = useLocalSearchParams();
  const data = profile ? JSON.parse(profile) : null;

  const [form, setForm] = useState({
    first_name: data?.first_name ?? "",
    last_name: data?.last_name ?? "",
    email: data?.email ?? "",
    phone: data?.phone ?? "",
  });

  const [avatar, setAvatar] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  if (!data) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#fff" }}>Invalid profile</Text>
      </View>
    );
  }

  /* ---------------- PICK AVATAR ---------------- */
  const pickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
    });

    if (!result.canceled) {
      setAvatar(result.assets[0]);
    }
  };

  /* ---------------- SAVE PROFILE ---------------- */
  const handleSave = async () => {
    const formData = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      if (value) formData.append(key, value);
    });

    if (avatar) {
      formData.append("avatar", {
        uri: avatar.uri,
        name: "avatar.jpg",
        type: "image/jpeg",
      } as any);
    }

    try {
      setLoading(true);

      await API.put("/user/me", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      Alert.alert("Success", "Profile updated successfully");
      router.back();
    } catch (err: any) {
      console.log("UPDATE ERROR:", err?.response?.data || err);
      Alert.alert(
        "Error",
        err?.response?.data?.message || "Update failed"
      );
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- UI ---------------- */
  return (
    <View style={styles.container}>
      {/* AVATAR */}
      <Pressable style={styles.avatarWrap} onPress={pickAvatar}>
        {avatar ? (
          <Image source={{ uri: avatar.uri }} style={styles.avatar} />
        ) : data.avatar ? (
          <Image
            source={{
              uri: `${BACKEND_URL}${data.avatar}?t=${Date.now()}`,
            }}
            style={styles.avatar}
          />
        ) : (
          <Ionicons name="person" size={40} color="#6366f1" />
        )}

        <Text style={styles.changeText}>Change Avatar</Text>
      </Pressable>

      {/* INPUTS */}
      <Input
        label="First Name"
        value={form.first_name}
        onChangeText={(v: string) =>
          setForm({ ...form, first_name: v })
        }
      />

      <Input
        label="Last Name"
        value={form.last_name}
        onChangeText={(v: string) =>
          setForm({ ...form, last_name: v })
        }
      />

      <Input
        label="Email"
        value={form.email}
        onChangeText={(v: string) =>
          setForm({ ...form, email: v })
        }
      />

      <Input
        label="Phone"
        value={form.phone}
        onChangeText={(v: string) =>
          setForm({ ...form, phone: v })
        }
        keyboardType="phone-pad"
      />

      {/* SAVE */}
      <Pressable style={styles.saveBtn} onPress={handleSave}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.saveText}>Save Changes</Text>
        )}
      </Pressable>
    </View>
  );
}

/* ---------------- SMALL COMPONENT ---------------- */

function Input({ label, ...props }: any) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...props}
        placeholderTextColor="#6b7280"
        style={styles.input}
      />
    </View>
  );
}

/* ---------------- STYLES ---------------- */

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
    padding: 20,
  },
  avatarWrap: {
    alignItems: "center",
    marginBottom: 30,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: 8,
  },
  changeText: {
    color: "#6366f1",
    fontSize: 13,
  },
  label: {
    color: "#9ca3af",
    fontSize: 12,
    marginBottom: 4,
  },
  input: {
    backgroundColor: "#020617",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: "#fff",
    borderWidth: 1,
    borderColor: "#1f2933",
  },
  saveBtn: {
    marginTop: 20,
    backgroundColor: "#6366f1",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  saveText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
});
