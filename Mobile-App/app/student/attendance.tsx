// app/student/attendance.tsx

import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  Pressable

} from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect,router } from "expo-router";
import moment from "moment";
import API from "../../services/API";

type AttendanceItem = {
  date: string;
  status: "present" | "absent";
};

export default function StudentAttendance() {
  const [loading, setLoading] = useState(true);
  const [attendance, setAttendance] = useState<AttendanceItem[]>([]);
  const [summary, setSummary] = useState<any>(null);

  useFocusEffect(
    useCallback(() => {
      loadAttendance();
    }, [])
  );

  const loadAttendance = async () => {
    try {
      setLoading(true);

      const [listRes, summaryRes] = await Promise.all([
        API.get("/attendance/student"),
        API.get("/attendance/summary"),
      ]);

      setAttendance(listRes.data.attendance ?? []);
      setSummary(summaryRes.data);
    } catch (e) {
      console.log("Attendance error:", e);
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
    <View style={styles.container}>
      {/* TITLE */}
      <View style={styles.header}>
  <Pressable onPress={() => router.push("/student/academics")}>
    <Text style={styles.back}>← Back</Text>
  </Pressable>
</View>
      <Text style={styles.title}>My Attendance</Text>

      {/* SUMMARY */}
      <View style={styles.summaryCard}>
        <Text style={styles.percent}>
          {summary?.percentage ?? 0}%
        </Text>
        <Text style={styles.sub}>
          Present {summary?.present ?? 0} /{" "}
          {summary?.total ?? 0}
        </Text>
      </View>

      {/* LIST */}
      <FlatList
        data={attendance}
        keyExtractor={(item) => item.date}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.date}>
              {moment(item.date).format("DD MMM YYYY")}
            </Text>

            <View
              style={[
                styles.badge,
                item.status === "present"
                  ? styles.present
                  : styles.absent,
              ]}
            >
              <Text style={styles.badgeText}>
                {item.status.toUpperCase()}
              </Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  header: {
  marginBottom: 12,
},
back: {
  color: "white",
  fontSize: 16,
  fontWeight: "600",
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
    padding: 16,
    paddingTop: 50,
  },
  title: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 16,
  },
  summaryCard: {
    backgroundColor: "#020617",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#111",
    alignItems: "center",
  },
  percent: {
    fontSize: 36,
    fontWeight: "800",
    color: "#22c55e",
  },
  sub: {
    marginTop: 6,
    color: "#9ca3af",
    fontSize: 13,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#020617",
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#111",
  },
  date: {
    color: "#e5e7eb",
    fontSize: 14,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  present: {
    backgroundColor: "#14532d",
  },
  absent: {
    backgroundColor: "#7f1d1d",
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
});