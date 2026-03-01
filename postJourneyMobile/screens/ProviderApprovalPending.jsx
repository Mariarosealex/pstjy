import React from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ImageBackground,
    Image,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";

export default function ProviderApprovalPending({ navigation }) {
    const { logout } = useAuth();

    const handleLogout = async () => {
        if (logout) await logout();
        navigation.replace("LoginScreen");
    };

    return (
        <ImageBackground
            source={require("../assets/pjlogo_bg.png")}
            style={styles.bg}
            resizeMode="cover"
        >
            <View style={styles.container}>
                <View style={styles.card}>
                    {/* Icon */}
                    <View style={styles.iconCircle}>
                        <MaterialCommunityIcons name="clock-check-outline" size={60} color="#f59e0b" />
                    </View>

                    {/* Title */}
                    <Text style={styles.title}>Under Review</Text>

                    {/* Description */}
                    <Text style={styles.description}>
                        Your profile has been submitted for admin verification. This usually takes 24–48 hours.
                    </Text>

                    {/* Info box */}
                    <View style={styles.infoBox}>
                        <MaterialCommunityIcons name="information-outline" size={20} color="#3b82f6" />
                        <Text style={styles.infoText}>
                            You will be able to access your dashboard once an admin approves your profile.
                        </Text>
                    </View>

                    {/* Steps */}
                    <View style={styles.stepsContainer}>
                        <View style={styles.step}>
                            <View style={[styles.stepDot, styles.stepDone]} />
                            <Text style={[styles.stepText, styles.stepTextDone]}>Registration</Text>
                            <MaterialCommunityIcons name="check-circle" size={18} color="#10b981" />
                        </View>
                        <View style={styles.stepLine} />
                        <View style={styles.step}>
                            <View style={[styles.stepDot, styles.stepDone]} />
                            <Text style={[styles.stepText, styles.stepTextDone]}>Profile Submitted</Text>
                            <MaterialCommunityIcons name="check-circle" size={18} color="#10b981" />
                        </View>
                        <View style={styles.stepLine} />
                        <View style={styles.step}>
                            <View style={[styles.stepDot, styles.stepActive]} />
                            <Text style={[styles.stepText, styles.stepTextActive]}>Admin Review</Text>
                            <MaterialCommunityIcons name="clock-outline" size={18} color="#f59e0b" />
                        </View>
                        <View style={styles.stepLine} />
                        <View style={styles.step}>
                            <View style={styles.stepDot} />
                            <Text style={styles.stepText}>Access Dashboard</Text>
                        </View>
                    </View>

                    {/* Logout Button */}
                    <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                        <MaterialCommunityIcons name="logout" size={20} color="#fff" />
                        <Text style={styles.logoutText}>Back to Login</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    bg: {
        flex: 1,
        width: "100%",
        height: "100%",
    },
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },
    card: {
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        borderRadius: 24,
        padding: 30,
        width: "100%",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
        elevation: 8,
    },
    iconCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: "#fffbeb",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 20,
        borderWidth: 3,
        borderColor: "#fcd34d",
    },
    title: {
        fontSize: 26,
        fontWeight: "800",
        color: "#1e293b",
        marginBottom: 12,
    },
    description: {
        fontSize: 15,
        color: "#64748b",
        textAlign: "center",
        lineHeight: 22,
        marginBottom: 20,
    },
    infoBox: {
        flexDirection: "row",
        backgroundColor: "#eff6ff",
        borderRadius: 12,
        padding: 14,
        marginBottom: 24,
        alignItems: "flex-start",
    },
    infoText: {
        fontSize: 13,
        color: "#3b82f6",
        marginLeft: 10,
        flex: 1,
        lineHeight: 18,
    },
    stepsContainer: {
        width: "100%",
        marginBottom: 24,
    },
    step: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 8,
    },
    stepDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: "#e2e8f0",
        marginRight: 12,
    },
    stepDone: {
        backgroundColor: "#10b981",
    },
    stepActive: {
        backgroundColor: "#f59e0b",
    },
    stepText: {
        flex: 1,
        fontSize: 14,
        color: "#94a3b8",
        fontWeight: "500",
    },
    stepTextDone: {
        color: "#10b981",
        fontWeight: "600",
    },
    stepTextActive: {
        color: "#f59e0b",
        fontWeight: "700",
    },
    stepLine: {
        width: 2,
        height: 16,
        backgroundColor: "#e2e8f0",
        marginLeft: 5,
    },
    logoutButton: {
        flexDirection: "row",
        backgroundColor: "#64748b",
        paddingVertical: 14,
        paddingHorizontal: 30,
        borderRadius: 12,
        alignItems: "center",
    },
    logoutText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
        marginLeft: 8,
    },
});
