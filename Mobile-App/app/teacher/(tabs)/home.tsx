import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import API from "../../../services/API";
import { router } from "expo-router";

export default function TeacherHome() {
  const [name, setName] = useState("Teacher");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await API.get("/users/me");
      const user = res.data.user;
      setName(user.first_name ?? "Teacher");
    } catch (err) {
      console.log("Home profile error", err);
    }
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <Text style={styles.greeting}>Hello, {name} 👋</Text>
      <Text style={styles.sub}>Welcome back to EazyTech</Text>

      {/* STATS */}
      <View style={styles.statsRow}>
        <StatCard title="Classes" value="—" icon="school-outline" />
        <StatCard title="Students" value="—" icon="people-outline" />
      </View>

      {/* QUICK ACTIONS */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>

      <ActionCard
        title="Take Attendance"
        icon="checkbox-outline"
        onPress={() => router.push("/teacher/attendance")}
      />
      <ActionCard
        title="Assignments"
        icon="document-text-outline"
        onPress={() => router.push("/teacher/academics")}
      />
      <ActionCard
        title="Quizzes"
        icon="help-circle-outline"
        onPress={() => router.push("/teacher/academics")}
      />
    </View>
  );
}

/* ---------- COMPONENTS ---------- */

function StatCard({ title, value, icon }: any) {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={22} color="#6366f1" />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );
}

function ActionCard({ title, icon, onPress }: any) {
  return (
    <Pressable style={styles.actionCard} onPress={onPress}>
      <Ionicons name={icon} size={22} color="#6366f1" />
      <Text style={styles.actionText}>{title}</Text>
    </Pressable>
  );
}

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    padding: 20,
  },
  greeting: {
    marginTop:60,
    color: "#fff",
    fontSize: 22,
    fontWeight: "600",
  },
  sub: {
    color: "#9ca3af",
    fontSize: 13,
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  statCard: {
    width: "48%",
    backgroundColor: "#020617",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#111",
  },
  statValue: {
    color: "#fff",
    fontSize: 20,
    marginTop: 8,
  },
  statTitle: {
    color: "#9ca3af",
    fontSize: 12,
    marginTop: 4,
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  actionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#020617",
    padding: 16,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#111",
  },
  actionText: {
    color: "#fff",
    fontSize: 15,
    marginLeft: 14,
  },
});
