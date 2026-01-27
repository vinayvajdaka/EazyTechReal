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
import { BACKEND_URL } from "../../config/env";

export default function ParentProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [children, setChildren] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH PROFILE ================= */
  const fetchProfile = async () => {
    try {
      console.log("🟡 ParentProfile → fetching /user/me");

      const res = await API.get("/user/me");
      const parent = res.data.user;

      console.log("🧑 Parent object:", parent);
      setProfile(parent);

      if (!Array.isArray(parent.children) || parent.children.length === 0) {
        setChildren([]);
        return;
      }

      const fetchedChildren: any[] = [];

      for (let i = 0; i < parent.children.length; i++) {
        const childId = parent.children[i];

        try {
          const childRes = await API.get(`/admin/users/${childId}`);
          const child = childRes.data?.user;
          if (!child) continue;

          let standardName = "Not assigned";

          if (child.standard_id) {
            try {
              const stdRes = await API.get(`/standrad/${child.standard_id}`);
              if (stdRes.data?.data?.name) {
                standardName = stdRes.data.data.name;
              }
            } catch {}
          }

          fetchedChildren.push({
            ...child,
            standard_name: standardName,
          });
        } catch (err) {
          console.log("❌ Failed child fetch", err);
        }
      }

      setChildren(fetchedChildren);
    } catch (err) {
      console.log("❌ ParentProfile error:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= REFRESH ON FOCUS ================= */
  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchProfile();
    }, [])
  );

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

  if (loading || !profile) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 120 }} // 🔥 FIX
    >
      {/* ================= HEADER ================= */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          {profile.avatar ? (
            <Image
              source={{ uri: `${BACKEND_URL}${profile.avatar}?t=${Date.now()}` }}
              style={styles.avatar}
            />
          ) : (
            <Ionicons name="person" size={36} color="#6366f1" />
          )}
        </View>

        <Pressable
          style={styles.editBtn}
          onPress={() =>
            router.push({
              pathname: "/parent/edit-profile",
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
          <Badge text="PARENT" />
          <Badge text={profile.status} active={profile.status === "active"} />
        </View>
      </View>

      {/* ================= PARENT DETAILS ================= */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Parent Details</Text>

        <InfoRow icon="mail-outline" label="Email" value={profile.email || "Not provided"} />
        <InfoRow icon="call-outline" label="Phone" value={profile.phone || "Not provided"} />
      </View>

      {/* ================= CHILDREN ================= */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Children</Text>

        {children.length === 0 ? (
          <Text style={styles.note}>No children linked</Text>
        ) : (
          children.map((child) => (
            <View key={child._id} style={styles.childCard}>
              <Ionicons name="person-circle-outline" size={36} color="#a5b4fc" />

              <View style={{ marginLeft: 12 }}>
                <Text style={styles.childName}>
                  {child.first_name} {child.last_name}
                </Text>
                <Text style={styles.childSub}>Username: {child.username}</Text>
                <Text style={styles.childSub}>Standard: {child.standard_name}</Text>
                <Text style={styles.childSub}>Status: {child.status}</Text>
              </View>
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
      <View style={{ paddingBottom: 40 }}>
        <Pressable style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#ef4444" />
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

/* ================= SMALL COMPONENTS ================= */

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

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  changePasswordBtn: {
    marginBottom:20,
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
  marginTop: 5,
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
  marginBottom:20,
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
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: "#020617", justifyContent: "center", alignItems: "center"
  },
  editBtn: { position: "absolute", top: 10, right: 10 },
  name: { color: "#fff", fontSize: 20, fontWeight: "600" },
  username: { color: "#9ca3af", fontSize: 13 },
  badges: { flexDirection: "row", gap: 8, marginTop: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: "#111827" },
  badgeText: { fontSize: 11, color: "#6366f1" },
  section: { marginBottom: 30 },
  sectionTitle: { color: "#fff", fontSize: 16, fontWeight: "600", marginBottom: 12 },
  row: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  rowText: { marginLeft: 12 },
  label: { color: "#9ca3af", fontSize: 12 },
  value: { color: "#fff", fontSize: 14 },
  childCard: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#020617", padding: 14, borderRadius: 12,
    borderWidth: 1, borderColor: "#1f2933", marginBottom: 10,
  },
  childName: { color: "#fff", fontSize: 15, fontWeight: "500" },
  childSub: { color: "#9ca3af", fontSize: 12 },
  note: { color: "#6b7280", fontSize: 12 },
  logoutBtn: {
    flexDirection: "row", justifyContent: "center", alignItems: "center",
    gap: 8, paddingVertical: 14, borderRadius: 10,
    backgroundColor: "#020617", borderWidth: 1, borderColor: "#1f2933",
  },
  logoutText: { color: "#ef4444", fontSize: 15, fontWeight: "500" },
});