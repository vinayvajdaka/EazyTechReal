import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  Alert,
  Image,
  ScrollView,
} from "react-native";
import { useState, useCallback } from "react";
import API from "../../../services/API";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { BACKEND_URL } from "@/app/config/env";

export default function StudentProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [standardName, setStandardName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [])
  );

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await API.get("/user/me");
      const user = res.data.user;
      setProfile(user);

      if (user.standard_id) {
        try {
          const stdRes = await API.get(
            `/standrad/${user.standard_id}`
          );
          if (stdRes.data?.success) {
            setStandardName(stdRes.data.data.name);
          }
        } catch {}
      }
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
    <ScrollView style={styles.container}>
      {/* ================= PROFILE CARD ================= */}
      <View style={styles.profileCard}>
        {profile.avatar ? (
          <Image
            source={{ uri: `${BACKEND_URL}${profile.avatar}` }}
            style={styles.avatar}
          />
        ) : (
          <Ionicons name="person-circle" size={90} color="#4b5563" />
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

      {/* ================= INFO CARD ================= */}
      <View style={styles.sectionCard}>
        <InfoRow label="Email" value={profile.email ?? "Not added"} />
        <InfoRow label="Phone" value={profile.phone ?? "Not added"} />
        <InfoRow
          label="Standard"
          value={standardName ? `🎓 ${standardName}` : "Not assigned"}
        />
        <InfoRow
          label="Points"
          value={String(profile.points ?? 0)}
        />
      </View>

      {/* ================= ACTIONS ================= */}
      <View style={styles.sectionCard}>
        <ActionBtn
          icon="alert-circle-outline"
          color="#facc15"
          text="Report an Issue"
          onPress={() => router.push("/common/report")}
        />

        <ActionBtn
          icon="chatbox-ellipses-outline"
          color="#60a5fa"
          text="My Reports"
          onPress={() => router.push("/common/MyReports")}
        />

        <ActionBtn
          icon="key-outline"
          color="#a5b4fc"
          text="Change Password"
          onPress={() =>
            router.push("/common/change-password")
          }
        />
      </View>

      {/* ================= LOGOUT ================= */}
      <Pressable style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#ef4444" />
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </ScrollView>
  );
}

/* ================= COMPONENTS ================= */

function InfoRow({ label, value }: any) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

function ActionBtn({ icon, text, color, onPress }: any) {
  return (
    <Pressable style={styles.actionBtn} onPress={onPress}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={[styles.actionText, { color }]}>
        {text}
      </Text>
    </Pressable>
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

  profileCard: {
    backgroundColor: "#020617",
    borderRadius: 18,
    padding: 20,
    alignItems: "center",
    marginTop: 50,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#111",
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: 8,
  },
  editBtn: {
    position: "absolute",
    top: 14,
    right: 14,
  },
  name: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "600",
    marginTop: 6,
  },
  username: {
    color: "#9ca3af",
    fontSize: 13,
  },

  sectionCard: {
    backgroundColor: "#020617",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#111",
  },

  infoRow: {
    marginBottom: 12,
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

  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#111",
  },
  actionText: {
    fontSize: 15,
    fontWeight: "500",
  },

  logoutBtn: {
    marginTop: 10,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#020617",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#ef4444",
  },
  logoutText: {
    color: "#ef4444",
    fontSize: 15,
    fontWeight: "600",
  },
});