import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Image,
} from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import API from "../../../services/API";
import { BACKEND_URL } from "@/app/config/env";

export default function Leaderboard() {
  const [loading, setLoading] = useState(true);
  const [top3, setTop3] = useState<any[]>([]);
  const [rest, setRest] = useState<any[]>([]);
  const [myRank, setMyRank] = useState<any>(null);

  /* ================= LOAD ON SCREEN FOCUS ================= */
  useFocusEffect(
    useCallback(() => {
      loadLeaderboard();
    }, [])
  );

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      const res = await API.get("/leaderboard");

      if (res.data?.success) {
        setTop3(res.data.top3 || []);
        setRest(res.data.rest || []);
        setMyRank(res.data.myRank || null);
      }
    } catch (err) {
      console.log("Leaderboard error", err);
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
      
      <Text style={styles.title}>🏆 Leaderboard</Text>

      {/* ================= TOP 3 PODIUM ================= */}
      <View style={styles.podium}>
        {top3.map((u, index) => (
          <View
            key={u._id}
            style={[
              styles.podiumCard,
              index === 0 && styles.podium1,
              index === 1 && styles.podium2,
              index === 2 && styles.podium3,
            ]}
          >
            <View style={styles.avatarRing}>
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
            </View>

            <Text style={styles.rank}>#{u.rank}</Text>
            <Text style={styles.name} numberOfLines={1}>
              {u.name}
            </Text>
            <Text style={styles.points}>{u.points} pts</Text>
          </View>
        ))}
      </View>

      {/* ================= MY RANK ================= */}
      {myRank && (
        <View style={styles.myRank}>
          <Text style={styles.myRankText}>
            Your Rank: #{myRank.rank} • {myRank.points} pts
          </Text>
        </View>
      )}

      {/* ================= REST LIST ================= */}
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
    paddingHorizontal: 16,
  },

  title: {
    marginTop: 50,
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 20,
  },

  podium: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-end",
    gap: 14,
    marginBottom: 30,
  },

  podiumCard: {
    width: 110,
    borderRadius: 20,
    alignItems: "center",
    paddingVertical: 16,
    backgroundColor: "#050b1e",
    borderWidth: 1,
    borderColor: "#1f2933",
  },

  podium1: {
    height: 220,
    borderColor: "#facc15",
    shadowColor: "#facc15",
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },

  podium2: {
    height: 190,
  },

  podium3: {
    height: 180,
  },

  avatarRing: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: "#6366f1",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },

  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },

  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#1f2933",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
  },

  rank: {
    color: "#facc15",
    fontSize: 14,
    fontWeight: "700",
    marginTop: 6,
  },

  name: {
    color: "#fff",
    fontSize: 14,
    marginTop: 4,
    textAlign: "center",
  },

  points: {
    color: "#22c55e",
    fontSize: 13,
    marginTop: 2,
    fontWeight: "700",
  },

  myRank: {
    backgroundColor: "#050b1e",
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#6366f1",
  },

  myRankText: {
    color: "#a5b4fc",
    fontWeight: "700",
    textAlign: "center",
    fontSize: 14,
  },

  list: {
    marginBottom: 30,
  },

  listItem: {
    backgroundColor: "#050b1e",
    borderRadius: 14,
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
    fontWeight: "700",
    fontSize: 14,
  },

  listName: {
    flex: 1,
    color: "#fff",
    fontSize: 14,
  },

  listPoints: {
    color: "#22c55e",
    fontWeight: "700",
    fontSize: 14,
  },
});