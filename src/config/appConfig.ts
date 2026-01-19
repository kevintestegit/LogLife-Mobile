import { Platform } from 'react-native';

// Detecta automaticamente a URL da API:
// - Web/Browser: usa localhost
// - Mobile/Celular: usa o IP da rede
const getApiUrl = () => {
    if (process.env.EXPO_PUBLIC_API_URL) {
        return process.env.EXPO_PUBLIC_API_URL;
    }
    // No navegador, usa localhost; no celular, usa IP da rede
    if (Platform.OS === 'web') {
        return 'http://localhost:5001';
    }
    // IP da sua máquina na rede local (atualizar se mudar)
    return 'http://10.9.233.44:5001';
};

export const appConfig = {
    apiBaseUrl: getApiUrl(),

    // Intervalo de envio de localização em milissegundos
    locationUpdateInterval: 10000, // 10 segundos
};
