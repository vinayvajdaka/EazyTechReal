import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Image,
  Alert,
} from "react-native";
import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import API from "../../services/API";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

const BACKEND_URL = "http://10.165.107.239:2000"; // 

export default function EditProfile() {
  const params = useLocalSearchParams();

  if (!params.profile) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#fff" }}>Invalid profile data</Text>
      </View>
    );
  }

  const data = JSON.parse(params.profile as string);

  const [form, setForm] = useState({
    first_name: data.first_name ?? "",
    last_name: data.last_name ?? "",
    email: data.email ?? "",
    phone: data.phone ?? "",
  });

  const [avatar, setAvatar] = useState<any>(null);

  const pickAvatar = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 0.7,
  });

  if (!result.canceled) {
    setAvatar(result.assets[0]);
  }
};


  const saveProfile = async () => {
    const formData = new FormData();

    Object.entries(form).forEach(([k, v]) =>
      formData.append(k, v as string)
    );

    if (avatar) {
      formData.append("avatar", {
        uri: avatar.uri,
        name: "avatar.jpg",
        type: "image/jpeg",
      } as any);
    }

    try {
    const res=  await API.put("/user/me", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
console.log(res.data)
      Alert.alert("Success", "Profile updated");
      router.back();
    } catch (err) {
      
      Alert.alert("Error", "Update failed");
    }
  };

  return (
    <View style={styles.container}>
      <Pressable onPress={pickAvatar} style={{ alignItems: "center" }}>
        {avatar ? (
          <Image source={{ uri: avatar.uri }} style={styles.avatar} />
        ) : data.avatar ? (
          <Image
            source={{ uri: `${BACKEND_URL}${data.avatar}` }}
            style={styles.avatar}
          />
        ) : (
          <Ionicons name="person-circle" size={100} color="#374151" />
        )}
        <Text style={styles.change}>Change Avatar</Text>
      </Pressable>

      <Input
        label="First Name"
        value={form.first_name}
        onChange={(v) => setForm({ ...form, first_name: v })}
      />
      <Input
        label="Last Name"
        value={form.last_name}
        onChange={(v) => setForm({ ...form, last_name: v })}
      />
      <Input
        label="Email"
        value={form.email}
        onChange={(v) => setForm({ ...form, email: v })}
      />
      <Input
        label="Phone"
        value={form.phone}
        onChange={(v) => setForm({ ...form, phone: v })}
      />

      <Pressable style={styles.save} onPress={saveProfile}>
        <Text style={styles.saveText}>Save Changes</Text>
      </Pressable>
    </View>
  );
}

function Input({ label, value, onChange }: any) {
  return (
    <View style={styles.inputBox}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        style={styles.input}
        placeholderTextColor="#6b7280"
      />
    </View>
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
    padding: 20,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  change: {
    color: "#6366f1",
    marginVertical: 10,
  },
  inputBox: {
    marginBottom: 14,
  },
  label: {
    color: "#9ca3af",
    fontSize: 12,
  },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: "#111",
    color: "#fff",
    paddingVertical: 6,
  },
  save: {
    marginTop: 30,
    backgroundColor: "#6366f1",
    padding: 14,
    borderRadius: 10,
  },
  saveText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "600",
  },
});
