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
    Modal,
    TextInput,
    Image,
    ScrollView,
    Linking
} from "react-native";
import axios from "axios";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function AdminPendingApprovalsScreen({ navigation }) {
    const [providers, setProviders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedProvider, setSelectedProvider] = useState(null);
    const [rejectReason, setRejectReason] = useState("");
    const [modalVisible, setModalVisible] = useState(false);
    const [detailsModalVisible, setDetailsModalVisible] = useState(false);
    const [verifying, setVerifying] = useState(false);

    const BASE_URL = Platform.OS === "web"
        ? "http://localhost:5000"
        : "http://10.63.72.99:5000";

    const fetchPendingProviders = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`${BASE_URL}/admin/providers`);
            if (response.data.success) {
                // Filter for ONLY pending or unverified
                const pending = response.data.users.filter(p =>
                    !p.providerProfile?.verification?.status ||
                    p.providerProfile?.verification?.status === "pending"
                );
                setProviders(pending);
            } else {
                setError("Failed to fetch pending providers");
            }
        } catch (err) {
            console.error("Fetch pending error:", err);
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingProviders();
    }, []);

    const approveProvider = async (userId) => {
        Alert.alert(
            "Confirm Approval",
            "Assign verification badge and approve this service provider?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Approve",
                    onPress: async () => {
                        try {
                            setVerifying(true);
                            const response = await axios.patch(`${BASE_URL}/admin/providers/${userId}/verify`, {
                                status: "approved"
                            });

                            if (response.data.success) {
                                Alert.alert("Success", "Provider approved!");
                                fetchPendingProviders();
                            }
                        } catch (err) {
                            Alert.alert("Error", "Action failed");
                        } finally {
                            setVerifying(false);
                        }
                    }
                }
            ]
        );
    };

    const openRejectModal = (provider) => {
        setSelectedProvider(provider);
        setRejectReason("");
        setModalVisible(true);
    };

    const openDetailsModal = (provider) => {
        setSelectedProvider(provider);
        setDetailsModalVisible(true);
    };

    const confirmRejection = async () => {
        if (!rejectReason.trim()) {
            Alert.alert("Reason Required", "Please provide a reason for rejection.");
            return;
        }

        try {
            setVerifying(true);
            const response = await axios.patch(
                `${BASE_URL}/admin/providers/${selectedProvider._id}/verify`,
                {
                    status: "rejected",
                    reason: rejectReason,
                    autoDelete: true // As requested: "reject and delete"
                }
            );

            if (response.data.success) {
                Alert.alert("Success", "Provider rejected and deleted.");
                setModalVisible(false);
                fetchPendingProviders();
            }
        } catch (err) {
            Alert.alert("Error", "Action failed");
        } finally {
            setVerifying(false);
        }
    };

    const deleteProvider = async (userId, name) => {
        Alert.alert(
            "Confirm Delete",
            `Are you sure you want to delete ${name}? This action is permanent.`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            const response = await axios.delete(`${BASE_URL}/admin/users/${userId}`);
                            if (response.data.success) {
                                Alert.alert("Deleted", "User has been removed.");
                                fetchPendingProviders();
                            }
                        } catch (err) {
                            Alert.alert("Error", "Delete failed");
                        }
                    }
                }
            ]
        );
    };

    const toggleBlockProvider = async (userId, currentStatus) => {
        try {
            const response = await axios.patch(`${BASE_URL}/admin/users/${userId}/block`, {
                isBlocked: !currentStatus
            });
            if (response.data.success) {
                Alert.alert("Status Updated", `User has been ${!currentStatus ? 'blocked' : 'unblocked'}`);
                fetchPendingProviders();
            }
        } catch (err) {
            Alert.alert("Error", "Update failed");
        }
    };

    const viewDocument = (url) => {
        if (!url) {
            Alert.alert("No Document", "No verification document provided.");
            return;
        }
        const fullUrl = url.startsWith("http") ? url : `${BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
        Linking.openURL(fullUrl).catch(() => Alert.alert("Error", "Cannot open document"));
    };

    const renderItem = ({ item }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View style={styles.userInfo}>
                    <TouchableOpacity onPress={() => openDetailsModal(item)}>
                        <Text style={styles.name}>{item.name}</Text>
                    </TouchableOpacity>
                    <Text style={styles.email}>{item.email}</Text>
                    <View style={styles.badgeRow}>
                        <View style={styles.typeBadge}>
                            <Text style={styles.typeText}>{item.providerProfile?.serviceType || "Provider"}</Text>
                        </View>
                        <TouchableOpacity style={styles.viewDocBtn} onPress={() => openDetailsModal(item)}>
                            <MaterialCommunityIcons name="information-outline" size={14} color="#0066cc" />
                            <Text style={styles.viewDocText}>View Full Details</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            <View style={styles.detailsRow}>
                <Text style={styles.detailText}>📞 {item.phoneNumber || 'N/A'}</Text>
                <Text style={styles.detailText}>🏢 {item.providerProfile?.agencyName || 'Independent'}</Text>
            </View>

            <View style={styles.actionGrid}>
                <TouchableOpacity
                    style={[styles.actionBtn, styles.approveBtn]}
                    onPress={() => approveProvider(item._id)}
                    disabled={verifying}
                >
                    <Text style={styles.actionBtnText}>Approve</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.actionBtn, styles.rejectBtn]}
                    onPress={() => openRejectModal(item)}
                    disabled={verifying}
                >
                    <Text style={styles.actionBtnText}>Reject & Delete</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.actionGrid}>
                <TouchableOpacity
                    style={[styles.actionBtn, styles.blockBtn]}
                    onPress={() => toggleBlockProvider(item._id, item.isBlocked)}
                >
                    <Text style={styles.actionBtnText}>{item.isBlocked ? "Unblock" : "Block"}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.actionBtn, styles.deleteBtnSecondary]}
                    onPress={() => deleteProvider(item._id, item.name)}
                >
                    <Text style={styles.actionBtnText}>Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color="#0066cc" />
                    <Text style={styles.loadingText}>Fetching pending requests...</Text>
                </View>
            ) : (
                <FlatList
                    data={providers}
                    keyExtractor={(item) => item._id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.center}>
                            <MaterialCommunityIcons name="check-circle-outline" size={60} color="#ccc" />
                            <Text style={styles.emptyText}>No pending approvals found</Text>
                        </View>
                    }
                    refreshing={loading}
                    onRefresh={fetchPendingProviders}
                />
            )}

            {/* Reject Modal */}
            <Modal visible={modalVisible} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Reject Provider</Text>
                        <Text style={styles.modalDesc}>Please provide a reason. This will also delete the provider's account.</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Reason (e.g., Invalid License)..."
                            value={rejectReason}
                            onChangeText={setRejectReason}
                            multiline
                        />

                        <View style={styles.modalBtns}>
                            <TouchableOpacity style={[styles.mBtn, styles.mCancel]} onPress={() => setModalVisible(false)}>
                                <Text style={styles.mBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.mBtn, styles.mReject]} onPress={confirmRejection}>
                                <Text style={styles.mBtnText}>Reject & Delete</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Details Modal */}
            <Modal visible={detailsModalVisible} transparent animationType="slide">
                <View style={styles.modalOverlayDetails}>
                    <View style={styles.modalContentFull}>
                        <View style={styles.modalHeaderDetails}>
                            <Text style={styles.modalTitle}>Provider Details</Text>
                            <TouchableOpacity onPress={() => setDetailsModalVisible(false)}>
                                <MaterialCommunityIcons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.detailsScroll}>
                            {selectedProvider && (
                                <>
                                    <View style={styles.detailSection}>
                                        <Text style={styles.detailLabel}>Basic Information</Text>
                                        <DetailRow icon="account" label="Name" value={selectedProvider.name} color="#2980b9" />
                                        <DetailRow icon="email" label="Email" value={selectedProvider.email} color="#2980b9" />
                                        <DetailRow icon="phone" label="Phone" value={selectedProvider.phoneNumber || "N/A"} color="#2980b9" />
                                    </View>

                                    <View style={styles.detailSection}>
                                        <Text style={styles.detailLabel}>Professional Details</Text>
                                        <DetailRow icon="briefcase-outline" label="Service" value={selectedProvider.providerProfile?.serviceType} color="#16a085" />
                                        <DetailRow icon="office-building" label="Agency" value={selectedProvider.providerProfile?.agencyName || "Independent"} color="#16a085" />
                                        <DetailRow icon="certificate" label="License No." value={selectedProvider.providerProfile?.licenseNumber || "N/A"} color="#16a085" />
                                        <DetailRow icon="clock-outline" label="Experience" value={selectedProvider.providerProfile?.experienceYears ? `${selectedProvider.providerProfile.experienceYears} Years` : "N/A"} color="#16a085" />
                                    </View>

                                    <View style={styles.detailSection}>
                                        <Text style={styles.detailLabel}>Business Information</Text>
                                        <DetailRow icon="map-marker" label="Full Address" value={selectedProvider.providerProfile?.fullAddress || "N/A"} color="#8e44ad" />
                                        <DetailRow icon="calendar-clock" label="Operating Hours" value={selectedProvider.providerProfile?.operatingHours || "N/A"} color="#8e44ad" />
                                        <DetailRow icon="web" label="Website" value={selectedProvider.providerProfile?.website || "N/A"} color="#8e44ad" />
                                        {selectedProvider.providerProfile?.aboutUs && (
                                            <View style={styles.aboutBox}>
                                                <Text style={styles.aboutTitle}>About Us</Text>
                                                <Text style={styles.aboutText}>{selectedProvider.providerProfile.aboutUs}</Text>
                                            </View>
                                        )}
                                    </View>

                                    <View style={styles.detailSection}>
                                        <Text style={styles.detailLabel}>Verification Document</Text>
                                        {selectedProvider.providerProfile?.verification?.documentUrl ? (
                                            <View style={styles.docContainer}>
                                                {selectedProvider.providerProfile.verification.documentUrl.toLowerCase().match(/\.(jpg|jpeg|png|gif)$/) ? (
                                                    <Image
                                                        source={{ uri: selectedProvider.providerProfile.verification.documentUrl.startsWith("http") ? selectedProvider.providerProfile.verification.documentUrl : `${BASE_URL}${selectedProvider.providerProfile.verification.documentUrl.startsWith("/") ? "" : "/"}${selectedProvider.providerProfile.verification.documentUrl}` }}
                                                        style={styles.docPreview}
                                                        resizeMode="contain"
                                                    />
                                                ) : (
                                                    <View style={styles.docFileBox}>
                                                        <MaterialCommunityIcons name="file-pdf-box" size={40} color="#e74c3c" />
                                                        <Text style={styles.docFileName}>PDF Document</Text>
                                                    </View>
                                                )}
                                                <TouchableOpacity
                                                    style={styles.viewDocFullBtn}
                                                    onPress={() => viewDocument(selectedProvider.providerProfile?.verification?.documentUrl)}
                                                >
                                                    <Text style={styles.viewDocFullText}>Open Full Document</Text>
                                                </TouchableOpacity>
                                            </View>
                                        ) : (
                                            <Text style={styles.noDocText}>No document uploaded</Text>
                                        )}
                                    </View>
                                </>
                            )}
                        </ScrollView>

                        <View style={styles.detailModalFooter}>
                            <TouchableOpacity
                                style={[styles.detailActionBtn, styles.approveBtn]}
                                onPress={() => {
                                    setDetailsModalVisible(false);
                                    approveProvider(selectedProvider._id);
                                }}
                            >
                                <Text style={styles.detailActionBtnText}>Approve</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.detailActionBtn, styles.rejectBtn]}
                                onPress={() => {
                                    setDetailsModalVisible(false);
                                    openRejectModal(selectedProvider);
                                }}
                            >
                                <Text style={styles.detailActionBtnText}>Reject</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

// Sub-component for Details
const DetailRow = ({ icon, label, value, color }) => (
    <View style={styles.detailsRowItem}>
        <View style={[styles.iconCircle, { backgroundColor: color + "15" }]}>
            <MaterialCommunityIcons name={icon} size={18} color={color} />
        </View>
        <View style={styles.detailsTextCol}>
            <Text style={styles.detailsLabelSmall}>{label}</Text>
            <Text style={styles.detailsValueSmall}>{value || "Not provided"}</Text>
        </View>
    </View>
);

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f4f7f6" },
    listContent: { padding: 16 },
    card: { backgroundColor: "white", borderRadius: 16, padding: 16, marginBottom: 16, elevation: 3, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
    cardHeader: { flexDirection: "row", marginBottom: 12 },
    userInfo: { flex: 1 },
    name: { fontSize: 18, fontWeight: "bold", color: "#2c3e50" },
    email: { fontSize: 14, color: "#7f8c8d", marginBottom: 6 },
    badgeRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    typeBadge: { backgroundColor: "#e8f4fd", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    typeText: { fontSize: 12, color: "#0066cc", fontWeight: "600", textTransform: "capitalize" },
    viewDocBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
    viewDocText: { fontSize: 12, color: "#0066cc", textDecorationLine: "underline" },
    detailsRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 15, paddingVertical: 8, borderTopWidth: 1, borderTopColor: "#f0f0f0" },
    detailText: { fontSize: 13, color: "#34495e" },
    actionGrid: { flexDirection: "row", gap: 10, marginBottom: 10 },
    actionBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: "center" },
    actionBtnText: { color: "white", fontWeight: "bold", fontSize: 14 },
    approveBtn: { backgroundColor: "#27ae60" },
    rejectBtn: { backgroundColor: "#f39c12" },
    blockBtn: { backgroundColor: "#34495e" },
    deleteBtnSecondary: { backgroundColor: "#e74c3c" },
    center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 40 },
    loadingText: { marginTop: 12, color: "#7f8c8d" },
    emptyText: { marginTop: 12, fontSize: 16, color: "#95a5a6", textAlign: "center" },

    modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: 20 },
    modalContent: { backgroundColor: "white", borderRadius: 20, padding: 25 },
    modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
    modalDesc: { fontSize: 14, color: "#666", marginBottom: 20 },
    input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 12, minHeight: 80, textAlignVertical: "top", marginBottom: 20 },
    modalBtns: { flexDirection: "row", gap: 10 },
    mBtn: { flex: 1, padding: 14, borderRadius: 10, alignItems: "center" },
    mCancel: { backgroundColor: "#bdc3c7" },
    mReject: { backgroundColor: "#e74c3c" },
    mBtnText: { color: "white", fontWeight: "bold" },

    // Details Modal specific styles
    modalOverlayDetails: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.6)",
        justifyContent: "flex-end",
    },
    modalContentFull: {
        backgroundColor: "white",
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        height: "90%",
        paddingTop: 15,
    },
    modalHeaderDetails: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: "#f0f0f0",
    },
    detailsScroll: {
        padding: 20,
    },
    detailSection: {
        marginBottom: 25,
    },
    detailLabel: {
        fontSize: 16,
        fontWeight: "bold",
        color: "#2c3e50",
        marginBottom: 12,
        paddingLeft: 5,
        borderLeftWidth: 4,
        borderLeftColor: "#0066cc",
    },
    detailsRowItem: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 12,
        paddingLeft: 5,
    },
    iconCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },
    detailsTextCol: {
        flex: 1,
    },
    detailsLabelSmall: {
        fontSize: 11,
        color: "#7f8c8d",
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    detailsValueSmall: {
        fontSize: 14,
        color: "#2c3e50",
        fontWeight: "500",
    },
    aboutBox: {
        marginTop: 15,
        backgroundColor: "#f9f9f9",
        padding: 15,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#f0f0f0",
    },
    aboutTitle: {
        fontSize: 13,
        fontWeight: "600",
        color: "#34495e",
        marginBottom: 5,
    },
    aboutText: {
        fontSize: 13,
        color: "#7f8c8d",
        lineHeight: 18,
    },
    docContainer: {
        marginTop: 10,
        alignItems: "center",
    },
    docPreview: {
        width: "100%",
        height: 250,
        borderRadius: 12,
        backgroundColor: "#f0f0f0",
    },
    docFileBox: {
        width: "100%",
        padding: 40,
        backgroundColor: "#fef9f9",
        borderRadius: 12,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#fcc",
        borderStyle: "dashed",
    },
    docFileName: {
        marginTop: 10,
        color: "#e74c3c",
        fontWeight: "600",
    },
    viewDocFullBtn: {
        marginTop: 12,
        paddingVertical: 10,
        paddingHorizontal: 20,
        backgroundColor: "#f0f7ff",
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#0066cc20",
    },
    viewDocFullText: {
        color: "#0066cc",
        fontWeight: "600",
        fontSize: 13,
    },
    noDocText: {
        color: "#95a5a6",
        fontStyle: "italic",
    },
    detailModalFooter: {
        flexDirection: "row",
        padding: 20,
        paddingBottom: Platform.OS === "ios" ? 40 : 20,
        borderTopWidth: 1,
        borderTopColor: "#f0f0f0",
        gap: 12,
    },
    detailActionBtn: {
        flex: 1,
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: "center",
    },
    detailActionBtnText: {
        color: "white",
        fontWeight: "bold",
        fontSize: 15,
    },
});
