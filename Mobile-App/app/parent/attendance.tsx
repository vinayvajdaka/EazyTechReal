import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Pressable,
} from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import moment from "moment";
import API from "../../services/API";

export default function ParentAttendance() {
  const { studentId } = useLocalSearchParams();

  const [loading, setLoading] = useState(true);
  const [children, setChildren] = useState<any[]>([]);
  const [activeChild, setActiveChild] = useState<any>(null);
  const [attendance, setAttendance] = useState<any[]>([]);
  const presentCount = attendance.filter(
  (a) => a.status === "present"
).length;

const totalCount = attendance.length;

const percentage =
  totalCount > 0
    ? Math.round((presentCount / totalCount) * 100)
    : 0;

  /* ================= LOAD CHILDREN ================= */
  useFocusEffect(
    useCallback(() => {
      loadChildren();
    }, [])
  );

  const loadChildren = async () => {
    try {
      setLoading(true);

      const parentRes = await API.get("/user/me");
      const parent = parentRes.data.user;

      const fetched: any[] = [];
      for (const childId of parent.children) {
        const res = await API.get(`/admin/users/${childId}`);
        if (res.data?.user) fetched.push(res.data.user);
      }

      setChildren(fetched);

      if (fetched.length > 0) {
        const defaultChild =
          fetched.find((c) => c._id === studentId) || fetched[0];
        switchChild(defaultChild);
      }
    } catch (err) {
      console.log("ParentAttendance load error:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= SWITCH CHILD ================= */
  const switchChild = async (child: any) => {
    try {
      setActiveChild(child);
      setAttendance([]);

      const res = await API.get(
        `/attendance/parent?child_id=${child._id}`
      );

      if (res.data?.success) {
        setAttendance(res.data.attendance);
      }
    } catch (err) {
      console.log("Attendance fetch error:", err);
    }
  };

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* ================= CHILD SWITCH ================= */}
      <View style={styles.childSwitch}>
        {children.map((child) => {
          const active = activeChild?._id === child._id;

          return (
            <Pressable
              key={child._id}
              onPress={() => switchChild(child)}
              style={[
                styles.childChip,
                active && styles.childChipActive,
              ]}
            >
              <Text
                style={[
                  styles.childText,
                  active && styles.childTextActive,
                ]}
              >
                {child.first_name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {attendance.length > 0 && (
  <View style={styles.summaryCard}>
    <View>
      <Text style={styles.summaryTitle}>Attendance</Text>
      <Text style={styles.summaryText}>
        Present: {presentCount} / {totalCount}
      </Text>
      <Text style={styles.summaryText}>
        Absent: {totalCount - presentCount}
      </Text>
    </View>

    <View
      style={[
        styles.percentCircle,
        {
          borderColor:
            percentage >= 75 ? "#22c55e" : "#ef4444",
        },
      ]}
    >
      <Text
        style={[
          styles.percentText,
          {
            color:
              percentage >= 75 ? "#22c55e" : "#ef4444",
          },
        ]}
      >
        {percentage}%
      </Text>
    </View>
  </View>
)}

      {/* ================= ATTENDANCE LIST ================= */}
      {attendance.length === 0 ? (
        <Text style={styles.emptyText}>
          No attendance records found
        </Text>
      ) : (
        attendance.map((item) => (
          <View key={item._id} style={styles.card}>
            <View>
              <Text style={styles.subject}>
                {item.subject_id?.name}
              </Text>
              <Text style={styles.date}>
                {moment(item.date).format("DD MMM YYYY")}
              </Text>
            </View>

            <View
              style={[
                styles.badge,
                item.status === "present"
                  ? styles.present
                  : styles.absent,
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  {
                    color:
                      item.status === "present"
                        ? "#22c55e"
                        : "#ef4444",
                  },
                ]}
              >
                {item.status.toUpperCase()}
              </Text>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

/* ================= STYLES ================= */
const styles = StyleSheet.create({
    summaryCard: {
  backgroundColor: "#020617",
  borderRadius: 16,
  padding: 16,
  marginBottom: 18,
  borderWidth: 1,
  borderColor: "#111",
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
},

summaryTitle: {
  color: "#fff",
  fontSize: 16,
  fontWeight: "700",
  marginBottom: 4,
},

summaryText: {
  color: "#9ca3af",
  fontSize: 13,
  marginTop: 2,
},

percentCircle: {
  width: 70,
  height: 70,
  borderRadius: 35,
  borderWidth: 4,
  justifyContent: "center",
  alignItems: "center",
},

percentText: {
  fontSize: 16,
  fontWeight: "700",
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
  },

  childSwitch: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 50,
    marginBottom: 16,
  },

  childChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#020617",
    borderWidth: 1,
    borderColor: "#1f2933",
  },

  childChipActive: {
    backgroundColor: "#312e81",
    borderColor: "#6366f1",
  },

  childText: {
    color: "#9ca3af",
    fontSize: 13,
  },

  childTextActive: {
    color: "#fff",
  },

  card: {
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#111",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  subject: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },

  date: {
    color: "#9ca3af",
    fontSize: 12,
    marginTop: 4,
  },

  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },

  present: {
    backgroundColor: "#022c22",
  },

  absent: {
    backgroundColor: "#3f1d1d",
  },

  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },

  emptyText: {
    color: "#9ca3af",
    textAlign: "center",
    marginTop: 40,
  },
});