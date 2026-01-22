import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { useEffect, useState } from "react";
import API from "../../../services/API";

/* ================= DAY MAP ================= */
const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const dayLabels: any = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
};

export default function ParentHome() {
  const [loading, setLoading] = useState(true);
  const [todayLectures, setTodayLectures] = useState<any[]>([]);

  useEffect(() => {
    loadTodayLectures();
  }, []);

  const loadTodayLectures = async () => {
    try {
      setLoading(true);

      console.log("🟡 ParentHome → fetching parent");

      const parentRes = await API.get("/user/me");
      const parent = parentRes.data.user;

      if (!parent.children?.length) {
        setTodayLectures([]);
        return;
      }

      const todayKey = DAY_KEYS[new Date().getDay()];
      console.log("📆 Today:", todayKey);

      let collected: any[] = [];

      for (const childId of parent.children) {
        console.log("👶 Fetching child:", childId);

        const childRes = await API.get(`/admin/users/${childId}`);
        const child = childRes.data.user;

        if (!child?.batch_id) continue;

        const ttRes = await API.get(
          `/timetables/batch/${child.batch_id}`
        );

        const timetable = ttRes.data?.timetable;
        if (!timetable?.days) continue;

        const today = timetable.days.find(
          (d: any) => d.day === todayKey
        );

        if (!today?.lectures?.length) continue;

        today.lectures.forEach((lec: any) => {
          collected.push({
            childName: `${child.first_name} ${child.last_name}`,
            subject:
              typeof lec.subject_id === "object"
                ? lec.subject_id.name
                : "—",
            teacher:
              lec.teacher_id && typeof lec.teacher_id === "object"
                ? `${lec.teacher_id.first_name} ${lec.teacher_id.last_name}`
                : "Not assigned",
            start: lec.start_time,
            end: lec.end_time,
          });
        });
      }

      console.log("✅ Today lectures:", collected);
      setTodayLectures(collected);
    } catch (err) {
      console.log("❌ ParentHome error:", err);
    } finally {
      setLoading(false);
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
      {/* ================= WELCOME ================= */}
      <Text style={styles.welcome}>Welcome 👪</Text>
      <Text style={styles.welcomeSub}>
        Here’s what your child has today
      </Text>

      {/* ================= TODAY HEADER ================= */}
      <Text style={styles.title}>Today’s Classes 📚</Text>
      <Text style={styles.sub}>
        {dayLabels[DAY_KEYS[new Date().getDay()]]}
      </Text>

      {/* ================= CONTENT ================= */}
      {todayLectures.length === 0 ? (
        <Text style={styles.empty}>No classes today 🎉</Text>
      ) : (
        todayLectures.map((lec, idx) => (
          <View key={idx} style={styles.card}>
            <Text style={styles.child}>{lec.childName}</Text>

            <Text style={styles.subject}>{lec.subject}</Text>

            <Text style={styles.teacher}>
              👨‍🏫 {lec.teacher}
            </Text>

            <Text style={styles.time}>
              ⏰ {lec.start} → {lec.end}
            </Text>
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
    padding: 20,
  },

  welcome: {
    marginTop: 60,
    color: "#fff",
    fontSize: 24,
    fontWeight: "700",
  },

  welcomeSub: {
    color: "#9ca3af",
    fontSize: 14,
    marginTop: 4,
    marginBottom: 24,
  },

  title: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "600",
  },

  sub: {
    color: "#9ca3af",
    fontSize: 13,
    marginBottom: 20,
  },

  empty: {
    color: "#6b7280",
    fontSize: 14,
    marginTop: 20,
    textAlign: "center",
  },

  card: {
    backgroundColor: "#020617",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#1f2933",
  },

  child: {
    color: "#a5b4fc",
    fontSize: 13,
    marginBottom: 4,
  },

  subject: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  teacher: {
    color: "#c7d2fe",
    fontSize: 13,
    marginTop: 4,
  },

  time: {
    color: "#9ca3af",
    fontSize: 12,
    marginTop: 6,
  },
});