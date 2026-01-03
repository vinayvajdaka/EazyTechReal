import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  Alert,
  Image,
  BackHandler,
} from "react-native";
import { useState } from "react";
import API from "../../../services/API";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback } from "react";
import { useFocusEffect } from "expo-router";
import { BACKEND_URL } from "@/app/config/env";

export default function StudentProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
  useCallback(() => {
    fetchProfile();
  }, [])
);

  const fetchProfile = async () => {
    try {
      const res = await API.get("/user/me");
      setProfile(res.data.user);
    } catch (err) {
      console.log("Profile error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await SecureStore.deleteItemAsync("token");
          await SecureStore.deleteItemAsync("role");
          router.replace("/login");
        },
      },
    ]);
  };

  if (loading || !profile) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        {profile.avatar ? (
          <Image
            source={{ uri: `${BACKEND_URL}${profile.avatar}` }}
            style={styles.avatar}
          />
        ) : (
          <Ionicons name="person-circle" size={90} color="#374151" />
        )}

        <Pressable
          style={styles.editBtn}
          onPress={() =>
            router.push({
              pathname: "/student/edit-profile",
              params: { profile: JSON.stringify(profile) },
            })
          }
        >
          <Ionicons name="create-outline" size={18} color="#6366f1" />
        </Pressable>

        <Text style={styles.name}>
          {profile.first_name} {profile.last_name}
        </Text>
        <Text style={styles.username}>@{profile.username}</Text>
      </View>

      {/* INFO */}
      <InfoRow label="Email" value={profile.email ?? "Not added"} />
      <InfoRow label="Phone" value={profile.phone ?? "Not added"} />
      <InfoRow label="Points" value={String(profile.points ?? 0)} />

      {/* LOGOUT */}
      <Pressable style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#ef4444" />
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </View>
  );
}

function InfoRow({ label, value }: any) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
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
  header: {
    marginTop:60,
    alignItems: "center",
    marginBottom: 30,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: 8,
  },
  editBtn: {
    position: "absolute",
    right: 10,
    top: 10,
  },
  name: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "600",
  },
  username: {
    color: "#9ca3af",
    fontSize: 13,
  },
  row: {
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#111",
    paddingBottom: 6,
  },
  label: {
    color: "#9ca3af",
    fontSize: 12,
  },
  value: {
    color: "#fff",
    fontSize: 14,
  },
  logoutBtn: {
    marginTop: 40,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#020617",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  logoutText: {
    color: "#ef4444",
    fontSize: 15,
    fontWeight: "500",
  },
});
