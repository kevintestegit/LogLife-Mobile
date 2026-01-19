import React, { useContext } from 'react';
import { StatusBar, ActivityIndicator, View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { AuthContext, AuthProvider } from './context/AuthContext';
import { LoginScreen } from './screens/LoginScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { TransportsScreen } from './screens/TransportsScreen';
import { TransportDetailScreen } from './screens/TransportDetailScreen';
import { CustodyEventScreen } from './screens/CustodyEventScreen';
import { PhotoCaptureScreen } from './screens/PhotoCaptureScreen';
import { SignatureScreen } from './screens/SignatureScreen';
import { SpotifyTheme } from './config/theme';

export type RootStackParamList = {
    Login: undefined;
    Dashboard: undefined;
    Transports: undefined;
    TransportDetail: { transportId: string };
    CustodyEvent: { transportId: string };
    PhotoCapture: { transportId: string; stepType?: string };
    Signature: { transportId: string };
};

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator = () => {
    const { token, loading } = useContext(AuthContext);

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={SpotifyTheme.colors.primary} />
            </View>
        );
    }

    return (
        <Stack.Navigator
            screenOptions={{
                headerStyle: { backgroundColor: SpotifyTheme.colors.darkGray, shadowColor: 'transparent', elevation: 0 },
                headerTintColor: SpotifyTheme.colors.text,
                headerTitleStyle: { fontWeight: 'bold' },
                cardStyle: { backgroundColor: SpotifyTheme.colors.background },
            }}
        >
            {token ? (
                <>
                    <Stack.Screen
                        name="Dashboard"
                        component={DashboardScreen}
                        options={{ headerShown: false }}
                    />
                    <Stack.Screen
                        name="Transports"
                        component={TransportsScreen}
                        options={{ title: 'Transportes' }}
                    />
                    <Stack.Screen
                        name="TransportDetail"
                        component={TransportDetailScreen}
                        options={{ title: 'Detalhes do Transporte' }}
                    />
                    <Stack.Screen
                        name="CustodyEvent"
                        component={CustodyEventScreen}
                        options={{ title: 'Registrar Custódia' }}
                    />
                    <Stack.Screen
                        name="PhotoCapture"
                        component={PhotoCaptureScreen}
                        options={{ title: 'Capturar Fotos' }}
                    />
                    <Stack.Screen
                        name="Signature"
                        component={SignatureScreen}
                        options={{ title: 'Assinatura' }}
                    />
                </>
            ) : (
                <Stack.Screen
                    name="Login"
                    component={LoginScreen}
                    options={{ headerShown: false }}
                />
            )}
        </Stack.Navigator>
    );
};

export default function App() {
    return (
        <AuthProvider>
            <NavigationContainer>
                <StatusBar barStyle="light-content" backgroundColor={SpotifyTheme.colors.background} />
                <AppNavigator />
            </NavigationContainer>
        </AuthProvider>
    );
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: SpotifyTheme.colors.background,
    },
});
