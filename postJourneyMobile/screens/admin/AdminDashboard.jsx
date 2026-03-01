import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  BackHandler,
  Alert,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import axios from "axios";

const BASE_URL =
  Platform.OS === "web"
    ? "http://localhost:5000"
    : "http://10.63.72.99:5000";

// Theme colors matching the app
const COLORS = {
  background: "#eaf6f6",
  card: "#ffffff",
  primary: "#2c6e6a",
  primaryLight: "#d0ecec",
  accent: "#3a9e95",
  text: "#1a3c40",
  textSecondary: "#5f8a87",
  textMuted: "#8fb5b2",
  danger: "#e74c3c",
  dangerLight: "#fdecea",
  warning: "#f0a500",
  warningLight: "#fff8e1",
  success: "#27ae60",
  successLight: "#e8f8f0",
  info: "#2980b9",
  infoLight: "#e8f4fd",
  border: "#d5e8e6",
  shadow: "#2c6e6a",
};

export default function AdminDashboard({ navigation }) {
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const response = await axios.get(`${BASE_URL}/admin/stats`);
      if (response.data.success) {
        setStats(response.data.stats);
        setRecentUsers(response.data.recentUsers || []);
      }
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchStats();
    }, [])
  );

  // Handle hardware back
  useEffect(() => {
    const backAction = () => {
      Alert.alert("Logout", "Are you sure you want to logout?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: () =>
            navigation.reset({ index: 0, routes: [{ name: "LoginScreen" }] }),
        },
      ]);
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [navigation]);

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: () =>
          navigation.reset({ index: 0, routes: [{ name: "LoginScreen" }] }),
      },
    ]);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const d = new Date(dateString);
    const now = new Date();
    const diff = now - d;
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString();
  };

  const getUserTypeIcon = (type) => {
    if (type === "patient") return "account-heart";
    if (type === "service-provider" || type === "service provider")
      return "stethoscope";
    return "shield-account";
  };

  const getUserTypeBadgeColor = (type) => {
    if (type === "patient") return COLORS.info;
    if (type === "service-provider" || type === "service provider")
      return COLORS.accent;
    return COLORS.primary;
  };

  // ========== RENDER ===========

  const StatCard = ({ icon, label, value, color, bgColor, onPress }) => (
    <TouchableOpacity
      style={[styles.statCard, { borderLeftColor: color }]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={[styles.statIconWrap, { backgroundColor: bgColor }]}>
        <MaterialCommunityIcons name={icon} size={22} color={color} />
      </View>
      <Text style={styles.statValue}>{loading ? "—" : value ?? 0}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </TouchableOpacity>
  );

  const QuickAction = ({ icon, label, color, onPress }) => (
    <TouchableOpacity
      style={styles.quickActionCard}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.quickActionIcon, { backgroundColor: color + "18" }]}>
        <MaterialCommunityIcons name={icon} size={28} color={color} />
      </View>
      <Text style={styles.quickActionLabel}>{label}</Text>
      <MaterialCommunityIcons
        name="chevron-right"
        size={18}
        color={COLORS.textMuted}
        style={{ marginTop: 4 }}
      />
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => fetchStats(true)}
          tintColor={COLORS.primary}
          colors={[COLORS.primary]}
        />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.welcomeText}>Welcome Back,</Text>
          <Text style={styles.adminName}>Admin</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <MaterialCommunityIcons
              name="logout"
              size={22}
              color={COLORS.danger}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats */}
      <Text style={styles.sectionTitle}>Overview</Text>
      <View style={styles.statsGrid}>
        <StatCard
          icon="account-group"
          label="Patients"
          value={stats?.totalPatients}
          color={COLORS.info}
          bgColor={COLORS.infoLight}
          onPress={() => navigation.navigate("AdminUsersScreen")}
        />
        <StatCard
          icon="hospital-building"
          label="Providers"
          value={stats?.totalProviders}
          color={COLORS.accent}
          bgColor={COLORS.primaryLight}
          onPress={() => navigation.navigate("ManageProviders")}
        />
        <StatCard
          icon="doctor"
          label="Doctors"
          value={stats?.totalDoctors}
          color={COLORS.primary}
          bgColor={COLORS.primaryLight}
          onPress={() => navigation.navigate("ManageDoctors")}
        />
        <StatCard
          icon="clock-alert-outline"
          label="Pending"
          value={stats?.pendingVerifications}
          color={COLORS.warning}
          bgColor={COLORS.warningLight}
          onPress={() => navigation.navigate("AdminPendingApprovalsScreen")}
        />
        <StatCard
          icon="package-variant-closed"
          label="Bookings"
          value={stats?.totalBookings}
          color={COLORS.success}
          bgColor={COLORS.successLight}
          onPress={() => navigation.navigate("AdminBookingsScreen")}
        />
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionsGrid}>
        <QuickAction
          icon="account-multiple"
          label="Manage Patients"
          color={COLORS.info}
          onPress={() => navigation.navigate("AdminUsersScreen")}
        />
        <QuickAction
          icon="stethoscope"
          label="Service Providers"
          color={COLORS.accent}
          onPress={() => navigation.navigate("ManageProviders")}
        />
        <QuickAction
          icon="doctor"
          label="Manage Doctors"
          color={COLORS.primary}
          onPress={() => navigation.navigate("ManageDoctors")}
        />
      </View>

      {/* Recent Activity */}
      <Text style={styles.sectionTitle}>Recent Registrations</Text>
      <View style={styles.recentCard}>
        {loading ? (
          <ActivityIndicator
            size="small"
            color={COLORS.primary}
            style={{ padding: 30 }}
          />
        ) : recentUsers.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons
              name="account-off-outline"
              size={40}
              color={COLORS.textMuted}
            />
            <Text style={styles.emptyText}>No users yet</Text>
          </View>
        ) : (
          recentUsers.map((user, index) => (
            <TouchableOpacity
              key={user._id}
              style={[
                styles.recentItem,
                index < recentUsers.length - 1 && styles.recentItemBorder,
              ]}
              onPress={() =>
                navigation.navigate("AdminUserDetailsScreen", {
                  userId: user._id,
                  userType: user.userType,
                })
              }
              activeOpacity={0.6}
            >
              <View
                style={[
                  styles.userAvatar,
                  {
                    backgroundColor:
                      getUserTypeBadgeColor(user.userType) + "20",
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name={getUserTypeIcon(user.userType)}
                  size={20}
                  color={getUserTypeBadgeColor(user.userType)}
                />
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userEmail}>{user.email}</Text>
              </View>
              <View style={styles.userMeta}>
                <Text style={styles.userTime}>
                  {formatDate(user.createdAt)}
                </Text>
                <View
                  style={[
                    styles.typeBadge,
                    {
                      backgroundColor:
                        getUserTypeBadgeColor(user.userType) + "18",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.typeBadgeText,
                      { color: getUserTypeBadgeColor(user.userType) },
                    ]}
                  >
                    {user.userType === "service-provider" ||
                      user.userType === "service provider"
                      ? "Provider"
                      : user.userType === "patient"
                        ? "Patient"
                        : "Admin"}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "ios" ? 60 : 50,
    paddingBottom: 30,
  },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 28,
  },
  headerLeft: {},
  welcomeText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  adminName: {
    fontSize: 26,
    fontWeight: "800",
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoutButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.dangerLight,
    justifyContent: "center",
    alignItems: "center",
  },

  // Section
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 14,
    marginTop: 6,
  },

  // Stats
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 26,
  },
  statCard: {
    width: "47%",
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  statIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.text,
    letterSpacing: -1,
  },
  statLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: "500",
    marginTop: 2,
  },

  // Quick Actions
  actionsGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 26,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  quickActionIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  quickActionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.text,
    textAlign: "center",
  },

  // Recent Activity
  recentCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  recentItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  recentItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  userAvatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.text,
  },
  userEmail: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  userMeta: {
    alignItems: "flex-end",
  },
  userTime: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  emptyState: {
    padding: 40,
    alignItems: "center",
  },
  emptyText: {
    marginTop: 8,
    color: COLORS.textMuted,
    fontSize: 14,
  },
});
