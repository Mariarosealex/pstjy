import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    TouchableOpacity,
    Alert,
    Platform,
    ActivityIndicator,
    Image
} from "react-native";
import axios from "axios";

export default function ManageDoctors({ navigation }) {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);

    const BASE_URL = Platform.OS === "web"
        ? "http://localhost:5000"
        : "http://10.63.72.99:5000";

    const fetchDoctors = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${BASE_URL}/admin/doctors`);
            if (response.data.success) {
                setDoctors(response.data.users);
            } else {
                Alert.alert("Error", "Failed to fetch doctors");
            }
        } catch (err) {
            console.error(err);
            Alert.alert("Error", "Failed to fetch doctors");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            fetchDoctors();
        });
        return unsubscribe;
    }, [navigation]);

    const handleDeleteDoctor = async (id) => {
        Alert.alert(
            "Confirm Delete",
            "Are you sure you want to delete this doctor?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await axios.delete(`${BASE_URL}/admin/users/${id}`);
                            fetchDoctors();
                        } catch (err) {
                            Alert.alert("Error", "Failed to delete doctor");
                        }
                    }
                }
            ]
        );
    };

    const renderDoctor = ({ item }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate("AdminUserDetailsScreen", {
                userId: item._id,
                userType: 'doctor'
            })}
        >
            <Image
                source={{ uri: item.doctorImage ? `${BASE_URL.replace('/api', '')}${item.doctorImage}` : "https://cdn-icons-png.flaticon.com/512/377/377429.png" }}
                style={styles.image}
            />
            <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.spec}>{item.specialization || 'General'}</Text>
                <Text style={styles.detail}>📧 {item.email}</Text>
                <Text style={styles.detail}>📞 {item.phone || 'N/A'}</Text>
                <Text style={styles.fee}>💰 ₹{item.consultationFee || 0}</Text>
            </View>
            <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => handleDeleteDoctor(item._id)}
            >
                <Text style={styles.deleteText}>🗑️</Text>
            </TouchableOpacity>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>


            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color="#0066cc" />
                    <Text style={styles.loadingText}>Loading doctors...</Text>
                </View>
            ) : (
                <FlatList
                    data={doctors}
                    keyExtractor={(item) => item._id}
                    renderItem={renderDoctor}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    ListEmptyComponent={
                        <View style={styles.center}>
                            <Text>No doctors found</Text>
                        </View>
                    }
                />
            )}


        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: "#f8f9fa" },
    heading: { fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 20, color: "#111827" },
    card: { flexDirection: "row", backgroundColor: "white", padding: 15, borderRadius: 12, marginBottom: 12, alignItems: "center", elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
    image: { width: 60, height: 60, borderRadius: 30, marginRight: 15, backgroundColor: "#f3f4f6" },
    info: { flex: 1 },
    name: { fontSize: 18, fontWeight: "bold", color: "#111827" },
    spec: { fontSize: 14, color: "#10b981", fontWeight: "600", marginBottom: 4 },
    detail: { fontSize: 12, color: "#6b7280", marginBottom: 2 },
    fee: { fontSize: 14, fontWeight: "bold", color: "#111827", marginTop: 4 },
    deleteBtn: { padding: 8 },
    deleteText: { fontSize: 20 },
    center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 40 },
    loadingText: { marginTop: 12, color: "#6b7280", fontSize: 14 }
});
