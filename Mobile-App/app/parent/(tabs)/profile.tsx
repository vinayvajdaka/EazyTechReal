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
      const res = await API.get("/user/me");
      const parent = res.data.user;
      setProfile(parent);

      if (!Array.isArray(parent.children) || parent.children.length === 0) {
        setChildren([]);
        return;
      }

      const fetchedChildren: any[] = [];

      for (const childId of parent.children) {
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
        } catch {}
      }

      setChildren(fetchedChildren);
    } finally {
      setLoading(false);
    }
  };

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
    <ScrollView style={styles.container}>
      {/* ================= PROFILE CARD ================= */}
      <View style={styles.profileCard}>
        {profile.avatar ? (
          <Image
            source={{ uri: `${BACKEND_URL}${profile.avatar}?t=${Date.now()}` }}
            style={styles.avatar}
          />
        ) : (
          <Ionicons name="person-circle" size={90} color="#4b5563" />
        )}

        <Pressable
          style={styles.editBtn}
          onPress={() =>
            router.push({
              pathname: "/parent/edit-profile",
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

        <View style={styles.badges}>
          <Badge text="PARENT" />
          <Badge
            text={profile.status}
            active={profile.status === "active"}
          />
        </View>
      </View>

      {/* ================= INFO CARD ================= */}
      <View style={styles.sectionCard}>
        <InfoRow label="Email" value={profile.email || "Not provided"} />
        <InfoRow label="Phone" value={profile.phone || "Not provided"} />
      </View>

      {/* ================= CHILDREN ================= */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Childrens</Text>

        {children.length === 0 ? (
          <Text style={styles.muted}>No children linked</Text>
        ) : (
          children.map((child) => (
            <View key={child._id} style={styles.childCard}>
              <Ionicons
                name="person-circle-outline"
                size={36}
                color="#a5b4fc"
              />

              <View style={{ marginLeft: 12 }}>
                <Text style={styles.childName}>
                  {child.first_name} {child.last_name}
                </Text>
                <Text style={styles.childSub}>
                  Username: {child.username}
                </Text>
                <Text style={styles.childSub}>
                  Standard: {child.standard_name}
                </Text>
                <Text style={styles.childSub}>
                  Status: {child.status}
                </Text>
              </View>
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

function Badge({ text, active }: any) {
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
    backgroundColor: "#000",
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

  sectionCard: {
    backgroundColor: "#000",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },

  sectionTitle: {
    color: "#fff",
    fontSize: 16,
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

  muted: {
    color: "#6b7280",
    fontSize: 13,
  },

  childCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#020617",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1f2933",
    marginBottom: 10,
  },
  childName: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "500",
  },
  childSub: {
    color: "#9ca3af",
    fontSize: 12,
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
    marginBottom:70,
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