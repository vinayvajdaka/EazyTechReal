import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Image,
} from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import API from "../../../services/API";
import { BACKEND_URL } from "@/app/config/env";



export default function ParentLeaderboard() {
  const [loading, setLoading] = useState(true);

  const [children, setChildren] = useState<any[]>([]);
  const [activeChild, setActiveChild] = useState<any>(null);

  const [top3, setTop3] = useState<any[]>([]);
  const [rest, setRest] = useState<any[]>([]);
  const [childRank, setChildRank] = useState<any>(null);

  /* ================= LOAD ON FOCUS ================= */
  useFocusEffect(
    useCallback(() => {
      loadChildrenAndLeaderboard();
    }, [])
  );

  /* ================= LOAD CHILDREN ================= */
  const loadChildrenAndLeaderboard = async () => {
    try {
      setLoading(true);

      const parentRes = await API.get("/user/me");
      const parent = parentRes.data.user;

      if (!parent.children || parent.children.length === 0) {
        setChildren([]);
        setLoading(false);
        return;
      }

      const fetchedChildren: any[] = [];

      for (const childId of parent.children) {
        const res = await API.get(`/admin/users/${childId}`);
        if (res.data?.user) fetchedChildren.push(res.data.user);
      }

      setChildren(fetchedChildren);

      if (fetchedChildren.length > 0) {
        setActiveChild(fetchedChildren[0]);
        loadLeaderboard(fetchedChildren[0]._id);
      }
    } catch (err) {
      console.log("ParentLeaderboard error:", err);
      setLoading(false);
    }
  };

  /* ================= LOAD LEADERBOARD ================= */
  const loadLeaderboard = async (childId: string) => {
    try {
      setLoading(true);

      const res = await API.get(`/leaderboard?child_id=${childId}`);

      if (res.data?.success) {
        setTop3(res.data.top3 || []);
        setRest(res.data.rest || []);
        setChildRank(res.data.myRank || null);
      }
    } catch (err) {
      console.log("Leaderboard error:", err);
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
        {/* ================= BACK ================= */}

      <Text style={styles.title}>🏆 Leaderboard</Text>

      {/* ================= CHILD SWITCH ================= */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.childRow}
      >
        {children.map((child) => {
          const active = activeChild?._id === child._id;

          return (
            <Pressable
              key={child._id}
              onPress={() => {
                setActiveChild(child);
                loadLeaderboard(child._id);
              }}
              style={[
                styles.childChip,
                active && styles.childActive,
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
      </ScrollView>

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

      {/* ================= CHILD RANK ================= */}
      {childRank && activeChild && (
        <View style={styles.myRank}>
          <Text style={styles.myRankText}>
            {activeChild.first_name}'s Rank: #{childRank.rank} •{" "}
            {childRank.points} pts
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
    marginBottom: 16,
    color: "#fff",
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center",
  },

  /* ================= CHILD SWITCH ================= */
  childRow: {
    marginBottom: 20,
  },

  childChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: "#020617",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#1f2933",
    marginRight: 10,
  },

  childActive: {
    backgroundColor: "#312e81",
    borderColor: "#6366f1",
  },

  childText: {
    color: "#9ca3af",
    fontWeight: "600",
    fontSize: 13,
  },

  childTextActive: {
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
    height: 230,
    borderColor: "#facc15",
    shadowColor: "#facc15",
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 8,
    transform: [{ scale: 1.08 }],
  },

  podium2: {
    height: 200,
  },

  podium3: {
    height: 190,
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

  /* ================= CHILD RANK ================= */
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