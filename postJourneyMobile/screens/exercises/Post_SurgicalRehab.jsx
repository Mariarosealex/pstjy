import React from "react";
import { View, Text, StyleSheet, ImageBackground, TouchableOpacity, ScrollView } from "react-native";
import { FONTS } from "../../utils/fonts";

const COLORS = {
  primary: "#1E3A5F",
  primaryButton: "#2563EB",
  background: "#F5F6F8",
  surface: "#FFFFFF",
  textPrimary: "#1A1D21",
  textSecondary: "#6B7280",
  accent: "#5B7FA3",
  accentSoft: "#E8EEF4",
  success: "#2E7D32",
  successSoft: "rgba(46, 125, 50, 0.08)",
  destructive: "#B91C1C",
  destructiveSoft: "rgba(185, 28, 28, 0.08)",
  shadow: "rgba(30, 58, 95, 0.06)",
};

export default function PostSurgicalDashboard({ navigation }) {
  const exercises = [
    { label: "Sit-to-Stand", key: "SIT_TO_STAND" },
    { label: "Seated Knee Extension", key: "SEATED_KNEE_EXTENSION" },
    { label: "Heel Slides", key: "HEEL_SLIDES" },
    { label: "Bed Mobility – Roll", key: "BED_MOBILITY_ROLL" },
  ];

  const handleNavigation = (exerciseKey) => {
    navigation.navigate("ExercisesDemo", { exerciseKey });
  };

  return (
    <ImageBackground source={require("../../assets/pjlogo_bg.png")} style={styles.bg} resizeMode="cover">
      <View style={styles.overlay}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <View style={styles.headerContainer}>
            <Text style={styles.title}>Post-Surgical Rehab</Text>
            <View style={styles.underline} />
            <Text style={styles.subtitle}>Safely restoring your mobility</Text>
          </View>

          <View style={styles.listContainer}>
            {exercises.map((ex, index) => (
              <TouchableOpacity key={index} style={styles.button} onPress={() => handleNavigation(ex.key)} activeOpacity={0.8}>
                <Text style={styles.buttonText}>{ex.label}</Text>
                <View style={styles.arrowContainer}><Text style={styles.arrow}>→</Text></View>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.tipCard}>
            <View style={styles.tipHeader}><Text style={styles.tipTitle}>💡 Care Note</Text></View>
            <Text style={styles.tipText}>The AI tracks your range of motion. Try to reach the target angles shown on your screen during the session.</Text>
          </View>
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { flex: 1, backgroundColor: COLORS.background },
  container: { paddingHorizontal: 24, paddingTop: 56, paddingBottom: 40 },
  headerContainer: { alignItems: "center", marginBottom: 32 },
  title: {
    fontSize: 26,
    fontFamily: FONTS.bold,
    color: COLORS.textPrimary,
    textAlign: "center",
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 10,
    textAlign: "center",
    lineHeight: 22,
    fontFamily: FONTS.regular,
  },
  underline: {
    width: 44,
    height: 3,
    backgroundColor: COLORS.primaryButton,
    borderRadius: 2,
    marginTop: 8,
  },
  listContainer: { width: "100%", marginBottom: 24 },
  button: {
    width: "100%",
    backgroundColor: COLORS.primaryButton,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 16,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 3,
  },
  buttonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontFamily: FONTS.bold,
    flex: 1,
  },
  arrowContainer: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  arrow: { color: COLORS.surface, fontSize: 18, fontFamily: FONTS.bold },
  tipCard: {
    backgroundColor: COLORS.accentSoft,
    borderRadius: 16,
    padding: 20,
    marginTop: 8,
  },
  tipHeader: { marginBottom: 8 },
  tipTitle: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  tipText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 22,
    fontFamily: FONTS.medium,
  },
});