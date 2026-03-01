import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function ExerciseCompleted() {
  const navigation = useNavigation();
  const route = useRoute();

  // Read params from the monitor that navigated here
  const exerciseName = route.params?.exerciseName || "Exercise";
  const reps = route.params?.reps ?? "—";
  const targetReps = route.params?.targetReps ?? "—";
  const returnScreen = route.params?.returnScreen || "PatientDashboard";

  const handleFinish = () => {
    // Go back to the root of the stack — preserves original params (user data etc.)
    navigation.popToTop();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.content}>
        <View style={styles.successIconContainer}>
          <MaterialCommunityIcons name="check-decagram" size={100} color="#7CB342" />
        </View>

        <Text style={styles.congratsText}>Congratulations!</Text>
        <Text style={styles.subtitle}>
          You have successfully completed{"\n"}{exerciseName}.
        </Text>

        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{reps}/{targetReps}</Text>
            <Text style={styles.statLabel}>Reps Done</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>100%</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleFinish}>
          <Text style={styles.buttonText}>Finish Exercise</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1C2833",
    justifyContent: "center",
  },
  content: {
    alignItems: "center",
    paddingHorizontal: 30,
  },
  successIconContainer: {
    marginBottom: 30,
    backgroundColor: "rgba(124, 179, 66, 0.1)",
    padding: 20,
    borderRadius: 70,
  },
  congratsText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.7)",
    textAlign: "center",
    marginBottom: 40,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 50,
  },
  statBox: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    padding: 20,
    borderRadius: 20,
    width: "48%",
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#7CB342",
  },
  statLabel: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.5)",
    marginTop: 5,
  },
  button: {
    backgroundColor: "#7CB342",
    paddingVertical: 18,
    paddingHorizontal: 60,
    borderRadius: 30,
    width: "100%",
    alignItems: "center",
  },
  buttonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
  },
});