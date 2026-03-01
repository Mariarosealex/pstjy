import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    TouchableOpacity,
    Image,
    ImageBackground,
    Alert,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from "react-native";
import axios from "axios";

export default function ResetPasswordScreen({ route, navigation }) {
    const { email } = route.params;
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleResetPassword = async () => {
        if (!otp || !newPassword || !confirmPassword) {
            Alert.alert("Error", "Please fill in all fields");
            return;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert("Error", "Passwords do not match");
            return;
        }

        if (newPassword.length < 8) {
            Alert.alert("Error", "Password must be at least 8 characters");
            return;
        }

        setLoading(true);
        try {
            // NOTE: Using the IP address as requested in previous steps
            const response = await axios.post("http://10.63.72.99:5000/auth/reset-password", {
                email: email,
                otp: otp,
                newPassword: newPassword,
            });

            if (response.data.success) {
                Alert.alert("Success", "Password reset successfully. Please login with your new password.");
                navigation.navigate("LoginScreen");
            } else {
                Alert.alert("Error", response.data.message);
            }
        } catch (err) {
            console.error("Reset password error:", err);
            Alert.alert("Error", "Could not connect to server. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <ImageBackground
            source={require("../assets/pjlogo_bg.png")}
            style={styles.bg}
            resizeMode="cover"
        >
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <ScrollView contentContainerStyle={styles.container}>
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={styles.backButton}
                    >
                        <Text style={styles.backButtonText}>← Back</Text>
                    </TouchableOpacity>

                    <Image
                        source={require("../assets/postjourney_logo.png")}
                        style={styles.logo}
                        resizeMode="contain"
                    />

                    <Text style={styles.title}>Reset Password</Text>
                    <Text style={styles.subtitle}>
                        Enter the 6-digit OTP sent to {email} and your new password.
                    </Text>

                    <TextInput
                        placeholder="6-Digit OTP"
                        value={otp}
                        onChangeText={setOtp}
                        keyboardType="number-pad"
                        maxLength={6}
                        placeholderTextColor="#333"
                        style={styles.input}
                    />

                    <TextInput
                        placeholder="New Password"
                        value={newPassword}
                        onChangeText={setNewPassword}
                        secureTextEntry
                        placeholderTextColor="#333"
                        style={styles.input}
                    />

                    <TextInput
                        placeholder="Confirm New Password"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry
                        placeholderTextColor="#333"
                        style={styles.input}
                    />

                    <TouchableOpacity
                        style={[styles.button, loading && styles.buttonDisabled]}
                        onPress={handleResetPassword}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.buttonText}>RESET PASSWORD</Text>
                        )}
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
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
        paddingHorizontal: 25,
        paddingTop: 50,
        paddingBottom: 60,
        alignItems: "center",
        flexGrow: 1,
    },
    backButton: {
        alignSelf: "flex-start",
        marginBottom: 20,
    },
    backButtonText: {
        color: "#1188e6",
        fontSize: 16,
        fontWeight: "bold",
    },
    logo: {
        width: 120,
        height: 120,
        marginBottom: 10,
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        marginBottom: 10,
        color: "#000",
    },
    subtitle: {
        fontSize: 16,
        color: "#555",
        textAlign: "center",
        marginBottom: 30,
        lineHeight: 22,
    },
    input: {
        width: "100%",
        backgroundColor: "rgba(255,255,255,0.9)",
        paddingHorizontal: 15,
        paddingVertical: 12,
        borderRadius: 8,
        marginBottom: 15,
        fontSize: 16,
        elevation: 2,
        borderWidth: 1,
        borderColor: "#ddd",
    },
    button: {
        width: "100%",
        backgroundColor: "#1188e6",
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: "center",
        marginTop: 10,
        elevation: 2,
    },
    buttonDisabled: {
        backgroundColor: "#94a3b8",
    },
    buttonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
    },
});
