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
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import API from "../../../services/API";
import { BACKEND_URL } from "@/app/config/env";

/* 🔥 TEMP (later move to context) */
let ACTIVE_STANDARD_ID: string | null = null;

export default function TeacherProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [standards, setStandards] = useState<any[]>([]);
  const [activeStandardId, setActiveStandardId] = useState<string | null>(null);

  const [allSubjects, setAllSubjects] = useState<any[]>([]);
  const [visibleSubjects, setVisibleSubjects] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  /* ================= LOAD PROFILE ================= */
  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  const loadProfile = async () => {
    try {
      setLoading(true);

      const res = await API.get("/user/me");
      const user = res.data.user;
      setProfile(user);

      const subRes = await API.get(`/teacher/${user._id}/subjects`);
      if (!subRes.data?.success) {
        setAllSubjects([]);
        return;
      }

      const subjects = subRes.data.subjects;
      setAllSubjects(subjects);

      const stdMap = new Map();
      subjects.forEach((s: any) => {
        if (s.standard_id?._id) {
          stdMap.set(s.standard_id._id, s.standard_id);
        }
      });

      const stdList = Array.from(stdMap.values());
      setStandards(stdList);

      const defaultStdId =
        ACTIVE_STANDARD_ID ?? stdList[0]?._id ?? null;

      ACTIVE_STANDARD_ID = defaultStdId;
      setActiveStandardId(defaultStdId);

      filterSubjects(defaultStdId, subjects);
    } catch (err) {
      console.log("Teacher profile error:", err);
    } finally {
      setLoading(false);
    }
  };

  const filterSubjects = (standardId: string | null, list = allSubjects) => {
    if (!standardId) {
      setVisibleSubjects([]);
      return;
    }

    setVisibleSubjects(
      list.filter((s: any) => s.standard_id?._id === standardId)
    );
  };

  const selectStandard = (stdId: string) => {
    ACTIVE_STANDARD_ID = stdId;
    setActiveStandardId(stdId);
    filterSubjects(stdId);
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

  const activeStandard = standards.find(
    (s) => s._id === activeStandardId
  );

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

        {/* ✏️ EDIT PROFILE */}
        <Pressable
          style={styles.editBtn}
          onPress={() =>
            router.push({
              pathname: "/teacher/edit-profile",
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
        <InfoRow label="Role" value="Teacher" />
        <InfoRow label="Status" value={profile.status} />
      </View>

      {/* ================= STANDARDS ================= */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Standards</Text>

        <View style={styles.stdList}>
          {standards.map((std) => {
            const isActive = std._id === activeStandardId;
            return (
              <Pressable
                key={std._id}
                onPress={() => selectStandard(std._id)}
                style={[
                  styles.stdChip,
                  isActive && styles.stdChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.stdText,
                    isActive && styles.stdTextActive,
                  ]}
                >
                  {std.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* ================= SUBJECTS ================= */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>
          Subjects • {activeStandard?.name}
        </Text>

        {visibleSubjects.length === 0 ? (
          <Text style={styles.muted}>No subjects assigned</Text>
        ) : (
          visibleSubjects.map((sub) => (
            <View key={sub._id} style={styles.subjectChip}>
              <Ionicons name="book-outline" size={14} color="#a5b4fc" />
              <Text style={styles.subjectText}>{sub.name}</Text>
            </View>
          ))
        )}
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
          onPress={() => router.push("/common/change-password")}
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

/* ================= SMALL COMPONENTS ================= */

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
      <Text style={[styles.actionText, { color }]}>{text}</Text>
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
    backgroundColor: "black",
    borderRadius: 18,
    padding: 20,
    alignItems: "center",
    marginTop: 50,
    marginBottom: 20,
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
  },
  username: {
    color: "#9ca3af",
    fontSize: 13,
  },

  sectionCard: {
    backgroundColor: "black",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },

  sectionTitle: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 12,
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

  stdList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  stdChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#1f2933",
    backgroundColor: "#020617",
  },
  stdChipActive: {
    backgroundColor: "#312e81",
    borderColor: "#6366f1",
  },
  stdText: {
    color: "#9ca3af",
    fontSize: 13,
  },
  stdTextActive: {
    color: "#fff",
  },

  subjectChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: "#020617",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2933",
    marginBottom: 8,
  },
  subjectText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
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

  muted: {
    color: "#6b7280",
    fontSize: 13,
  },

  logoutBtn: {
    marginTop: 10,
    marginBottom:70,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "black",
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