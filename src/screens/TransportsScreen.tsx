import React, { useState, useEffect, useContext, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
    Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { api } from '../lib/api';
import { AuthContext } from '../context/AuthContext';
import { RootStackParamList } from '../App';
import { SpotifyTheme } from '../config/theme';

const { width } = Dimensions.get('window');

interface Transport {
    id: string;
    trackingCode: string;
    status: string;
    originName: string;
    destinationName: string;
    scheduledPickup: string;
    priority?: string;
}

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Transports'>;

export const TransportsScreen = () => {
    const navigation = useNavigation<NavigationProp>();
    const { logout } = useContext(AuthContext);
    const [transports, setTransports] = useState<Transport[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState<string | null>(null);

    const fetchTransports = useCallback(async () => {
        try {
            setError('');
            const response = await api.get('/transports');
            const allTransports = response.data?.data || response.data || [];
            setTransports(Array.isArray(allTransports) ? allTransports : []);
        } catch (err: any) {
            console.error('Erro ao buscar transportes:', err);
            setError('Erro ao carregar transportes');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchTransports();
    }, [fetchTransports]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchTransports();
    };

    const handleLogout = async () => {
        await logout();
    };

    const filteredTransports = filter
        ? transports.filter(t => t.status === filter)
        : transports;

    const getStatusConfig = (status: string) => {
        // Using Spotify-ish colors for status
        switch (status) {
            case 'PENDING':
            case 'CREATED':
                return { color: '#FFD700', label: 'Pendente', icon: '⏳' }; // Gold
            case 'IN_TRANSIT':
                return { color: SpotifyTheme.colors.primary, label: 'Em Trânsito', icon: '🚚' }; // Green
            case 'DELIVERED':
                return { color: '#B3B3B3', label: 'Entregue', icon: '✅' }; // Grey
            case 'CANCELLED':
                return { color: SpotifyTheme.colors.error, label: 'Cancelado', icon: '❌' }; // Red
            default:
                return { color: '#B3B3B3', label: status, icon: '📦' };
        }
    };

    const getPriorityBadge = (priority?: string) => {
        if (priority === 'HIGH' || priority === 'URGENT') {
            return { color: SpotifyTheme.colors.error, label: priority === 'URGENT' ? '🔴 URGENTE' : '🟠 ALTA' };
        }
        return null;
    };

    const FilterButton = ({ label, value }: { label: string; value: string | null }) => (
        <TouchableOpacity
            style={[
                styles.filterButton,
                filter === value && styles.filterButtonActive
            ]}
            onPress={() => setFilter(filter === value ? null : value)}
        >
            <Text style={[
                styles.filterButtonText,
                filter === value && styles.filterButtonTextActive
            ]}>{label}</Text>
        </TouchableOpacity>
    );

    const renderItem = ({ item }: { item: Transport }) => {
        const statusConfig = getStatusConfig(item.status);
        const priorityBadge = getPriorityBadge(item.priority);

        return (
            <TouchableOpacity
                style={styles.card}
                onPress={() => navigation.navigate('TransportDetail', { transportId: item.id })}
                activeOpacity={0.7}
            >
                {/* Image Placeholder (Album Art style) */}
                <View style={styles.cardImagePlaceholder}>
                    <Text style={styles.cardImageIcon}>📦</Text>
                </View>

                {/* Content */}
                <View style={styles.cardContent}>
                    <Text style={styles.cardTitle}>{item.trackingCode}</Text>
                    
                    <Text style={styles.cardSubtitle} numberOfLines={1}>
                        {item.originName || 'N/A'} → {item.destinationName || 'N/A'}
                    </Text>

                    <View style={styles.statusRow}>
                        <Text style={[styles.statusText, { color: statusConfig.color }]}>
                            {statusConfig.icon} {statusConfig.label}
                        </Text>
                        {priorityBadge && (
                             <Text style={[styles.priorityText, { color: priorityBadge.color }]}>
                                {priorityBadge.label}
                            </Text>
                        )}
                    </View>
                </View>

                {/* Arrow */}
                <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                 <ActivityIndicator size="large" color={SpotifyTheme.colors.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header (Hidden here if we want pure list, but keeping for context) */}
            
            {/* Filters */}
            <View style={styles.filtersContainer}>
                <FlatList
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    data={[
                        { label: 'Todos', value: null },
                        { label: '⏳ Pendentes', value: 'PENDING' },
                        { label: '🚚 Em Trânsito', value: 'IN_TRANSIT' },
                        { label: '✅ Entregues', value: 'DELIVERED' },
                    ]}
                    keyExtractor={(item) => item.label}
                    renderItem={({ item }) => (
                        <FilterButton label={item.label} value={item.value} />
                    )}
                    contentContainerStyle={styles.filtersList}
                />
            </View>

            {error ? (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity onPress={fetchTransports} style={styles.retryButton}>
                        <Text style={styles.retryText}>Tentar novamente</Text>
                    </TouchableOpacity>
                </View>
            ) : filteredTransports.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyTitle}>Nada por aqui.</Text>
                    <Text style={styles.emptySubtitle}>
                        Nenhum transporte encontrado.
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={filteredTransports}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor={SpotifyTheme.colors.primary}
                            colors={[SpotifyTheme.colors.primary]}
                        />
                    }
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: SpotifyTheme.colors.background,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: SpotifyTheme.colors.background,
    },
    // Filters
    filtersContainer: {
        paddingVertical: SpotifyTheme.spacing.m,
    },
    filtersList: {
        paddingHorizontal: SpotifyTheme.spacing.m,
        gap: 8,
    },
    filterButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: SpotifyTheme.colors.surface,
        borderRadius: 20, // Pill shape
        marginRight: 8,
        borderWidth: 1,
        borderColor: SpotifyTheme.colors.darkGray,
    },
    filterButtonActive: {
        backgroundColor: SpotifyTheme.colors.primary,
        borderColor: SpotifyTheme.colors.primary,
    },
    filterButtonText: {
        color: SpotifyTheme.colors.text,
        fontSize: 14,
        fontWeight: '500',
    },
    filterButtonTextActive: {
        color: SpotifyTheme.colors.black,
        fontWeight: 'bold',
    },
    // List
    list: {
        paddingHorizontal: SpotifyTheme.spacing.m,
        paddingBottom: 40,
    },
    // Card (Spotify Row Style)
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SpotifyTheme.spacing.m,
    },
    cardImagePlaceholder: {
        width: 48,
        height: 48,
        backgroundColor: SpotifyTheme.colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SpotifyTheme.spacing.m,
    },
    cardImageIcon: {
        fontSize: 24,
    },
    cardContent: {
        flex: 1,
        justifyContent: 'center',
    },
    cardTitle: {
        color: SpotifyTheme.colors.text,
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    cardSubtitle: {
        color: SpotifyTheme.colors.textSecondary,
        fontSize: 14,
    },
    statusRow: {
        flexDirection: 'row',
        marginTop: 4,
        alignItems: 'center',
    },
    statusText: {
        fontSize: 12,
        marginRight: 8,
    },
    priorityText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    chevron: {
        color: SpotifyTheme.colors.textSecondary,
        fontSize: 24,
        marginLeft: SpotifyTheme.spacing.s,
    },
    // Error & Empty
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    errorText: {
        color: SpotifyTheme.colors.error,
        marginBottom: 20,
    },
    retryButton: {
        backgroundColor: SpotifyTheme.colors.surface,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: SpotifyTheme.borderRadius.l,
    },
    retryText: {
        color: SpotifyTheme.colors.text,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100,
    },
    emptyTitle: {
        color: SpotifyTheme.colors.text,
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    emptySubtitle: {
        color: SpotifyTheme.colors.textSecondary,
        fontSize: 14,
    },
});