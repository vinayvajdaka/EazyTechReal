import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Pressable,
} from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../../services/API";

/* ================= DAY LABELS ================= */
const dayLabels: any = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
};

export default function ParentAcademics() {
  const [loading, setLoading] = useState(true);
  const [children, setChildren] = useState<any[]>([]);
  const [activeChild, setActiveChild] = useState<any>(null);

  const [batch, setBatch] = useState<any>(null);
  const [timetable, setTimetable] = useState<any>(null);
  const [standardName, setStandardName] = useState<string | null>(null);
  const [showTimetable, setShowTimetable] = useState(false);

  /* ================= LOAD DATA ================= */
  useFocusEffect(
    useCallback(() => {
      loadParentAcademics();
    }, [])
  );

  const loadParentAcademics = async () => {
    try {
      setLoading(true);

      /* ---------- PARENT ---------- */
      const parentRes = await API.get("/user/me");
      const parent = parentRes.data.user;

      if (!parent.children || parent.children.length === 0) {
        setChildren([]);
        return;
      }

      /* ---------- FETCH CHILDREN ---------- */
      const fetchedChildren: any[] = [];

      for (const childId of parent.children) {
        const res = await API.get(`/admin/users/${childId}`);
        if (res.data?.user) fetchedChildren.push(res.data.user);
      }

      setChildren(fetchedChildren);

      /* default child */
      if (fetchedChildren.length > 0) {
        switchChild(fetchedChildren[0]);
      }
    } catch (err) {
      console.log("ParentAcademics error:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= SWITCH CHILD ================= */
  const switchChild = async (child: any) => {
    try {
      setActiveChild(child);
      setShowTimetable(false);
      setBatch(null);
      setTimetable(null);
      setStandardName(null);

      /* ---------- STANDARD ---------- */
      if (child.standard_id) {
        const stdRes = await API.get(`/standrad/${child.standard_id}`);
        if (stdRes.data?.success) {
          setStandardName(stdRes.data.data.name);
        }
      }

      /* ---------- BATCH + TIMETABLE ---------- */
      if (child.batch_id) {
        const batchRes = await API.get(`/batch/${child.batch_id}`);
        if (batchRes.data?.success) {
          setBatch(batchRes.data.batch);

          const ttRes = await API.get(
            `/timetables/batch/${child.batch_id}`
          );

          if (ttRes.data?.success) {
            setTimetable(ttRes.data.timetable);
          }
        }
      }
    } catch (err) {
      console.log("Switch child error:", err);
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

      {/* ================= HEADER ================= */}
      {activeChild && (
        <View style={styles.headerCard}>
          <Text style={styles.batchName}>
            {batch?.name ?? "No Batch Assigned"}
          </Text>

          <Text style={styles.subText}>
            Standard: {standardName ?? "N/A"}
          </Text>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: batch?.is_active ? "#022c22" : "#3f1d1d" },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: batch?.is_active ? "#22c55e" : "#ef4444" },
              ]}
            >
              {batch?.is_active ? "Active Batch" : "Inactive Batch"}
            </Text>
          </View>
        </View>
      )}

      {/* ================= ACADEMIC CARDS ================= */}
      <View style={styles.grid}>
        <AcademicCard
          icon="calendar-outline"
          label="Timetable"
          onPress={() => setShowTimetable((p) => !p)}
        />
        <AcademicCard icon="book-outline" label="Notes" disabled />
        <AcademicCard icon="clipboard-outline" label="Assignments" disabled />
        <AcademicCard icon="bar-chart-outline" label="Exams" disabled />
      </View>

      {/* ================= TIMETABLE ================= */}
      {showTimetable && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Class Timetable</Text>

          {!timetable?.days?.length ? (
            <Text style={styles.muted}>No timetable available</Text>
          ) : (
            timetable.days.map((day: any, i: number) => (
              <View key={i} style={styles.dayBlock}>
                <View style={styles.dayHeader}>
                  <Text style={styles.ttDay}>
                    {dayLabels[day.day]}
                  </Text>

                  <Text style={styles.count}>
                    {day.lectures?.length
                      ? `${day.lectures.length} lecture(s)`
                      : "No lectures"}
                  </Text>
                </View>

                {day.lectures?.length ? (
                  day.lectures.map((lec: any, idx: number) => {
                    const subjectName =
                      typeof lec.subject_id === "object"
                        ? lec.subject_id.name
                        : "—";

                    let teacherName = "Not assigned";

                    if (lec.teacher_id) {
                      if (typeof lec.teacher_id === "object") {
                        teacherName = `${lec.teacher_id.first_name} ${lec.teacher_id.last_name}`;
                      }
                    }

                    return (
                      <View key={idx} style={styles.lectureRow}>
                        <Text style={styles.time}>
                          {lec.start_time} → {lec.end_time}
                        </Text>

                        <Text style={styles.subject}>
                          {subjectName}
                        </Text>

                        <Text
                          style={[
                            styles.teacher,
                            teacherName === "Not assigned" &&
                              styles.warning,
                          ]}
                        >
                          {teacherName}
                        </Text>
                      </View>
                    );
                  })
                ) : (
                  <Text style={styles.muted}>No classes</Text>
                )}
              </View>
            ))
          )}
        </View>
      )}
    </ScrollView>
  );
}

/* ================= CARD ================= */
const AcademicCard = ({ icon, label, onPress, disabled }: any) => (
  <Pressable
    onPress={disabled ? undefined : onPress}
    style={[styles.academicCard, disabled && { opacity: 0.4 }]}
  >
    <Ionicons name={icon} size={26} color="#a5b4fc" />
    <Text style={styles.cardLabel}>{label}</Text>
  </Pressable>
);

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

  /* child switch */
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

  headerCard: {
    padding: 18,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#111",
    backgroundColor: "#020617",
  },

  batchName: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },

  subText: {
    color: "#9ca3af",
    fontSize: 13,
    marginTop: 4,
  },

  statusBadge: {
    marginTop: 10,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },

  statusText: {
    fontSize: 12,
    fontWeight: "500",
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },

  academicCard: {
    width: "48%",
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#111",
  },

  cardLabel: {
    color: "#fff",
    marginTop: 8,
    fontSize: 14,
    fontWeight: "500",
  },

  card: {
    backgroundColor: "#020617",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#111",
  },

  cardTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },

  muted: {
    color: "#6b7280",
    fontSize: 13,
  },

  dayBlock: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#111",
  },

  dayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  ttDay: {
    color: "#a5b4fc",
    fontSize: 14,
    fontWeight: "600",
  },

  count: {
    color: "#9ca3af",
    fontSize: 12,
  },

  lectureRow: {
    paddingVertical: 8,
  },

  time: {
    color: "#9ca3af",
    fontSize: 12,
  },

  subject: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
  },

  teacher: {
    color: "#c7d2fe",
    fontSize: 12,
  },

  warning: {
    color: "#facc15",
  },
});