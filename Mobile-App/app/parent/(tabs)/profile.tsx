import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  Alert,
  Image,
} from "react-native";
import { useState, useCallback } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import API from "../../../services/API";
import { BACKEND_URL } from "../../config/env";

export default function TeacherProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  /* ---------------- FETCH PROFILE ---------------- */
  const fetchProfile = async () => {
    try {
      const res = await API.get("/user/me");
      setProfile(res.data.user);
    } catch (err) {
      console.log("Teacher profile error:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- REFRESH ON FOCUS ---------------- */
  useFocusEffect(
    useCallback(() => {
      setLoading(true); // 🔥 IMPORTANT
      fetchProfile();
    }, [])
  );

  /* ---------------- LOGOUT ---------------- */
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

  /* ---------------- LOADING ---------------- */
  if (loading || !profile) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  /* ---------------- UI ---------------- */
  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          {profile.avatar ? (
            <Image
              source={{
                uri: `${BACKEND_URL}${profile.avatar}?t=${Date.now()}`,
              }}
              style={styles.avatar}
            />
          ) : (
            <Ionicons name="person" size={36} color="#6366f1" />
          )}
        </View>

        {/* EDIT PROFILE */}
        <Pressable
          style={styles.editBtn}
          onPress={() =>
            router.push({
              pathname: "/teacher/edit-profile",
              params: { profile: JSON.stringify(profile) },
            })
          }
        >
          <Ionicons name="create-outline" size={20} color="#6366f1" />
        </Pressable>

        <Text style={styles.name}>
          {profile.first_name} {profile.last_name}
        </Text>
        <Text style={styles.username}>@{profile.username}</Text>

        <View style={styles.badges}>
          <Badge text="TEACHER" />
          <Badge text={profile.status} active={profile.status === "active"} />
        </View>
      </View>

      {/* TEACHING INFO */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Teaching Information</Text>

        <InfoRow
          icon="school-outline"
          label="Assigned Standards"
          value={String(profile.assigned_standards?.length ?? 0)}
        />

        <InfoRow
          icon="book-outline"
          label="Assigned Subjects"
          value={String(profile.assigned_subjects?.length ?? 0)}
        />
      </View>

      {/* LOGOUT */}
      <Pressable style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#ef4444" />
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </View>
  );
}

/* ---------------- SMALL COMPONENTS ---------------- */

function InfoRow({ icon, label, value }: any) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={18} color="#9ca3af" />
      <View style={styles.rowText}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
    </View>
  );
}

function Badge({ text, active }: any) {
  return (
    <View style={[styles.badge, active && { backgroundColor: "#022c22" }]}>
      <Text style={[styles.badgeText, active && { color: "#22c55e" }]}>
        {text}
      </Text>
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
  header: {
    marginTop: 60,
    alignItems: "center",
    marginBottom: 30,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#020617",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  editBtn: {
    position: "absolute",
    top: 10,
    right: 10,
  },
  name: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "600",
  },
  username: {
    color: "#9ca3af",
    fontSize: 13,
    marginTop: 2,
  },
  badges: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "#111827",
  },
  badgeText: {
    fontSize: 11,
    color: "#6366f1",
    fontWeight: "500",
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#111",
    paddingBottom: 8,
  },
  rowText: {
    marginLeft: 12,
  },
  label: {
    color: "#9ca3af",
    fontSize: 12,
  },
  value: {
    color: "#fff",
    fontSize: 14,
    marginTop: 2,
  },
  logoutBtn: {
    marginTop: 30,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: "#020617",
    borderWidth: 1,
    borderColor: "#1f2933",
  },
  logoutText: {
    color: "#ef4444",
    fontSize: 15,
    fontWeight: "500",
  },
});
