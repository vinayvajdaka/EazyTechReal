import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { useState, useCallback } from "react";
import API from "../../../services/API";
import { router, useFocusEffect } from "expo-router";
import { Pressable } from "react-native";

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

  /* ================= SCREEN FOCUS ================= */
  useFocusEffect(
    useCallback(() => {
      console.log("🟢 ParentHome focused");
      loadTodayLectures();
    }, [])
  );

  const loadTodayLectures = async () => {
    console.log("🟡 loadTodayLectures START");

    try {
      setLoading(true);

      /* ================= PARENT ================= */
      console.log("➡️ Fetching parent profile");
      const parentRes = await API.get("/user/me");

      console.log("📦 /user/me response:", parentRes.data);

      const parent = parentRes.data?.user;

      if (!parent) {
        console.log("❌ Parent not found in response");
        setTodayLectures([]);
        return;
      }

      console.log("👪 Parent object:", parent);

      if (!Array.isArray(parent.children) || parent.children.length === 0) {
        console.log("ℹ️ Parent has no children");
        setTodayLectures([]);
        return;
      }

      console.log("👶 Children IDs:", parent.children);

      /* ================= DAY ================= */
      const todayIndex = new Date().getDay();
      const todayKey = DAY_KEYS[todayIndex];

      console.log("📆 Today index:", todayIndex);
      console.log("📆 Today key:", todayKey);

      let collected: any[] = [];

      /* ================= LOOP CHILDREN ================= */
      for (const childId of parent.children) {
        console.log("➡️ Fetching child:", childId);

        try {
          const childRes = await API.get(`/admin/users/${childId}`);
          console.log("📦 Child response:", childRes.data);

          const child = childRes.data?.user;

          if (!child) {
            console.log("❌ Child not found:", childId);
            continue;
          }

          console.log("👦 Child:", child);

          if (!child.batch_id) {
            console.log("⚠️ Child has no batch:", child._id);
            continue;
          }

          console.log("🏫 Child batch:", child.batch_id);

          /* ================= TIMETABLE ================= */
          console.log("➡️ Fetching timetable for batch:", child.batch_id);

          try {
            const ttRes = await API.get(
              `/timetables/batch/${child.batch_id}`
            );

            console.log("📦 Timetable response:", ttRes.data);

            const timetable = ttRes.data?.timetable;

            if (!timetable?.days) {
              console.log("⚠️ Timetable exists but no days");
              continue;
            }

            const today = timetable.days.find(
              (d: any) => d.day === todayKey
            );

            console.log("📅 Today timetable:", today);

            if (!today?.lectures?.length) {
              console.log("ℹ️ No lectures today for child:", child._id);
              continue;
            }

            /* ================= COLLECT ================= */
            today.lectures.forEach((lec: any) => {
              console.log("📚 Lecture:", lec);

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
          } catch (ttErr) {
            console.log(
              "⚠️ No timetable created for batch:",
              child.batch_id,
              ttErr
            );
            continue;
          }
        } catch (childErr) {
          console.log(
            "❌ Error while processing child:",
            childId,
            childErr
          );
        }
      }

      console.log("✅ Final collected lectures:", collected);
      setTodayLectures(collected);
    } catch (err) {
      console.log("❌ ParentHome FATAL error:", err);
      router.push("/login");
    } finally {
      console.log("🟢 loadTodayLectures END");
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
      {/* ================= HEADER ================= */}
      <View style={styles.header}>
        <Text style={styles.welcome}>Welcome 👪</Text>
        <Text style={styles.welcomeSub}>
          Track your child’s day at a glance
        </Text>
      </View>

      {/* ================= FEES ================= */}
      <Pressable
        style={styles.feesCard}
        onPress={() => router.push("/parent/ParentFees")}
      >
        <View>
          <Text style={styles.feesTitle}>Fees & Payments</Text>
          <Text style={styles.feesSub}>
            View dues and pay fees for your child
          </Text>
        </View>
        <Text style={styles.feesArrow}>›</Text>
      </Pressable>

      {/* ================= TODAY ================= */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Today’s Classes</Text>
        <Text style={styles.sectionSub}>
          {dayLabels[DAY_KEYS[new Date().getDay()]]}
        </Text>
      </View>

      {todayLectures.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No classes today 🎉</Text>
          <Text style={styles.emptySub}>
            Your child has a free day. Enjoy!
          </Text>
        </View>
      ) : (
        todayLectures.map((lec, idx) => (
          <View key={idx} style={styles.card}>
            <Text style={styles.child}>{lec.childName}</Text>
            <Text style={styles.subject}>{lec.subject}</Text>
            <Text style={styles.teacher}>👨‍🏫 {lec.teacher}</Text>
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
  feesCard: {
    backgroundColor: "#020617",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#1f2933",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 26,
  },
  feesTitle: { color: "#fff", fontSize: 16, fontWeight: "600" },
  feesSub: { color: "#9ca3af", fontSize: 13, marginTop: 4 },
  feesArrow: { color: "#6366f1", fontSize: 28, fontWeight: "600" },

  center: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  container: { flex: 1, backgroundColor: "#000", padding: 20 },
  header: { marginTop: 60, marginBottom: 24 },
  welcome: { color: "#fff", fontSize: 26, fontWeight: "700" },
  welcomeSub: { color: "#9ca3af", fontSize: 14, marginTop: 6 },
  sectionHeader: { marginBottom: 16 },
  sectionTitle: { color: "#fff", fontSize: 20, fontWeight: "600" },
  sectionSub: { color: "#9ca3af", fontSize: 13, marginTop: 4 },

  emptyCard: {
    backgroundColor: "#020617",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#111",
  },
  emptyTitle: { color: "#fff", fontSize: 16, fontWeight: "600" },
  emptySub: { color: "#6b7280", fontSize: 13, marginTop: 6 },

  card: {
    backgroundColor: "#020617",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#1f2933",
  },
  child: { color: "#a5b4fc", fontSize: 13 },
  subject: { color: "#fff", fontSize: 16, fontWeight: "600" },
  teacher: { color: "#c7d2fe", fontSize: 13, marginTop: 4 },
  time: { color: "#9ca3af", fontSize: 12, marginTop: 6 },
});