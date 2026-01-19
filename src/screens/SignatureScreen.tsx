import React, { useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    Dimensions,
    PanResponder,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Svg, { Path } from 'react-native-svg';
import { api } from '../lib/api';

const { width } = Dimensions.get('window');

export const SignatureScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<any>();
    const { transportId } = route.params || {};

    const [paths, setPaths] = useState<string[]>([]);
    const [currentPath, setCurrentPath] = useState<string>('');
    const [uploading, setUploading] = useState(false);

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: () => true,
            onPanResponderGrant: (e) => {
                const { locationX, locationY } = e.nativeEvent;
                setCurrentPath(`M${locationX},${locationY}`);
            },
            onPanResponderMove: (e) => {
                const { locationX, locationY } = e.nativeEvent;
                setCurrentPath(prev => `${prev} L${locationX},${locationY}`);
            },
            onPanResponderRelease: () => {
                if (currentPath) {
                    setPaths([...paths, currentPath]);
                    setCurrentPath('');
                }
            },
        })
    ).current;

    const clearSignature = () => {
        setPaths([]);
        setCurrentPath('');
    };

    const submitSignature = async () => {
        if (paths.length === 0) {
            Alert.alert('Erro', 'Por favor, assine antes de enviar');
            return;
        }

        setUploading(true);
        try {
            // Convert paths to SVG string
            const svgData = `<svg viewBox="0 0 ${width - 40} 300">${paths.map(p => `<path d="${p}" stroke="#0ea5e9" stroke-width="3" fill="none"/>`).join('')}</svg>`;

            await api.post(`/transports/${transportId}/delivery-steps`, {
                type: 'SIGNATURE',
                data: { signature: svgData, paths },
            });

            Alert.alert('Sucesso', 'Assinatura registrada!');
            navigation.goBack();
        } catch (err: any) {
            Alert.alert('Erro', err.message || 'Falha ao enviar assinatura');
        } finally {
            setUploading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Assinatura Digital</Text>
            <Text style={styles.subtitle}>Assine no espaço abaixo para confirmar a entrega</Text>

            <View style={styles.signatureBox} {...panResponder.panHandlers}>
                <Svg height="300" width={width - 40}>
                    {paths.map((path, index) => (
                        <Path
                            key={index}
                            d={path}
                            stroke="#0ea5e9"
                            strokeWidth={3}
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    ))}
                    {currentPath && (
                        <Path
                            d={currentPath}
                            stroke="#0ea5e9"
                            strokeWidth={3}
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    )}
                </Svg>
                {paths.length === 0 && !currentPath && (
                    <View style={styles.placeholder}>
                        <Text style={styles.placeholderText}>Assine aqui</Text>
                    </View>
                )}
            </View>

            <View style={styles.actions}>
                <TouchableOpacity style={styles.clearButton} onPress={clearSignature}>
                    <Text style={styles.clearButtonText}>Limpar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.submitButton, uploading && styles.buttonDisabled]}
                    onPress={submitSignature}
                    disabled={uploading || paths.length === 0}
                >
                    {uploading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.submitButtonText}>Confirmar</Text>
                    )}
                </TouchableOpacity>
            </View>
        </View>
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
        marginTop: 40,
    },
    subtitle: {
        fontSize: 14,
        color: '#94a3b8',
        marginTop: 8,
        marginBottom: 24,
    },
    signatureBox: {
        height: 300,
        backgroundColor: '#1e293b',
        borderRadius: 16,
        borderWidth: 2,
        borderColor: '#334155',
        overflow: 'hidden',
        position: 'relative',
    },
    placeholder: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderText: {
        color: '#475569',
        fontSize: 18,
    },
    actions: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 24,
    },
    clearButton: {
        flex: 1,
        backgroundColor: '#334155',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    clearButtonText: {
        color: '#f1f5f9',
        fontSize: 16,
        fontWeight: '600',
    },
    submitButton: {
        flex: 2,
        backgroundColor: '#22c55e',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    buttonDisabled: {
        opacity: 0.7,
    },
});
