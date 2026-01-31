import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
  Image,
} from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import API from "../../services/API";
import { BACKEND_URL } from "@/app/config/env";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function TeacherLeaderboard() {
  const [loading, setLoading] = useState(true);

  const [standards, setStandards] = useState<any[]>([]);
  const [activeStandard, setActiveStandard] = useState<any>(null);

  const [top3, setTop3] = useState<any[]>([]);
  const [rest, setRest] = useState<any[]>([]);

  /* ================= LOAD ON FOCUS ================= */
  useFocusEffect(
    useCallback(() => {
      loadTeacherStandards();
    }, [])
  );

  /* ================= LOAD STANDARDS ================= */
  const loadTeacherStandards = async () => {
    try {
      setLoading(true);

      const meRes = await API.get("/user/me");
      const teacher = meRes.data.user;

      const subRes = await API.get(
        `/teacher/${teacher._id}/subjects`
      );

      const subjects = subRes.data.subjects || [];

      // extract unique standards
      const stdMap = new Map();
      subjects.forEach((s: any) => {
        if (s.standard_id?._id) {
          stdMap.set(s.standard_id._id, s.standard_id);
        }
      });

      const stdList = Array.from(stdMap.values());
      setStandards(stdList);

      if (stdList.length > 0) {
        setActiveStandard(stdList[0]);
        loadLeaderboard(stdList[0]._id);
      }
    } catch (err) {
      console.log("Teacher leaderboard error:", err);
      setLoading(false);
    }
  };

  /* ================= LOAD LEADERBOARD ================= */
  const loadLeaderboard = async (standardId: string) => {
    try {
      setLoading(true);

      const res = await API.get(
        `/leaderboard?standard_id=${standardId}`
      );

      if (res.data?.success) {
        setTop3(res.data.top3 || []);
        setRest(res.data.rest || []);
      }
    } catch (err) {
      console.log("Leaderboard fetch error:", err);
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
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Pressable style={styles.backRow} onPress={() => router.replace("/parent/(tabs)/academics")}>
                <Ionicons name="arrow-back" size={20} color="#a5b4fc" />
                <Text style={styles.backText}>Back</Text>
              </Pressable>
      <Text style={styles.title}>🏆 Leaderboard</Text>

      {/* ================= STANDARD SWITCH ================= */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.stdRow}
      >
        {standards.map((std) => {
          const active = activeStandard?._id === std._id;

          return (
            <Pressable
              key={std._id}
              onPress={() => {
                setActiveStandard(std);
                loadLeaderboard(std._id);
              }}
              style={[
                styles.stdChip,
                active && styles.stdChipActive,
              ]}
            >
              <Text
                style={[
                  styles.stdText,
                  active && styles.stdTextActive,
                ]}
              >
                {std.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* ================= PODIUM ================= */}
      <View style={styles.podium}>
        {top3.map((u, index) => (
          <View
            key={u._id}
            style={[
              styles.podiumCard,
              index === 0 && styles.podium1,
            ]}
          >
            {u.avatar ? (
              <Image
                source={{ uri: `${BACKEND_URL}${u.avatar}` }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>
                  {u.name?.[0]}
                </Text>
              </View>
            )}

            <Text style={styles.rank}>#{u.rank}</Text>
            <Text style={styles.name} numberOfLines={1}>
              {u.name}
            </Text>
            <Text style={styles.points}>{u.points} pts</Text>
          </View>
        ))}
      </View>

      {/* ================= LIST ================= */}
      <View style={styles.list}>
        {rest.map((u) => (
          <View key={u._id} style={styles.listItem}>
            <Text style={styles.listRank}>#{u.rank}</Text>
            <Text style={styles.listName} numberOfLines={1}>
              {u.name}
            </Text>
            <Text style={styles.listPoints}>
              {u.points} pts
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
    backRow: {
  flexDirection: "row",
  alignItems: "center",
  gap: 6,
  marginTop: 50,
  
},

backText: {
  color: "#a5b4fc",
  fontSize: 14,
  fontWeight: "500",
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
    paddingHorizontal: 16,
  },

  title: {
    
    marginBottom: 16,
    color: "#fff",
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center",
  },

  /* ================= STANDARD SWITCH ================= */
  stdRow: {
    marginBottom: 20,
  },

  stdChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: "#020617",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#1f2933",
    marginRight: 10,
  },

  stdChipActive: {
    backgroundColor: "#312e81",
    borderColor: "#6366f1",
  },

  stdText: {
    color: "#9ca3af",
    fontWeight: "600",
    fontSize: 13,
  },

  stdTextActive: {
    color: "#fff",
  },

  /* ================= PODIUM ================= */
  podium: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-end",
    gap: 14,
    marginBottom: 26,
  },

  podiumCard: {
    width: 112,
    backgroundColor: "#050b1e",
    borderRadius: 22,
    alignItems: "center",
    paddingVertical: 18,
    borderWidth: 1,
    borderColor: "#1f2933",
  },

  podium1: {
    borderColor: "#facc15",
    shadowColor: "#facc15",
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 8,
    transform: [{ scale: 1.08 }],
  },

  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginBottom: 8,
  },

  avatarPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#1f2933",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },

  avatarText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
  },

  rank: {
    color: "#facc15",
    fontSize: 14,
    fontWeight: "800",
    marginTop: 4,
  },

  name: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 4,
    textAlign: "center",
  },

  points: {
    color: "#22c55e",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 2,
  },

  /* ================= LIST ================= */
  list: {
    marginBottom: 30,
  },

  listItem: {
    backgroundColor: "#050b1e",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#111",
    marginBottom: 12,
  },

  listRank: {
    width: 42,
    color: "#a5b4fc",
    fontWeight: "800",
    fontSize: 14,
  },

  listName: {
    flex: 1,
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },

  listPoints: {
    color: "#22c55e",
    fontWeight: "800",
    fontSize: 14,
  },
});