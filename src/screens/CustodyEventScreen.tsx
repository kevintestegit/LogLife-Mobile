import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
    ScrollView,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import * as Location from 'expo-location';
import { api } from '../lib/api';
import { RootStackParamList } from '../App';

type RouteProps = RouteProp<RootStackParamList, 'CustodyEvent'>;

type CustodyEventType = 'PICKUP' | 'HANDOFF' | 'DROPOFF';

export const CustodyEventScreen = () => {
    const route = useRoute<RouteProps>();
    const navigation = useNavigation();
    const { transportId } = route.params;

    const [selectedType, setSelectedType] = useState<CustodyEventType | null>(null);
    const [observations, setObservations] = useState('');
    const [loading, setLoading] = useState(false);

    const eventTypes: { type: CustodyEventType; label: string; icon: string; color: string }[] = [
        { type: 'PICKUP', label: 'Coleta', icon: '📦', color: '#22c55e' },
        { type: 'HANDOFF', label: 'Transferência', icon: '🔄', color: '#f59e0b' },
        { type: 'DROPOFF', label: 'Entrega', icon: '🎯', color: '#3b82f6' },
    ];

    const handleSubmit = async () => {
        if (!selectedType) {
            Alert.alert('Erro', 'Selecione o tipo de evento');
            return;
        }

        setLoading(true);
        try {
            // Obter localização atual
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Erro', 'Permissão de localização necessária');
                setLoading(false);
                return;
            }

            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });

            await api.post(`/transports/${transportId}/custody-events`, {
                eventType: selectedType,
                observations: observations.trim() || undefined,
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
            });

            Alert.alert('Sucesso', 'Evento de custódia registrado!', [
                { text: 'OK', onPress: () => navigation.goBack() },
            ]);
        } catch (error: any) {
            console.error('Erro ao registrar evento:', error);
            Alert.alert('Erro', error.response?.data?.message || 'Erro ao registrar evento');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>Registrar Custódia</Text>
            <Text style={styles.subtitle}>Selecione o tipo de evento</Text>

            <View style={styles.eventTypes}>
                {eventTypes.map((event) => (
                    <TouchableOpacity
                        key={event.type}
                        style={[
                            styles.eventCard,
                            selectedType === event.type && { borderColor: event.color, borderWidth: 2 },
                        ]}
                        onPress={() => setSelectedType(event.type)}
                    >
                        <Text style={styles.eventIcon}>{event.icon}</Text>
                        <Text style={styles.eventLabel}>{event.label}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Observações (opcional)</Text>
                <TextInput
                    style={styles.textArea}
                    placeholder="Adicione observações sobre o evento..."
                    placeholderTextColor="#64748b"
                    value={observations}
                    onChangeText={setObservations}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                />
            </View>

            <TouchableOpacity
                style={[styles.submitButton, (!selectedType || loading) && styles.submitButtonDisabled]}
                onPress={handleSubmit}
                disabled={!selectedType || loading}
            >
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.submitButtonText}>📍 Registrar com Localização</Text>
                )}
            </TouchableOpacity>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
        padding: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#f1f5f9',
        marginBottom: 8,
        marginTop: 40,
    },
    subtitle: {
        fontSize: 16,
        color: '#94a3b8',
        marginBottom: 24,
    },
    eventTypes: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    eventCard: {
        flex: 1,
        backgroundColor: '#1e293b',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginHorizontal: 4,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    eventIcon: {
        fontSize: 32,
        marginBottom: 8,
    },
    eventLabel: {
        fontSize: 14,
        color: '#f1f5f9',
        fontWeight: '600',
    },
    inputContainer: {
        marginBottom: 24,
    },
    inputLabel: {
        fontSize: 14,
        color: '#94a3b8',
        marginBottom: 8,
    },
    textArea: {
        backgroundColor: '#1e293b',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: '#f1f5f9',
        minHeight: 120,
    },
    submitButton: {
        backgroundColor: '#8b5cf6',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
    },
    submitButtonDisabled: {
        opacity: 0.5,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
