import { useState, useEffect, useCallback } from 'react';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { api } from '../lib/api';
import { appConfig } from '../config/appConfig';

const LOCATION_TASK_NAME = 'LOGLIFE_BACKGROUND_LOCATION';

// Definir a task de background
TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }: any) => {
    if (error) {
        console.error('Background location error:', error);
        return;
    }
    if (data) {
        const { locations } = data;
        if (locations && locations.length > 0) {
            const location = locations[0];
            // O transportId é salvo no storage global
            const transportId = globalTransportId;
            const deviceId = globalDeviceId;
            if (transportId && deviceId) {
                try {
                    await api.post(`/transports/${transportId}/location-events`, {
                        latitude: location.coords.latitude,
                        longitude: location.coords.longitude,
                        deviceId,
                        accuracy: location.coords.accuracy,
                        speed: location.coords.speed,
                        heading: location.coords.heading,
                        timestamp: new Date(location.timestamp).toISOString(),
                    }, {
                        headers: {
                            'Idempotency-Key': `${transportId}-${deviceId}-${Date.now()}`,
                        },
                    });
                    console.log('Location sent:', location.coords.latitude, location.coords.longitude);
                } catch (err) {
                    console.error('Error sending location:', err);
                }
            }
        }
    }
});

// Variáveis globais para armazenar o transportId e deviceId atuais
let globalTransportId: string | null = null;
let globalDeviceId: string | null = null;

export const useTracking = (transportId: string, deviceId: string) => {
    const [isTracking, setIsTracking] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Verificar se já está rastreando
        checkTrackingStatus();
    }, []);

    const checkTrackingStatus = async () => {
        const hasStarted = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME).catch(() => false);
        setIsTracking(hasStarted);
        if (hasStarted) {
            globalTransportId = transportId;
            globalDeviceId = deviceId;
        }
    };

    const requestPermissions = async (): Promise<boolean> => {
        const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
        if (foregroundStatus !== 'granted') {
            setError('Permissão de localização em primeiro plano negada');
            return false;
        }

        const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
        if (backgroundStatus !== 'granted') {
            setError('Permissão de localização em segundo plano negada');
            return false;
        }

        return true;
    };

    const startTracking = useCallback(async () => {
        const hasPermission = await requestPermissions();
        if (!hasPermission) {
            throw new Error('Permissão de localização necessária');
        }

        globalTransportId = transportId;
        globalDeviceId = deviceId;

        await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
            accuracy: Location.Accuracy.High,
            timeInterval: appConfig.locationUpdateInterval,
            distanceInterval: 10, // metros
            foregroundService: {
                notificationTitle: 'LogLife - Rastreamento Ativo',
                notificationBody: 'Sua localização está sendo enviada',
                notificationColor: '#0ea5e9',
            },
            pausesUpdatesAutomatically: false,
            showsBackgroundLocationIndicator: true,
        });

        setIsTracking(true);
        setError(null);
    }, [transportId]);

    const stopTracking = useCallback(async () => {
        const hasStarted = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME).catch(() => false);
        if (hasStarted) {
            await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
        }
        globalTransportId = null;
        globalDeviceId = null;
        setIsTracking(false);
    }, []);

    return {
        isTracking,
        error,
        startTracking,
        stopTracking,
    };
};
