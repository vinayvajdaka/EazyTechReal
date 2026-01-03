import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useEffect, useState } from "react";
import API from "../../services/API";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Alert } from "react-native";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";


export default function StudentProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await API.get("/user/me");
      setProfile(res.data.user);
    } catch (error) {
      console.log("Profile fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !profile) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#6366f1" />
    </View>
  );
}

const handleLogout = async () => {
  Alert.alert(
    "Logout",
    "Are you sure you want to logout?",
    [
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
    ]
  );
};


  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={36} color="#6366f1" />
        </View>

        <Text style={styles.name}>
          {profile.first_name} {profile.last_name}
        </Text>
        <Text style={styles.username}>@{profile.username}</Text>

        <View style={styles.badges}>
          <Badge text={profile.role.toUpperCase()} />
          <Badge
            text={profile.status}
            active={profile.status === "active"}
          />
        </View>
      </View>

      {/* INFO SECTION */}
      <View style={styles.section}>
        <SectionTitle title="Personal Information" />

        <InfoRow
          icon="mail-outline"
          label="Email"
          value={profile.email ?? "Not added"}
        />
        <InfoRow
          icon="call-outline"
          label="Phone"
          value={profile.phone ?? "Not added"}
        />
        <InfoRow
          icon="calendar-outline"
          label="Date of Birth"
          value={profile.dob ? profile.dob : "Not added"}
        />
      </View>

      {/* ACADEMIC SECTION */}
      <View style={styles.section}>
        <SectionTitle title="Academic Information" />

        <InfoRow
          icon="school-outline"
          label="Standard ID"
          value={profile.standard_id ?? "-"}
        />
        <InfoRow
          icon="star-outline"
          label="Points"
          value={String(profile.points ?? 0)}
        />

{/* LOGOUT */}
<Pressable style={styles.logoutBtn} onPress={handleLogout}>
  <Ionicons name="log-out-outline" size={20} color="#ef4444" />
  <Text style={styles.logoutText}>Logout</Text>
</Pressable>


      </View>
    </View>
  );
}

/* ---------- SMALL COMPONENTS ---------- */

function SectionTitle({ title }: { title: string }) {
  return <Text style={styles.sectionTitle}>{title}</Text>;
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: any;
  label: string;
  value: string;
}) {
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

function Badge({
  text,
  active,
}: {
  text: string;
  active?: boolean;
}) {
  return (
    <View
      style={[
        styles.badge,
        active && { backgroundColor: "#022c22" },
      ]}
    >
      <Text
        style={[
          styles.badgeText,
          active && { color: "#22c55e" },
        ]}
      >
        {text}
      </Text>
    </View>
  );
}

/* ---------- STYLES ---------- */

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
    alignItems: "center",
    marginBottom: 30,
  },
  avatar: {
    margin:60,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#020617",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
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
    marginBottom: 24,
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
  alignItems: "center",
  justifyContent: "center",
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
