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
import API from "../../../services/API";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { BACKEND_URL } from "@/app/config/env";

export default function StudentProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [standardName, setStandardName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  /* 🔄 LOAD PROFILE ON SCREEN FOCUS */
  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [])
  );

  /* ================= FETCH PROFILE + STANDARD ================= */
  const fetchProfile = async () => {
    try {
      setLoading(true);

      //  Fetch logged-in user
      const res = await API.get("/user/me");
      const user = res.data.user;
      setProfile(user);

      // Fetch standard name if exists
      if (user.standard_id) {
        try {
          const stdRes = await API.get(
            `/standrad/${user.standard_id}`
          );
          
          if (stdRes.data?.success) {
            setStandardName(stdRes.data.data.name);
          } else {
            setStandardName(null);
          }
        } catch (err) {
          console.log("Standard fetch error:", err);
          setStandardName(null);
        }
      } else {
        setStandardName(null);
      }
    } catch (err) {
      console.log("Profile error:", err);
    } finally {
      setLoading(false);
    }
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

  /* ================= UI ================= */
  return (
    <View style={styles.container}>
      {/* ================= HEADER ================= */}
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

      {/* ================= INFO ================= */}
      <InfoRow label="Email" value={profile.email ?? "Not added"} />
      <InfoRow label="Phone" value={profile.phone ?? "Not added"} />
      <InfoRow
        label="Standard"
        value={standardName ? `🎓 ${standardName}` : "Not assigned"}
      />
      <InfoRow label="Points" value={String(profile.points ?? 0)} />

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

{/* ================= CHANGE PASSWORD ================= */}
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
    </View>
  );
}

/* ================= INFO ROW ================= */
function InfoRow({ label, value }: any) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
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
