import { View, Text, StyleSheet } from "react-native";

export default function Attendance() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Attendance 📋</Text>
      <Text style={styles.sub}>Mark & manage attendance here</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "600",
  },
  sub: {
    color: "#9ca3af",
    fontSize: 13,
    marginTop: 6,
  },
});
