import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    Alert,
    ActivityIndicator,
    ScrollView,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { api } from '../lib/api';

export const PhotoCaptureScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<any>();
    const { transportId, stepType } = route.params || {};

    const [photos, setPhotos] = useState<string[]>([]);
    const [uploading, setUploading] = useState(false);

    const takePhoto = async () => {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
            Alert.alert('Permissão necessária', 'Precisamos de acesso à câmera');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
            base64: true,
        });

        if (!result.canceled && result.assets[0]) {
            setPhotos([...photos, result.assets[0].uri]);
        }
    };

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsMultipleSelection: true,
            quality: 0.8,
        });

        if (!result.canceled) {
            setPhotos([...photos, ...result.assets.map(a => a.uri)]);
        }
    };

    const removePhoto = (index: number) => {
        setPhotos(photos.filter((_, i) => i !== index));
    };

    const submitPhotos = async () => {
        if (photos.length === 0) {
            Alert.alert('Erro', 'Tire pelo menos uma foto');
            return;
        }

        setUploading(true);
        try {
            await api.post(`/transports/${transportId}/delivery-steps`, {
                type: stepType || 'PHOTO',
                data: { photos: photos.map((uri, i) => ({ id: i, uri })) },
            });
            Alert.alert('Sucesso', 'Fotos enviadas!');
            navigation.goBack();
        } catch (err: any) {
            Alert.alert('Erro', err.message || 'Falha ao enviar fotos');
        } finally {
            setUploading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Capturar Fotos</Text>
            <Text style={styles.subtitle}>
                {stepType === 'BEFORE' ? 'Fotos antes da entrega' : 'Fotos após a entrega'}
            </Text>

            <ScrollView horizontal style={styles.photoList} showsHorizontalScrollIndicator={false}>
                {photos.map((uri, index) => (
                    <View key={index} style={styles.photoContainer}>
                        <Image source={{ uri }} style={styles.photo} />
                        <TouchableOpacity
                            style={styles.removeButton}
                            onPress={() => removePhoto(index)}
                        >
                            <Text style={styles.removeText}>✕</Text>
                        </TouchableOpacity>
                    </View>
                ))}
                {photos.length < 5 && (
                    <TouchableOpacity style={styles.addPhoto} onPress={takePhoto}>
                        <Text style={styles.addPhotoIcon}>📷</Text>
                        <Text style={styles.addPhotoText}>Tirar foto</Text>
                    </TouchableOpacity>
                )}
            </ScrollView>

            <View style={styles.actions}>
                <TouchableOpacity style={styles.secondaryButton} onPress={pickImage}>
                    <Text style={styles.secondaryButtonText}>Galeria</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.primaryButton, uploading && styles.buttonDisabled]}
                    onPress={submitPhotos}
                    disabled={uploading || photos.length === 0}
                >
                    {uploading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.primaryButtonText}>Enviar ({photos.length})</Text>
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
    photoList: {
        maxHeight: 200,
        marginBottom: 20,
    },
    photoContainer: {
        marginRight: 12,
        position: 'relative',
    },
    photo: {
        width: 150,
        height: 150,
        borderRadius: 12,
    },
    removeButton: {
        position: 'absolute',
        top: 4,
        right: 4,
        backgroundColor: '#ef4444',
        borderRadius: 12,
        width: 24,
        height: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    removeText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    addPhoto: {
        width: 150,
        height: 150,
        borderRadius: 12,
        backgroundColor: '#1e293b',
        borderWidth: 2,
        borderColor: '#334155',
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
    },
    addPhotoIcon: {
        fontSize: 32,
        marginBottom: 8,
    },
    addPhotoText: {
        color: '#94a3b8',
        fontSize: 12,
    },
    actions: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 'auto',
    },
    secondaryButton: {
        flex: 1,
        backgroundColor: '#334155',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    secondaryButtonText: {
        color: '#f1f5f9',
        fontSize: 16,
        fontWeight: '600',
    },
    primaryButton: {
        flex: 2,
        backgroundColor: '#0ea5e9',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    primaryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    buttonDisabled: {
        opacity: 0.7,
    },
});
