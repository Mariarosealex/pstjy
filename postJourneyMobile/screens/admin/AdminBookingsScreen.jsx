import React, { useEffect, useState, useCallback } from "react";
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    Platform,
    RefreshControl,
    Modal,
    ScrollView,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import axios from "axios";

const BASE_URL =
    Platform.OS === "web"
        ? "http://localhost:5000"
        : "http://10.63.72.99:5000";

const COLORS = {
    background: "#eaf6f6",
    card: "#ffffff",
    primary: "#2c6e6a",
    text: "#1a3c40",
    textSecondary: "#5f8a87",
    textMuted: "#8fb5b2",
    border: "#d5e8e6",
    shadow: "#2c6e6a",
};

const STATUS_CONFIG = {
    pending: { color: "#f0a500", bg: "#fff8e1", icon: "clock-outline", label: "Pending" },
    confirmed: { color: "#2980b9", bg: "#e8f4fd", icon: "check-circle-outline", label: "Confirmed" },
    "in-progress": { color: "#8e44ad", bg: "#f3e8fd", icon: "progress-clock", label: "In Progress" },
    completed: { color: "#27ae60", bg: "#e8f8f0", icon: "check-all", label: "Completed" },
    cancelled: { color: "#e74c3c", bg: "#fdecea", icon: "close-circle-outline", label: "Cancelled" },
};

const PAYMENT_CONFIG = {
    pending: { color: "#f0a500", label: "Payment Pending" },
    paid: { color: "#27ae60", label: "Paid" },
    refunded: { color: "#e74c3c", label: "Refunded" },
};

