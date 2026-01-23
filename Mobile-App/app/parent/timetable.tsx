import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Pressable,
} from "react-native";
import { useState, useCallback } from "react";
import { router, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../services/API";

/* ================= DAY LABELS ================= */
const dayLabels: any = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
};

export default function ParentTimetable() {
  const [loading, setLoading] = useState(true);
  const [children, setChildren] = useState<any[]>([]);
  const [activeChild, setActiveChild] = useState<any>(null);
  const [timetable, setTimetable] = useState<any>(null);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      setLoading(true);

      const parentRes = await API.get("/user/me");
      const parent = parentRes.data.user;

      const list: any[] = [];
      for (const id of parent.children || []) {
        const res = await API.get(`/admin/users/${id}`);
        if (res.data?.user) list.push(res.data.user);
      }

      setChildren(list);
      if (list.length) switchChild(list[0]);
    } finally {
      setLoading(false);
    }
  };

  const switchChild = async (child: any) => {
    setActiveChild(child);
    setTimetable(null);

    if (!child.batch_id) return;

    const ttRes = await API.get(`/timetables/batch/${child.batch_id}`);
    if (ttRes.data?.success) {
      setTimetable(ttRes.data.timetable);
    }
  };

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#6366f1" />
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

        <Text style={styles.headerTitle}>Timetable</Text>
      </View>

      {/* ================= CHILD SWITCH ================= */}
      <View style={styles.childSwitch}>
        {children.map((c) => {
          const active = activeChild?._id === c._id;

          return (
            <Pressable
              key={c._id}
              onPress={() => switchChild(c)}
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
                {c.first_name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* ================= TIMETABLE ================= */}
      {!timetable?.days?.length ? (
        <Text style={styles.muted}>No timetable available</Text>
      ) : (
        timetable.days.map((day: any, i: number) => (
          <View key={i} style={styles.dayCard}>
            <View style={styles.dayHeader}>
              <Text style={styles.ttDay}>
                {dayLabels[day.day]}
              </Text>

              <Text style={styles.count}>
                {day.lectures?.length
                  ? `${day.lectures.length} lecture${
                      day.lectures.length > 1 ? "s" : ""
                    }`
                  : "No lectures"}
              </Text>
            </View>

            {day.lectures?.length ? (
              day.lectures.map((lec: any, idx: number) => (
                <View key={idx} style={styles.lectureRow}>
                  <Text style={styles.time}>
                    {lec.start_time} → {lec.end_time}
                  </Text>
                  <Text style={styles.subject}>
                    {lec.subject_id?.name ?? "—"}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.noLecture}>
                No lectures scheduled
              </Text>
            )}
          </View>
        ))
      )}
    </ScrollView>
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

  /* header */
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 50,
    marginBottom: 16,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },

  muted: {
    color: "#6b7280",
    fontSize: 13,
    marginTop: 20,
    textAlign: "center",
  },

  /* child switch */
  childSwitch: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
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

  /* day card */
  dayCard: {
    backgroundColor: "#020617",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#111",
    marginBottom:50 ,
  },

  dayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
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
    borderTopWidth: 1,
    borderTopColor: "#111",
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

  noLecture: {
    color: "#6b7280",
    fontSize: 13,
    marginTop: 10,
    textAlign: "center",
  },
});