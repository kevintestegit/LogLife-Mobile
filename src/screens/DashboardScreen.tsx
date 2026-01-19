import React, { useContext, useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AuthContext } from '../context/AuthContext';
import { api } from '../lib/api';
import { SpotifyTheme } from '../config/theme';

const { width } = Dimensions.get('window');

interface DashboardStats {
    inTransit: number;
    completed: number;
    pending: number;
    alerts: number;
}

export const DashboardScreen = () => {
    const navigation = useNavigation<any>();
    const { user, logout } = useContext(AuthContext);
    const [stats, setStats] = useState<DashboardStats>({
        inTransit: 0,
        completed: 0,
        pending: 0,
        alerts: 0,
    });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const response = await api.get('/transports');
            const transportsList = response.data?.data || response.data || [];
            const data = Array.isArray(transportsList) ? transportsList : [];

            setStats({
                inTransit: data.filter((t: any) => t.status === 'IN_TRANSIT').length,
                completed: data.filter((t: any) => t.status === 'DELIVERED').length,
                pending: data.filter((t: any) => t.status === 'CREATED' || t.status === 'PENDING').length,
                alerts: data.filter((t: any) => t.hasAlert).length,
            });
        } catch (err) {
            console.error('Error loading stats:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadStats();
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 18) return 'Good afternoon';
        return 'Good evening';
    };

    // Small Card for Top Grid (Like Spotify's "Good Morning" section)
    const StatCard = ({
        title,
        value,
        icon,
        onPress
    }: {
        title: string;
        value: number;
        icon: string;
        onPress?: () => void;
    }) => (
        <TouchableOpacity
            style={styles.statCard}
            onPress={onPress}
            activeOpacity={0.7}
        >
             <View style={styles.statIconContainer}>
                <Text style={styles.statIcon}>{icon}</Text>
            </View>
            <View style={styles.statTextContainer}>
                <Text style={styles.statTitle}>{title}</Text>
                <Text style={styles.statValue}>{value}</Text>
            </View>
        </TouchableOpacity>
    );

    // Large Card for Sections (Like "Made for you")
    const QuickAction = ({
        icon,
        title,
        subtitle,
        onPress,
    }: {
        icon: string;
        title: string;
        subtitle: string;
        onPress: () => void;
    }) => (
        <TouchableOpacity style={styles.actionCard} onPress={onPress} activeOpacity={0.7}>
            <View style={styles.actionIconContainer}>
                <Text style={styles.actionIcon}>{icon}</Text>
            </View>
            <Text style={styles.actionTitle} numberOfLines={1}>{title}</Text>
            <Text style={styles.actionSubtitle} numberOfLines={2}>{subtitle}</Text>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={SpotifyTheme.colors.primary} />
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor={SpotifyTheme.colors.primary}
                    colors={[SpotifyTheme.colors.primary]}
                />
            }
            showsVerticalScrollIndicator={false}
        >
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.greeting}>{getGreeting()}</Text>
                <View style={styles.headerIcons}>
                    <TouchableOpacity onPress={logout} style={styles.iconButton}>
                         {/* Logout Icon */}
                        <Text style={styles.headerIcon}>⎋</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Top Grid (Stats) */}
            <View style={styles.statsGrid}>
                <StatCard
                    title="Em Trânsito"
                    value={stats.inTransit}
                    icon="🚚"
                    onPress={() => navigation.navigate('Transports')}
                />
                <StatCard
                    title="Pendentes"
                    value={stats.pending}
                    icon="⏳"
                    onPress={() => navigation.navigate('Transports')}
                />
                <StatCard
                    title="Entregues"
                    value={stats.completed}
                    icon="✅"
                />
                <StatCard
                    title="Alertas"
                    value={stats.alerts}
                    icon="⚠️"
                />
            </View>

            {/* Section: Ações Rápidas */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Ações Rápidas</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                    <QuickAction
                        icon="📦"
                        title="Ver Transportes"
                        subtitle="Gerenciar todas as entregas"
                        onPress={() => navigation.navigate('Transports')}
                    />
                    <QuickAction
                         icon="🚀"
                        title="Iniciar Entrega"
                        subtitle="Selecione um transporte pendente"
                        onPress={() => navigation.navigate('Transports')}
                    />
                     <QuickAction
                        icon="📍"
                        title="Entregas Ativas"
                        subtitle="Ver rotas em andamento"
                        onPress={() => navigation.navigate('Transports')}
                    />
                </ScrollView>
            </View>

            {/* Section: Your Activity */}
             <View style={styles.section}>
                <Text style={styles.sectionTitle}>Sua Atividade</Text>
                <View style={styles.listContainer}>
                     <TouchableOpacity style={styles.listItem} onPress={() => navigation.navigate('Transports')}>
                        <View style={styles.listIconContainer}>
                             <Text style={styles.listIcon}>📊</Text>
                        </View>
                        <View style={styles.listContent}>
                             <Text style={styles.listTitle}>Histórico Completo</Text>
                             <Text style={styles.listSubtitle}>Visualize todas as suas entregas passadas</Text>
                        </View>
                     </TouchableOpacity>
                </View>
            </View>

            <View style={{ height: 80 }} />
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: SpotifyTheme.colors.background,
        paddingTop: 40, 
    },
    contentContainer: {
        paddingBottom: 20,
        paddingHorizontal: SpotifyTheme.spacing.m,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: SpotifyTheme.colors.background,
    },
    // Header
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SpotifyTheme.spacing.l,
        marginTop: SpotifyTheme.spacing.m,
    },
    greeting: {
        ...SpotifyTheme.typography.h1,
    },
    headerIcons: {
        flexDirection: 'row',
    },
    iconButton: {
        marginLeft: SpotifyTheme.spacing.m,
    },
    headerIcon: {
        fontSize: 24,
        color: SpotifyTheme.colors.text,
    },
    // Stats Grid
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: SpotifyTheme.spacing.xl,
    },
    statCard: {
        width: '48%', // Two columns with gap
        backgroundColor: SpotifyTheme.colors.surface,
        borderRadius: SpotifyTheme.borderRadius.s,
        marginBottom: SpotifyTheme.spacing.s,
        flexDirection: 'row',
        alignItems: 'center',
        overflow: 'hidden',
        height: 56, // Fixed height like Spotify's top cards
    },
    statIconContainer: {
        width: 56, // Square aspect
        height: '100%',
        backgroundColor: SpotifyTheme.colors.darkGray,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statIcon: {
        fontSize: 24,
    },
    statTextContainer: {
        flex: 1,
        paddingHorizontal: SpotifyTheme.spacing.s,
        justifyContent: 'center',
    },
    statTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        color: SpotifyTheme.colors.text,
    },
    statValue: {
        fontSize: 12,
        color: SpotifyTheme.colors.textSecondary,
    },
    // Sections
    section: {
        marginBottom: SpotifyTheme.spacing.xl,
    },
    sectionTitle: {
        ...SpotifyTheme.typography.h2,
        marginBottom: SpotifyTheme.spacing.m,
    },
    horizontalScroll: {
        marginHorizontal: -SpotifyTheme.spacing.m, // negative margin to allow scroll to edge
        paddingHorizontal: SpotifyTheme.spacing.m,
    },
    actionCard: {
        width: 140,
        marginRight: SpotifyTheme.spacing.m,
        backgroundColor: SpotifyTheme.colors.surface,
        padding: SpotifyTheme.spacing.m,
        borderRadius: SpotifyTheme.borderRadius.m,
    },
    actionIconContainer: {
        width: '100%',
        aspectRatio: 1,
        backgroundColor: SpotifyTheme.colors.darkGray,
        marginBottom: SpotifyTheme.spacing.s,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: SpotifyTheme.borderRadius.s,
         elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.5,
        shadowRadius: 4,
    },
    actionIcon: {
        fontSize: 40,
    },
    actionTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: SpotifyTheme.colors.text,
        marginTop: SpotifyTheme.spacing.xs,
    },
    actionSubtitle: {
        fontSize: 12,
        color: SpotifyTheme.colors.textSecondary,
        marginTop: SpotifyTheme.spacing.xs,
    },
    // List Items
    listContainer: {
        backgroundColor: SpotifyTheme.colors.background,
    },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SpotifyTheme.spacing.m,
    },
    listIconContainer: {
        width: 48,
        height: 48,
        backgroundColor: SpotifyTheme.colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
         borderRadius: SpotifyTheme.borderRadius.s,
    },
    listIcon: {
        fontSize: 24,
    },
    listContent: {
        marginLeft: SpotifyTheme.spacing.m,
        flex: 1,
    },
    listTitle: {
        fontSize: 16,
        color: SpotifyTheme.colors.text,
        fontWeight: '500',
    },
    listSubtitle: {
        fontSize: 14,
        color: SpotifyTheme.colors.textSecondary,
    },
});