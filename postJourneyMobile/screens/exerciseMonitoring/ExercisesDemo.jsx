import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  StatusBar
} from "react-native";
import { Video } from "expo-av";
import { EXERCISES } from "../../data/exercises";
import { FONTS } from "../../utils/fonts";

const COLORS = {
  primary: "#1E3A5F",
  primaryButton: "#2563EB",
  background: "#F5F6F8",
  surface: "#FFFFFF",
  textPrimary: "#1A1D21",
  textSecondary: "#6B7280",
  accentSoft: "#E8EEF4",
  success: "#2E7D32",
  successSoft: "rgba(46, 125, 50, 0.15)",
  shadow: "rgba(30, 58, 95, 0.08)",
};

const { width } = Dimensions.get("window");

export default function ExerciseDemoScreen({ route, navigation }) {
  const { exerciseKey } = route.params;
  const exercise = EXERCISES[exerciseKey];

  // State to handle dynamic video height based on aspect ratio
  const [videoHeight, setVideoHeight] = useState(250); // Default fallback
  const videoRef = useRef(null); // ref to enforce muted state

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.header}>
          <Text style={styles.title}>{exercise.title}</Text>
          <View style={styles.underline} />
          <Text style={styles.subtitle}>Watch the demonstration carefully</Text>
        </View>

        {/* Dynamic Video Player Frame */}
        <View style={[styles.videoWrapper, { height: videoHeight }]}>
          <Video
            ref={videoRef}
            source={exercise.video}
            style={styles.video}
            /* 'contain' with dynamic height ensures no black bars */
            resizeMode="contain"
            shouldPlay
            isLooping
            isMuted={true}         // always muted
            volume={0}             // ensure volume is zero
            onPlaybackStatusUpdate={(status) => {
              // Reinforce muted state in case controls or status change
              if (!status.isLoaded) return;
              if (!status.isMuted) {
                videoRef.current?.setIsMutedAsync(true).catch(() => { });
              }
            }}
            onReadyForDisplay={(event) => {
              // Calculate height based on video aspect ratio
              const { width: vidWidth, height: vidHeight } = event.naturalSize;
              const calculatedHeight = (vidHeight / vidWidth) * (width - 44); // 44 is total horizontal padding
              setVideoHeight(calculatedHeight);
            }}
          />
        </View>

        {/* Instructions Section */}
        <View style={styles.instructionCard}>
          <Text style={styles.sectionHeader}>How to perform:</Text>
          {exercise.instructions.map((step, index) => (
            <View key={index} style={styles.stepRow}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        {/* Start Button */}
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() =>
            navigation.navigate(exercise.monitorScreen, {
              rules: exercise.rules,
            })
          }
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>Start Exercise</Text>
          <View style={styles.buttonIcon}>
            <Text style={styles.arrow}>→</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Review Exercise List</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background
  },
  scrollContainer: {
    paddingHorizontal: 24,
    paddingTop: 56,
    paddingBottom: 40
  },
  header: {
    alignItems: "center",
    marginBottom: 25,
  },
  title: {
    fontSize: 24,
    fontFamily: FONTS.bold,
    textAlign: "center",
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
    fontFamily: FONTS.medium,
  },
  underline: {
    width: 40,
    height: 4,
    backgroundColor: COLORS.success,
    borderRadius: 2,
    marginTop: 8,
  },
  videoWrapper: {
    width: "100%",
    backgroundColor: COLORS.accentSoft,
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 25,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 4,
  },
  video: {
    width: "100%",
    height: "100%"
  },
  instructionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E1E8ED",
    marginBottom: 30,
  },
  sectionHeader: {
    fontSize: 18,
    fontFamily: FONTS.bold,
    color: COLORS.textPrimary,
    marginBottom: 15,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 15,
  },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.successSoft,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    marginTop: 2,
  },
  stepNumberText: {
    color: COLORS.success,
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  stepText: {
    flex: 1,
    fontSize: 15,
    color: COLORS.textSecondary,
    lineHeight: 22,
    fontFamily: FONTS.medium
  },
  primaryButton: {
    backgroundColor: COLORS.primaryButton,
    paddingVertical: 18,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#1E88E5",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  primaryButtonText: {
    color: COLORS.surface,
    fontSize: 18,
    fontFamily: FONTS.bold,
    marginRight: 10
  },
  buttonIcon: {
    backgroundColor: "rgba(255,255,255,0.2)",
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center"
  },
  arrow: {
    color: COLORS.surface,
    fontFamily: FONTS.bold
  },
  backButton: {
    marginTop: 20,
    alignItems: "center"
  },
  backButtonText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontFamily: FONTS.medium,
    textDecorationLine: "underline"
  }
});