export default function AdminBookingsScreen() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState("all");
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);

    const fetchBookings = async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        try {
            const response = await axios.get(`${BASE_URL}/admin/bookings`);
            if (response.data.success) {
                setBookings(response.data.bookings || []);
            }
        } catch (err) {
            console.error("Failed to fetch bookings:", err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchBookings();
        }, [])
    );

    const filteredBookings =
        filter === "all"
            ? bookings
            : bookings.filter((b) => b.status === filter);

    const formatDate = (d) => {
        if (!d) return "—";
        return new Date(d).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const formatCurrency = (amount) => {
        if (!amount && amount !== 0) return "—";
        return `₹${amount.toLocaleString("en-IN")}`;
    };

    const filters = [
        { key: "all", label: "All" },
        { key: "pending", label: "Pending" },
        { key: "confirmed", label: "Confirmed" },
        { key: "in-progress", label: "Active" },
        { key: "completed", label: "Done" },
        { key: "cancelled", label: "Cancelled" },
    ];

    const renderBooking = ({ item }) => {
        const statusConf = STATUS_CONFIG[item.status] || STATUS_CONFIG.pending;
        const paymentConf = PAYMENT_CONFIG[item.paymentStatus] || PAYMENT_CONFIG.pending;

        return (
            <TouchableOpacity
                style={styles.card}
                activeOpacity={0.7}
                onPress={() => { setSelectedBooking(item); setModalVisible(true); }}
            >
                {/* Header row */}
                <View style={styles.cardHeader}>
                    <View style={styles.equipmentRow}>
                        <MaterialCommunityIcons
                            name="medical-bag"
                            size={18}
                            color={COLORS.primary}
                        />
                        <Text style={styles.equipmentName} numberOfLines={1}>
                            {item.equipmentName || item.equipmentId?.equipmentName || "Equipment"}
                        </Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: statusConf.bg }]}>
                        <MaterialCommunityIcons
                            name={statusConf.icon}
                            size={13}
                            color={statusConf.color}
                        />
                        <Text style={[styles.statusText, { color: statusConf.color }]}>
                            {statusConf.label}
                        </Text>
                    </View>
                </View>

                {/* People */}
                <View style={styles.peopleSection}>
                    <View style={styles.personRow}>
                        <MaterialCommunityIcons
                            name="account-heart"
                            size={15}
                            color={COLORS.textSecondary}
                        />
                        <Text style={styles.personLabel}>Patient:</Text>
                        <Text style={styles.personName}>
                            {item.patientName || item.patientId?.name || "—"}
                        </Text>
                    </View>
                    <View style={styles.personRow}>
                        <MaterialCommunityIcons
                            name="stethoscope"
                            size={15}
                            color={COLORS.textSecondary}
                        />
                        <Text style={styles.personLabel}>Provider:</Text>
                        <Text style={styles.personName}>
                            {item.providerName || item.providerId?.name || "—"}
                        </Text>
                    </View>
                </View>

                {/* Details grid */}
                <View style={styles.detailsGrid}>
                    <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Dates</Text>
                        <Text style={styles.detailValue}>
                            {formatDate(item.startDate)} — {formatDate(item.endDate)}
                        </Text>
                    </View>
                    <View style={styles.detailRow}>
                        <View style={styles.detailItem}>
                            <Text style={styles.detailLabel}>Days</Text>
                            <Text style={styles.detailValue}>{item.totalDays || "—"}</Text>
                        </View>
                        <View style={styles.detailItem}>
                            <Text style={styles.detailLabel}>Qty</Text>
                            <Text style={styles.detailValue}>{item.quantity || 1}</Text>
                        </View>
                        <View style={styles.detailItem}>
                            <Text style={styles.detailLabel}>Total</Text>
                            <Text style={[styles.detailValue, { fontWeight: "700", color: COLORS.primary }]}>
                                {formatCurrency(item.totalAmount)}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Footer */}
                <View style={styles.cardFooter}>
                    <View style={[styles.paymentBadge, { borderColor: paymentConf.color + "40" }]}>
                        <Text style={[styles.paymentText, { color: paymentConf.color }]}>
                            {paymentConf.label}
                        </Text>
                    </View>
                    <Text style={styles.dateCreated}>
                        {formatDate(item.createdAt)}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.loadingText}>Loading bookings...</Text>
            </View>
        );
    }

    const DetailRow = ({ icon, label, value }) => (
        <View style={styles.modalDetailRow}>
            <MaterialCommunityIcons name={icon} size={16} color={COLORS.textSecondary} />
            <Text style={styles.modalDetailLabel}>{label}</Text>
            <Text style={styles.modalDetailValue}>{value || "—"}</Text>
        </View>
    );

    const renderDetailModal = () => {
        if (!selectedBooking) return null;
        const b = selectedBooking;
        const statusConf = STATUS_CONFIG[b.status] || STATUS_CONFIG.pending;
        const paymentConf = PAYMENT_CONFIG[b.paymentStatus] || PAYMENT_CONFIG.pending;

        return (
            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        {/* Modal Header */}
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Booking Details</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <MaterialCommunityIcons name="close" size={24} color={COLORS.text} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
                            {/* Equipment & Status */}
                            <View style={styles.modalSection}>
                                <Text style={styles.modalSectionTitle}>Equipment</Text>
                                <View style={styles.modalCard}>
                                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                                        <Text style={styles.modalEquipName}>
                                            {b.equipmentName || b.equipmentId?.equipmentName || "Equipment"}
                                        </Text>
                                        <View style={[styles.statusBadge, { backgroundColor: statusConf.bg }]}>
                                            <MaterialCommunityIcons name={statusConf.icon} size={13} color={statusConf.color} />
                                            <Text style={[styles.statusText, { color: statusConf.color }]}>{statusConf.label}</Text>
                                        </View>
                                    </View>
                                </View>
                            </View>

                            {/* People */}
                            <View style={styles.modalSection}>
                                <Text style={styles.modalSectionTitle}>People</Text>
                                <View style={styles.modalCard}>
                                    <DetailRow icon="account-heart" label="Patient" value={b.patientName || b.patientId?.name} />
                                    <DetailRow icon="email-outline" label="Patient Email" value={b.patientId?.email} />
                                    <DetailRow icon="stethoscope" label="Provider" value={b.providerName || b.providerId?.name} />
                                </View>
                            </View>

                            {/* Rental Period */}
                            <View style={styles.modalSection}>
                                <Text style={styles.modalSectionTitle}>Rental Period</Text>
                                <View style={styles.modalCard}>
                                    <DetailRow icon="calendar-start" label="Start Date" value={formatDate(b.startDate)} />
                                    <DetailRow icon="calendar-end" label="End Date" value={formatDate(b.endDate)} />
                                    <DetailRow icon="calendar-range" label="Total Days" value={`${b.totalDays || 0} days`} />
                                </View>
                            </View>

                            {/* Pricing */}
                            <View style={styles.modalSection}>
                                <Text style={styles.modalSectionTitle}>Pricing</Text>
                                <View style={styles.modalCard}>
                                    <DetailRow icon="currency-inr" label="Price/Day" value={formatCurrency(b.pricePerDay)} />
                                    <DetailRow icon="counter" label="Quantity" value={`${b.quantity || 1}`} />
                                    <DetailRow icon="cash-multiple" label="Total Amount" value={formatCurrency(b.totalAmount)} />
                                    <View style={{ flexDirection: "row", alignItems: "center", marginTop: 6, gap: 6 }}>
                                        <MaterialCommunityIcons name="credit-card-outline" size={16} color={paymentConf.color} />
                                        <Text style={[styles.modalDetailLabel, { color: paymentConf.color, fontWeight: "700" }]}>{paymentConf.label}</Text>
                                    </View>
                                </View>
                            </View>

                            {/* Delivery */}
                            <View style={styles.modalSection}>
                                <Text style={styles.modalSectionTitle}>Delivery</Text>
                                <View style={styles.modalCard}>
                                    <DetailRow icon="map-marker" label="Address" value={b.deliveryAddress} />
                                    <DetailRow icon="phone" label="Contact" value={b.contactPhone} />
                                </View>
                            </View>

                            {/* Notes */}
                            {b.notes ? (
                                <View style={styles.modalSection}>
                                    <Text style={styles.modalSectionTitle}>Notes</Text>
                                    <View style={styles.modalCard}>
                                        <Text style={styles.modalNotes}>{b.notes}</Text>
                                    </View>
                                </View>
                            ) : null}

                            {/* Cancellation */}
                            {b.status === "cancelled" && (
                                <View style={styles.modalSection}>
                                    <Text style={styles.modalSectionTitle}>Cancellation</Text>
                                    <View style={[styles.modalCard, { borderLeftWidth: 3, borderLeftColor: "#e74c3c" }]}>
                                        <DetailRow icon="account-cancel" label="Cancelled By" value={b.cancelledBy || "—"} />
                                        <DetailRow icon="text-box-outline" label="Reason" value={b.cancellationReason || "No reason"} />
                                    </View>
                                </View>
                            )}

                            {/* Review */}
                            <View style={styles.modalSection}>
                                <Text style={styles.modalSectionTitle}>Review</Text>
                                <View style={styles.modalCard}>
                                    {b.hasReview && b.review ? (
                                        <>
                                            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 }}>
                                                <Text style={{ color: "#FFC107", fontSize: 18, fontWeight: "700" }}>
                                                    {"★".repeat(b.review.rating || 0)}{"☆".repeat(5 - (b.review.rating || 0))}
                                                </Text>
                                                <Text style={{ fontSize: 16, fontWeight: "700", color: COLORS.text }}>
                                                    {b.review.rating}/5
                                                </Text>
                                            </View>
                                            {b.review.comment ? (
                                                <Text style={{ fontSize: 13, color: COLORS.textSecondary, fontStyle: "italic", marginBottom: 6 }}>
                                                    "{b.review.comment}"
                                                </Text>
                                            ) : null}
                                            {b.review.reviewDate ? (
                                                <Text style={{ fontSize: 11, color: COLORS.textMuted }}>
                                                    Reviewed on {formatDate(b.review.reviewDate)}
                                                </Text>
                                            ) : null}
                                        </>
                                    ) : (
                                        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                                            <MaterialCommunityIcons name="star-off-outline" size={18} color={COLORS.textMuted} />
                                            <Text style={{ fontSize: 13, color: COLORS.textMuted }}>No review yet</Text>
                                        </View>
                                    )}
                                </View>
                            </View>

                            {/* Timestamps */}
                            <View style={styles.modalSection}>
                                <Text style={styles.modalSectionTitle}>Timestamps</Text>
                                <View style={styles.modalCard}>
                                    <DetailRow icon="clock-plus-outline" label="Created" value={formatDate(b.createdAt)} />
                                    <DetailRow icon="clock-edit-outline" label="Updated" value={formatDate(b.updatedAt)} />
                                </View>
                            </View>

                            {/* Booking ID */}
                            <View style={{ alignItems: "center", marginTop: 8 }}>
                                <Text style={{ fontSize: 10, color: COLORS.textMuted }}>Booking ID: {b._id}</Text>
                            </View>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        );
    };

    return (
        <View style={styles.container}>
            {renderDetailModal()}

            {/* Filters */}
            <FlatList
                horizontal
                data={filters}
                keyExtractor={(item) => item.key}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterRow}
                renderItem={({ item: f }) => (
                    <TouchableOpacity
                        style={[
                            styles.filterChip,
                            filter === f.key && styles.filterChipActive,
                        ]}
                        onPress={() => setFilter(f.key)}
                    >
                        <Text
                            style={[
                                styles.filterText,
                                filter === f.key && styles.filterTextActive,
                            ]}
                        >
                            {f.label}
                        </Text>
                    </TouchableOpacity>
                )}
            />

            {/* Bookings list */}
            <FlatList
                data={filteredBookings}
                keyExtractor={(item) => item._id}
                renderItem={renderBooking}
                contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => fetchBookings(true)}
                        tintColor={COLORS.primary}
                        colors={[COLORS.primary]}
                    />
                }
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <MaterialCommunityIcons
                            name="package-variant"
                            size={48}
                            color={COLORS.textMuted}
                        />
                        <Text style={styles.emptyTitle}>No bookings found</Text>
                        <Text style={styles.emptySubtitle}>
                            {filter !== "all"
                                ? `No ${filter} bookings`
                                : "Bookings will appear here"}
                        </Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    center: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.background,
    },
    loadingText: {
        marginTop: 10,
        color: COLORS.textSecondary,
    },

    // Filters
    filterRow: {
        paddingHorizontal: 16,
        paddingVertical: 14,
        gap: 8,
    },
    filterChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: COLORS.card,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    filterChipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    filterText: {
        fontSize: 13,
        fontWeight: "600",
        color: COLORS.textSecondary,
    },
    filterTextActive: {
        color: "#fff",
    },

    // Card
    card: {
        backgroundColor: COLORS.card,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    equipmentRow: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
        gap: 8,
    },
    equipmentName: {
        fontSize: 16,
        fontWeight: "700",
        color: COLORS.text,
        flex: 1,
    },
    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
    },
    statusText: {
        fontSize: 11,
        fontWeight: "700",
        textTransform: "uppercase",
        letterSpacing: 0.3,
    },

    // People
    peopleSection: {
        gap: 6,
        marginBottom: 12,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    personRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    personLabel: {
        fontSize: 12,
        color: COLORS.textMuted,
        width: 55,
    },
    personName: {
        fontSize: 13,
        fontWeight: "600",
        color: COLORS.text,
    },

    // Details
    detailsGrid: {
        gap: 8,
        marginBottom: 12,
    },
    detailRow: {
        flexDirection: "row",
        gap: 16,
    },
    detailItem: {},
    detailLabel: {
        fontSize: 10,
        fontWeight: "600",
        color: COLORS.textMuted,
        textTransform: "uppercase",
        letterSpacing: 0.5,
        marginBottom: 2,
    },
    detailValue: {
        fontSize: 13,
        fontWeight: "500",
        color: COLORS.text,
    },

    // Footer
    cardFooter: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    paymentBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
    },
    paymentText: {
        fontSize: 11,
        fontWeight: "600",
    },
    dateCreated: {
        fontSize: 11,
        color: COLORS.textMuted,
    },

    // Empty
    emptyState: {
        alignItems: "center",
        paddingTop: 60,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: COLORS.text,
        marginTop: 12,
    },
    emptySubtitle: {
        fontSize: 13,
        color: COLORS.textMuted,
        marginTop: 4,
    },

    // Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "flex-end",
    },
    modalContainer: {
        backgroundColor: COLORS.background,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: "90%",
        paddingBottom: 20,
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: COLORS.text,
    },
    modalSection: {
        paddingHorizontal: 20,
        marginTop: 16,
    },
    modalSectionTitle: {
        fontSize: 12,
        fontWeight: "700",
        color: COLORS.textMuted,
        textTransform: "uppercase",
        letterSpacing: 0.8,
        marginBottom: 8,
    },
    modalCard: {
        backgroundColor: COLORS.card,
        borderRadius: 12,
        padding: 14,
    },
    modalEquipName: {
        fontSize: 17,
        fontWeight: "700",
        color: COLORS.text,
        flex: 1,
        marginRight: 10,
    },
    modalDetailRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingVertical: 5,
    },
    modalDetailLabel: {
        fontSize: 13,
        color: COLORS.textSecondary,
        width: 100,
    },
    modalDetailValue: {
        fontSize: 13,
        fontWeight: "600",
        color: COLORS.text,
        flex: 1,
    },
    modalNotes: {
        fontSize: 13,
        color: COLORS.text,
        lineHeight: 20,
    },
});
