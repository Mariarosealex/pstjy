import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ImageBackground,
    ScrollView,
} from 'react-native';
import ConsultDoctor from './ConsultDoctor';
import MyConsultations from './MyConsultations';
import PatientDocuments from './PatientDocuments';
import PatientPaymentHistory from './PatientPaymentHistory';
import { useAuth } from '../context/AuthContext';

export default function PatientConsultations({ navigation, route }) {
    const [activeTab, setActiveTab] = useState('book'); // 'book', 'my', 'records', 'payments'
    const { user } = useAuth();

    const tabs = [
        { key: 'book', label: 'Book', icon: '🩺' },
        { key: 'my', label: 'My Consultations', icon: '📋' },
        { key: 'records', label: 'Records', icon: '📁' },
        { key: 'payments', label: 'Payments', icon: '💳' },
    ];

    // Build route params for PatientDocuments and PatientPaymentHistory
    const userId = user?.userId || route?.params?.userId;
    const userName = user?.name || route?.params?.userName;

    const documentsRoute = { params: { userId, userName } };
    const paymentsRoute = { params: { userId } };

    return (
        <ImageBackground
            source={require("../assets/pjlogo_bg.png")}
            style={styles.bg}
            resizeMode="cover"
        >
            <View style={styles.overlay}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Text style={styles.backButtonText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Consultations</Text>
                </View>

                {/* Tab Buttons */}
                <View style={styles.tabContainer}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScroll}>
                        {tabs.map((tab) => (
                            <TouchableOpacity
                                key={tab.key}
                                style={[styles.tab, activeTab === tab.key && styles.tabActive]}
                                onPress={() => setActiveTab(tab.key)}
                            >
                                <Text style={styles.tabIcon}>{tab.icon}</Text>
                                <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                                    {tab.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Tab Content */}
                <View style={styles.content}>
                    {activeTab === 'book' && (
                        <ConsultDoctor navigation={navigation} route={route} embedded={true} />
                    )}
                    {activeTab === 'my' && (
                        <MyConsultations navigation={navigation} route={route} embedded={true} />
                    )}
                    {activeTab === 'records' && (
                        <PatientDocuments navigation={navigation} route={documentsRoute} embedded={true} />
                    )}
                    {activeTab === 'payments' && (
                        <PatientPaymentHistory navigation={navigation} route={paymentsRoute} embedded={true} />
                    )}
                </View>
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    bg: { flex: 1 },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(245, 250, 255, 0.75)'
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 50,
        paddingBottom: 15,
        paddingHorizontal: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        elevation: 4,
    },
    backButton: {
        marginRight: 15,
    },
    backButtonText: {
        fontSize: 16,
        color: '#1E88E5',
        fontWeight: '600',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#2C3E50',
    },
    tabContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        paddingVertical: 10,
        paddingHorizontal: 10,
        elevation: 2,
    },
    tabScroll: {
        flexDirection: 'row',
        gap: 8,
        paddingHorizontal: 5,
    },
    tab: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: '#F0F4F8',
        borderWidth: 2,
        borderColor: 'transparent',
        gap: 6,
    },
    tabActive: {
        backgroundColor: '#1E88E5',
        borderColor: '#1565C0',
    },
    tabIcon: {
        fontSize: 14,
    },
    tabText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#64748b',
    },
    tabTextActive: {
        color: '#fff',
    },
    content: {
        flex: 1,
    },
});
