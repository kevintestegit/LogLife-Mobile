import React, { useState, useContext } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
} from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { SpotifyTheme } from '../config/theme';

export const LoginScreen = () => {
    const { login } = useContext(AuthContext);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async () => {
        if (!username.trim() || !password.trim()) {
            setError('Preencha todos os campos');
            return;
        }

        setError('');
        setLoading(true);
        try {
            await login(username.trim(), password);
        } catch (err: any) {
            console.error('Login error:', err);
            setError(err.response?.data?.message || 'Erro ao fazer login.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <StatusBar barStyle="light-content" backgroundColor={SpotifyTheme.colors.background} />
            <View style={styles.content}>
                
                {/* Header / Logo Area */}
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                         {/* Placeholder for Icon/Logo - simulating Spotify's icon placement */}
                        <Text style={styles.logoIcon}>🚀</Text>
                    </View>
                    <Text style={styles.title}>Log in to LogLife</Text>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Email or Username</Text>
                        <TextInput
                            style={styles.input}
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                            autoCorrect={false}
                            placeholder="" 
                            selectionColor={SpotifyTheme.colors.primary}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            style={styles.input}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            placeholder=""
                            selectionColor={SpotifyTheme.colors.primary}
                        />
                    </View>

                    {error ? (
                        <Text style={styles.errorText}>{error}</Text>
                    ) : null}

                    <TouchableOpacity
                        style={styles.loginButton}
                        onPress={handleLogin}
                        disabled={loading}
                        activeOpacity={0.8}
                    >
                        {loading ? (
                            <ActivityIndicator color="#000" />
                        ) : (
                            <Text style={styles.loginButtonText}>Log In</Text>
                        )}
                    </TouchableOpacity>

                     <TouchableOpacity style={styles.forgotButton}>
                        <Text style={styles.forgotButtonText}>Forgot your password?</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: SpotifyTheme.colors.background,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: SpotifyTheme.spacing.xl,
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logoContainer: {
        marginBottom: 20,
    },
    logoIcon: {
        fontSize: 50,
    },
    title: {
        ...SpotifyTheme.typography.h1,
        textAlign: 'center',
    },
    form: {
        width: '100%',
    },
    inputContainer: {
        marginBottom: SpotifyTheme.spacing.m,
    },
    label: {
        ...SpotifyTheme.typography.h3,
        marginBottom: SpotifyTheme.spacing.s,
    },
    input: {
        backgroundColor: SpotifyTheme.colors.surface,
        borderRadius: SpotifyTheme.borderRadius.s,
        padding: SpotifyTheme.spacing.m,
        color: SpotifyTheme.colors.text,
        fontSize: 16,
    },
    errorText: {
        color: SpotifyTheme.colors.error,
        textAlign: 'center',
        marginBottom: SpotifyTheme.spacing.m,
    },
    loginButton: {
        backgroundColor: SpotifyTheme.colors.primary,
        borderRadius: SpotifyTheme.borderRadius.l, // Pill shape
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: SpotifyTheme.spacing.m,
    },
    loginButtonText: {
        color: SpotifyTheme.colors.black, // Black text on Green button
        fontSize: 16,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    forgotButton: {
        marginTop: SpotifyTheme.spacing.l,
        alignItems: 'center',
    },
    forgotButtonText: {
        color: SpotifyTheme.colors.textSecondary,
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    }
});