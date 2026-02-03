import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Pressable,
} from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import API from "../../../services/API";

export default function ParentAcademics() {
  const [loading, setLoading] = useState(true);
  const [children, setChildren] = useState<any[]>([]);
  const [activeChild, setActiveChild] = useState<any>(null);

  const [batch, setBatch] = useState<any>(null);
  const [standardName, setStandardName] = useState<string | null>(null);

  /* ================= LOAD DATA ================= */
  useFocusEffect(
    useCallback(() => {
      loadParentAcademics();
    }, [])
  );

  const loadParentAcademics = async () => {
    try {
      setLoading(true);

      const parentRes = await API.get("/user/me");
      const parent = parentRes.data.user;

      if (!parent.children || parent.children.length === 0) {
        setChildren([]);
        return;
      }

      const fetched: any[] = [];

      for (const childId of parent.children) {
        const res = await API.get(`/admin/users/${childId}`);
        if (res.data?.user) fetched.push(res.data.user);
      }

      setChildren(fetched);

      if (fetched.length > 0) {
        switchChild(fetched[0]);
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
      setBatch(null);
      setStandardName(null);

      if (child.standard_id) {
        const stdRes = await API.get(`/standrad/${child.standard_id}`);
        if (stdRes.data?.success) {
          setStandardName(stdRes.data.data.name);
        }
      }

      if (child.batch_id) {
        const batchRes = await API.get(`/batch/${child.batch_id}`);
        if (batchRes.data?.success) {
          setBatch(batchRes.data.batch);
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
              {
                backgroundColor: batch?.is_active
                  ? "#022c22"
                  : "#3f1d1d",
              },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                {
                  color: batch?.is_active
                    ? "#22c55e"
                    : "#ef4444",
                },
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
          onPress={() => router.push("/parent/timetable")}
        />

        <AcademicCard
    icon="help-circle-outline"
    label="Quizzes"
    onPress={() =>
      router.push(
        `/parent/quiz?studentId=${activeChild?._id}`
      )
    }
  />

        <AcademicCard
  icon="checkmark-done-outline"
  label="Attendance"
  onPress={() =>
    router.push(
      `/parent/attendance?studentId=${activeChild?._id}`
    )
  }
/>

        <AcademicCard
          icon="bar-chart-outline"
          label="Exams"
          disabled
        />
      </View>
    </ScrollView>
  );
}

/* ================= CARD ================= */
const AcademicCard = ({ icon, label, onPress, disabled }: any) => (
  <Pressable
    onPress={disabled ? undefined : onPress}
    style={[
      styles.academicCard,
      disabled && { opacity: 0.4 },
    ]}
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
});