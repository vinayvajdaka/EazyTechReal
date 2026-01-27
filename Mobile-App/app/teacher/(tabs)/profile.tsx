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

      /* 1️⃣ PROFILE */
      const res = await API.get("/user/me");
      const user = res.data.user;
      setProfile(user);

      /* 2️⃣ FETCH TEACHER SUBJECTS (🔥 CORRECT API) */
      const subRes = await API.get(`/teacher/${user._id}/subjects`);

      if (!subRes.data?.success) {
        setAllSubjects([]);
        return;
      }

      const subjects = subRes.data.subjects;
      setAllSubjects(subjects);

      /* 3️⃣ EXTRACT STANDARDS FROM SUBJECTS */
      const stdMap = new Map();
      subjects.forEach((s: any) => {
        if (s.standard_id?._id) {
          stdMap.set(s.standard_id._id, s.standard_id);
        }
      });

      const stdList = Array.from(stdMap.values());
      setStandards(stdList);

      /* 4️⃣ SET DEFAULT STANDARD */
      const defaultStdId =
        ACTIVE_STANDARD_ID ?? stdList[0]?._id ?? null;

      ACTIVE_STANDARD_ID = defaultStdId;
      setActiveStandardId(defaultStdId);

      /* 5️⃣ FILTER SUBJECTS */
      filterSubjects(defaultStdId, subjects);

    } catch (err) {
      console.log("Teacher profile error:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= FILTER SUBJECTS ================= */
  const filterSubjects = (standardId: string | null, list = allSubjects) => {
    if (!standardId) {
      setVisibleSubjects([]);
      return;
    }

    const filtered = list.filter(
      (s: any) => s.standard_id?._id === standardId
    );

    setVisibleSubjects(filtered);
  };

  /* ================= SWITCH STANDARD ================= */
  const selectStandard = (stdId: string) => {
    ACTIVE_STANDARD_ID = stdId;
    setActiveStandardId(stdId);
    filterSubjects(stdId);
  };

  /* ================= LOGOUT ================= */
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

  /* ================= LOADING ================= */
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
      {/* ================= HEADER ================= */}
      <View style={styles.header}>
        <Image
          source={{ uri: `${BACKEND_URL}${profile.avatar}` }}
          style={styles.avatar}
        />

        <Text style={styles.name}>
          {profile.first_name} {profile.last_name}
        </Text>
        <Text style={styles.username}>@{profile.username}</Text>

        <View style={styles.badges}>
          <Badge text="TEACHER" />
          <Badge text={profile.status} active={profile.status === "active"} />
        </View>
      </View>

      {/* ================= STANDARD SWITCH ================= */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Switch Standard</Text>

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
      <View style={styles.section}>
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

<Pressable
  style={styles.reportBtn}
  onPress={() => router.push("/common/report")}
>
  <Ionicons name="alert-circle-outline" size={20} color="#facc15" />
  <Text style={styles.reportText}>Report an Issue</Text>
</Pressable>
<Pressable
  style={styles.myReportsBtn}
  onPress={() => router.push("/common/MyReports")}
>
  <Ionicons name="chatbox-ellipses-outline" size={20} color="#60a5fa" />
  <Text style={styles.myReportsText}>My Reports</Text>



</Pressable>
<Pressable
  style={styles.changePasswordBtn}
  onPress={() => router.push("/common/change-password")}
>
  <Ionicons name="key-outline" size={20} color="#a5b4fc" />
  <Text style={styles.changePasswordText}>
    Change Password
  </Text>
</Pressable>
      {/* ================= LOGOUT ================= */}
      <Pressable style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#ef4444" />
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </ScrollView>
  );
}

/* ================= SMALL ================= */

function Badge({ text, active }: any) {
  return (
    <View style={[styles.badge, active && { backgroundColor: "#022c22" }]}>
      <Text style={[styles.badgeText, active && { color: "#22c55e" }]}>
        {text}
      </Text>
    </View>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  changePasswordBtn: {
  marginTop: 16,
  padding: 14,
  borderRadius: 10,
  backgroundColor: "#020617",
  flexDirection: "row",
  justifyContent: "center",
  gap: 8,
  borderWidth: 1,
  borderColor: "#6366f1",
},
changePasswordText: {
  color: "#a5b4fc",
  fontSize: 15,
  fontWeight: "500",
},
  myReportsBtn: {
  marginTop: 12,
  padding: 14,
  borderRadius: 10,
  backgroundColor: "#020617",
  flexDirection: "row",
  justifyContent: "center",
  gap: 8,
  borderWidth: 1,
  borderColor: "#1f2933",
},
myReportsText: {
  color: "#60a5fa",
  fontSize: 15,
  fontWeight: "500",
},
  reportBtn: {
  marginTop: 20,
  padding: 14,
  borderRadius: 10,
  backgroundColor: "#020617",
  flexDirection: "row",
  justifyContent: "center",
  gap: 8,
  borderWidth: 1,
  borderColor: "#facc15",
},
reportText: {
  color: "#facc15",
  fontSize: 15,
  fontWeight: "500",
},
  center: { flex: 1, backgroundColor: "#000", justifyContent: "center", alignItems: "center" },
  container: { flex: 1, backgroundColor: "#000", padding: 20 },

  header: { marginTop: 60, alignItems: "center", marginBottom: 30 },
  avatar: { width: 80, height: 80, borderRadius: 40, marginBottom: 10 },
  name: { color: "#fff", fontSize: 20, fontWeight: "600" },
  username: { color: "#9ca3af", fontSize: 13 },

  badges: { flexDirection: "row", gap: 8, marginTop: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: "#111827" },
  badgeText: { fontSize: 11, color: "#6366f1", fontWeight: "500" },

  section: { marginBottom: 30 },
  sectionTitle: { color: "#fff", fontSize: 16, fontWeight: "600", marginBottom: 12 },

  stdList: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  stdChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: "#1f2933", backgroundColor: "#020617" },
  stdChipActive: { backgroundColor: "#312e81", borderColor: "#6366f1" },
  stdText: { color: "#9ca3af", fontSize: 13 },
  stdTextActive: { color: "#fff" },

  muted: { color: "#6b7280", fontSize: 13 },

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
  subjectText: { color: "#fff", fontSize: 14, fontWeight: "500" },

  logoutBtn: {
    marginTop: 30,
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: "#020617",
    borderWidth: 1,
    borderColor: "#1f2933",
  },
  logoutText: { color: "#ef4444", fontSize: 15, fontWeight: "500" },
});
