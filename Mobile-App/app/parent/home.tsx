import { View, Text, StyleSheet } from "react-native";

export default function ParentHome() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome 👪</Text>
      <Text style={styles.sub}>
        Select a child to view academic details
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "600",
  },
  sub: {
    color: "#9ca3af",
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
  },
});
    