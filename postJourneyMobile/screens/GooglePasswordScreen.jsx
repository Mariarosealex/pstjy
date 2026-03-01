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
import { Picker } from "@react-native-picker/picker";
import axios from "axios";

export default function GooglePasswordScreen({ route, navigation }) {
    const { googleUser } = route.params;

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [userType, setUserType] = useState("patient");
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        // Validation
        if (!password || !confirmPassword) {
            Alert.alert("Error", "Please enter and confirm your password");
            return;
        }

        if (password.length < 6) {
            Alert.alert("Error", "Password must be at least 6 characters");
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert("Error", "Passwords do not match");
            return;
        }

        setLoading(true);
        try {
            // Register using the normal registration endpoint
            const response = await axios.post("http://10.63.72.99:5000/register", {
                name: googleUser.name,
                email: googleUser.email,
                password: password,
                userType: userType,
                googleId: googleUser.googleId, // Save Google ID for future Google logins
                picture: googleUser.picture,
            });

            if (response.data.success) {
                Alert.alert("Success", response.data.message);
                // Navigate to OTP verification
                navigation.replace("OtpVerifyScreen", {
                    email: googleUser.email,
                    userType: userType,
                });
            } else {
                Alert.alert("Error", response.data.message);
            }
        } catch (err) {
            console.error("Registration error:", err);
            Alert.alert("Error", err.response?.data?.message || "Registration failed");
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
                <ScrollView
                    contentContainerStyle={styles.container}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Logo */}
                    <Image
                        source={require("../assets/postjourney_logo.png")}
                        style={styles.logo}
                        resizeMode="contain"
                    />

                    <Text style={styles.heading}>Complete Registration</Text>

                    {/* Google User Info Card */}
                    <View style={styles.userInfoCard}>
                        {googleUser.picture ? (
                            <Image
                                source={{ uri: googleUser.picture }}
                                style={styles.profilePic}
                            />
                        ) : (
                            <View style={styles.profilePicPlaceholder}>
                                <Text style={styles.profilePicText}>
                                    {googleUser.name?.charAt(0)?.toUpperCase() || "U"}
                                </Text>
                            </View>
                        )}
                        <View style={styles.userDetails}>
                            <Text style={styles.userName}>{googleUser.name}</Text>
                            <Text style={styles.userEmail}>{googleUser.email}</Text>
                        </View>
                    </View>

                    <Text style={styles.subHeading}>Create a password for your account</Text>

                    {/* Password Input */}
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter password (min 6 characters)"
                            placeholderTextColor="#999"
                            secureTextEntry
                            value={password}
                            onChangeText={setPassword}
                        />
                    </View>

                    {/* Confirm Password Input */}
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Confirm Password</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Confirm password"
                            placeholderTextColor="#999"
                            secureTextEntry
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                        />
                    </View>

                    {/* User Type Picker */}
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>I am a:</Text>
                        <View style={styles.pickerContainer}>
                            <Picker
                                selectedValue={userType}
                                onValueChange={(itemValue) => setUserType(itemValue)}
                                style={styles.picker}
                            >
                                <Picker.Item label="Patient" value="patient" />
                                <Picker.Item label="Service Provider" value="service-provider" />
                            </Picker>
                        </View>
                    </View>

                    {/* Register Button */}
                    <TouchableOpacity
                        style={[styles.registerBtn, loading && styles.disabledBtn]}
                        onPress={handleRegister}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={styles.registerBtnText}>REGISTER</Text>
                        )}
                    </TouchableOpacity>

                    {/* Back to Register */}
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={styles.backLink}
                    >
                        <Text style={styles.backText}>← Back to Register</Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    bg: {
        flex: 1,
    },
    container: {
        flexGrow: 1,
        padding: 24,
        justifyContent: "center",
    },
    logo: {
        width: 120,
        height: 80,
        alignSelf: "center",
        marginBottom: 20,
    },
    heading: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#1a5276",
        textAlign: "center",
        marginBottom: 20,
    },
    subHeading: {
        fontSize: 14,
        color: "#666",
        textAlign: "center",
        marginBottom: 20,
    },
    userInfoCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(255,255,255,0.9)",
        borderRadius: 12,
        padding: 15,
        marginBottom: 20,
        elevation: 2,
    },
    profilePic: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
    profilePicPlaceholder: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: "#0066cc",
        justifyContent: "center",
        alignItems: "center",
    },
    profilePicText: {
        color: "white",
        fontSize: 24,
        fontWeight: "bold",
    },
    userDetails: {
        marginLeft: 15,
        flex: 1,
    },
    userName: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#333",
    },
    userEmail: {
        fontSize: 14,
        color: "#666",
    },
    inputContainer: {
        marginBottom: 15,
    },
    label: {
        fontSize: 14,
        color: "#333",
        marginBottom: 5,
        fontWeight: "500",
    },
    input: {
        backgroundColor: "rgba(255,255,255,0.9)",
        borderRadius: 10,
        padding: 15,
        fontSize: 16,
        borderWidth: 1,
        borderColor: "#ddd",
    },
    pickerContainer: {
        backgroundColor: "rgba(255,255,255,0.9)",
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#ddd",
        overflow: "hidden",
    },
    picker: {
        height: 50,
    },
    registerBtn: {
        backgroundColor: "#0066cc",
        borderRadius: 25,
        paddingVertical: 15,
        marginTop: 10,
        elevation: 3,
    },
    disabledBtn: {
        opacity: 0.7,
    },
    registerBtnText: {
        color: "white",
        textAlign: "center",
        fontWeight: "bold",
        fontSize: 16,
    },
    backLink: {
        marginTop: 20,
        alignItems: "center",
    },
    backText: {
        color: "#0066cc",
        fontSize: 14,
    },
});
