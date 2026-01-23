import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import API from "../../services/API";

export default function MyReports() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      setLoading(true);
      const res = await API.get("/reports/my");
      if (res.data?.success) {
        setReports(res.data.reports);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* ================= HEADER ================= */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>

        <Text style={styles.headerTitle}>My Reports</Text>

        {/* spacer for symmetry */}
        <View style={{ width: 22 }} />
      </View>

      {/* ================= CONTENT ================= */}
      {reports.length === 0 ? (
        <Text style={styles.empty}>No reports submitted</Text>
      ) : (
        reports.map((r) => (
          <View key={r._id} style={styles.card}>
            <Text style={styles.reportTitle}>{r.title}</Text>

            <Text style={styles.meta}>
              {r.type.toUpperCase()} •{" "}
              <Text style={styles[r.status]}>
                {r.status.replace("_", " ").toUpperCase()}
              </Text>
            </Text>

            <Text style={styles.message}>{r.message}</Text>

            {r.admin_response ? (
              <View style={styles.responseBox}>
                <Text style={styles.responseLabel}>
                  Admin Response
                </Text>
                <Text style={styles.response}>
                  {r.admin_response}
                </Text>
              </View>
            ) : (
              <Text style={styles.waiting}>
                Waiting for admin response…
              </Text>
            )}
          </View>
        ))
      )}
    </ScrollView>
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
    padding: 16,
  },

  /* HEADER */
  header: {
    marginTop: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },

  empty: {
    color: "#6b7280",
    textAlign: "center",
    marginTop: 40,
  },

  card: {
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#1f2933",
  },

  reportTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  meta: {
    color: "#9ca3af",
    fontSize: 12,
    marginTop: 4,
  },

  message: {
    color: "#e5e7eb",
    marginTop: 8,
    fontSize: 14,
  },

  waiting: {
    marginTop: 10,
    color: "#9ca3af",
    fontSize: 12,
  },

  responseBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#020617",
    borderWidth: 1,
    borderColor: "#312e81",
  },

  responseLabel: {
    color: "#a5b4fc",
    fontSize: 12,
    marginBottom: 4,
  },

  response: {
    color: "#fff",
    fontSize: 14,
  },

  /* STATUS COLORS */
  pending: { color: "#facc15" },
  in_progress: { color: "#38bdf8" },
  resolved: { color: "#22c55e" },
});