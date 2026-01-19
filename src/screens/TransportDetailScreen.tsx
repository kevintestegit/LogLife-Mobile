import React, { useState, useEffect, useCallback, useContext, useMemo } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
    Dimensions,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { api } from '../lib/api';
import { useTracking } from '../hooks/useTracking';
import { RootStackParamList } from '../App';
import { SpotifyTheme } from '../config/theme';
import { AuthContext } from '../context/AuthContext';

type RouteProps = RouteProp<RootStackParamList, 'TransportDetail'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'TransportDetail'>;

interface Transport {
    id: string;
    trackingCode: string;
    status: string;
    originName: string;
    originAddress: string;
    destinationName: string;
    destinationAddress: string;
    scheduledPickup: string;
    scheduledDelivery: string;
}

const { width } = Dimensions.get('window');

export const TransportDetailScreen = () => {
    const route = useRoute<RouteProps>();
    const navigation = useNavigation<NavigationProp>();
    const { transportId } = route.params;
    const { user } = useContext(AuthContext);
    const deviceId = useMemo(() => `expo-${user?.id ?? 'unknown'}`, [user]);
    const { isTracking, startTracking, stopTracking } = useTracking(transportId, deviceId);

    const [transport, setTransport] = useState<Transport | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchTransport = useCallback(async () => {
        try {
            setError('');
            const response = await api.get(`/transports/${transportId}`);
            setTransport(response.data);
        } catch (err: any) {
            console.error('Erro ao buscar transporte:', err);
            setError('Erro ao carregar detalhes do transporte');
        } finally {
            setLoading(false);
        }
    }, [transportId]);

    useEffect(() => {
        fetchTransport();
    }, [fetchTransport]);

    const handleToggleTracking = async () => {
        try {
            if (isTracking) {
                await stopTracking();
                Alert.alert('Rastreamento', 'Rastreamento parado');
            } else {
                await startTracking();
                Alert.alert('Rastreamento', 'Rastreamento iniciado');
            }
        } catch (error: any) {
            Alert.alert('Erro', error.message || 'Erro ao alterar rastreamento');
        }
    };

    const handleCustodyEvent = () => {
        navigation.navigate('CustodyEvent', { transportId });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING': return '#FFD700'; // Gold
            case 'IN_TRANSIT': return SpotifyTheme.colors.primary; // Green
            case 'DELIVERED': return '#B3B3B3'; // Grey
            case 'CANCELLED': return SpotifyTheme.colors.error; // Red
            default: return '#B3B3B3';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'PENDING': return 'Pendente';
            case 'IN_TRANSIT': return 'Em Trânsito';
            case 'DELIVERED': return 'Entregue';
            case 'CANCELLED': return 'Cancelado';
            default: return status;
        }
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={SpotifyTheme.colors.primary} />
            </View>
        );
    }

    if (error || !transport) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorText}>{error || 'Transporte não encontrado'}</Text>
                <TouchableOpacity onPress={fetchTransport} style={styles.retryButton}>
                    <Text style={styles.retryText}>Tentar novamente</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            {/* Header / Album Art area */}
            <View style={styles.heroSection}>
                <View style={styles.albumArt}>
                    <Text style={styles.albumArtIcon}>📦</Text>
                </View>
                <Text style={styles.title}>{transport.trackingCode}</Text>
                 <Text style={styles.subtitle}>{getStatusLabel(transport.status)}</Text>
            </View>

             {/* Action Buttons (Like Play/Shuffle) */}
             <View style={styles.controlsSection}>
                <TouchableOpacity
                    style={[styles.playButton, isTracking && styles.pauseButton]}
                    onPress={handleToggleTracking}
                >
                    <Text style={styles.playButtonText}>
                        {isTracking ? 'PAUSE' : 'START RIDE'}
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={handleCustodyEvent}
                >
                    <Text style={styles.secondaryButtonText}>REGISTRAR CUSTÓDIA</Text>
                </TouchableOpacity>
            </View>

             {/* Details List (Like Track List) */}
             <View style={styles.trackList}>
                 <View style={styles.trackItem}>
                     <Text style={styles.trackNumber}>1</Text>
                     <View style={styles.trackInfo}>
                         <Text style={styles.trackTitle}>Origem</Text>
                         <Text style={styles.trackArtist}>{transport.originName}</Text>
                         <Text style={styles.trackAlbum}>{transport.originAddress}</Text>
                     </View>
                 </View>

                 <View style={styles.trackItem}>
                     <Text style={styles.trackNumber}>2</Text>
                     <View style={styles.trackInfo}>
                         <Text style={styles.trackTitle}>Destino</Text>
                         <Text style={styles.trackArtist}>{transport.destinationName}</Text>
                         <Text style={styles.trackAlbum}>{transport.destinationAddress}</Text>
                     </View>
                 </View>

                 <View style={styles.trackItem}>
                     <Text style={styles.trackNumber}>3</Text>
                     <View style={styles.trackInfo}>
                         <Text style={styles.trackTitle}>Horários</Text>
                         <Text style={styles.trackArtist}>Coleta: {new Date(transport.scheduledPickup).toLocaleString('pt-BR')}</Text>
                         <Text style={styles.trackArtist}>Entrega: {new Date(transport.scheduledDelivery).toLocaleString('pt-BR')}</Text>
                     </View>
                 </View>
             </View>
        </ScrollView>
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
    heroSection: {
        alignItems: 'center',
        paddingVertical: SpotifyTheme.spacing.xl,
        paddingHorizontal: SpotifyTheme.spacing.m,
    },
    albumArt: {
        width: 200,
        height: 200,
        backgroundColor: SpotifyTheme.colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SpotifyTheme.spacing.l,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.30,
        shadowRadius: 4.65,
        elevation: 8,
    },
    albumArtIcon: {
        fontSize: 80,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: SpotifyTheme.colors.text,
        marginBottom: SpotifyTheme.spacing.xs,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: SpotifyTheme.colors.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    controlsSection: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: SpotifyTheme.spacing.m,
        marginBottom: SpotifyTheme.spacing.xl,
    },
    playButton: {
        backgroundColor: SpotifyTheme.colors.primary,
        borderRadius: 30,
        paddingVertical: 12,
        paddingHorizontal: 30,
    },
    pauseButton: {
        backgroundColor: SpotifyTheme.colors.error, // Red for pause/stop
    },
    playButtonText: {
        color: SpotifyTheme.colors.black,
        fontWeight: 'bold',
        fontSize: 14,
        letterSpacing: 1,
    },
    secondaryButton: {
        borderColor: SpotifyTheme.colors.textSecondary,
        borderWidth: 1,
        borderRadius: 30,
        paddingVertical: 12,
        paddingHorizontal: 20,
    },
    secondaryButtonText: {
        color: SpotifyTheme.colors.text,
        fontWeight: 'bold',
        fontSize: 12,
        letterSpacing: 1,
    },
    trackList: {
        paddingHorizontal: SpotifyTheme.spacing.m,
    },
    trackItem: {
        flexDirection: 'row',
        alignItems: 'flex-start', // Align top for multi-line
        marginBottom: SpotifyTheme.spacing.l,
    },
    trackNumber: {
        color: SpotifyTheme.colors.textSecondary,
        width: 30,
        fontSize: 16,
        marginTop: 2,
    },
    trackInfo: {
        flex: 1,
    },
    trackTitle: {
        color: SpotifyTheme.colors.text,
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 4,
    },
    trackArtist: {
        color: SpotifyTheme.colors.textSecondary,
        fontSize: 14,
    },
    trackAlbum: {
        color: SpotifyTheme.colors.textSecondary,
        fontSize: 12,
        marginTop: 2,
    },
    errorText: {
        color: SpotifyTheme.colors.error,
        fontSize: 16,
        marginBottom: 16,
    },
    retryButton: {
        backgroundColor: SpotifyTheme.colors.surface,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: SpotifyTheme.borderRadius.l,
    },
    retryText: {
        color: SpotifyTheme.colors.text,
        fontWeight: '600',
    },
});
