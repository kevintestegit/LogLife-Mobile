# LogLife Mobile

Aplicativo mobile para rastreamento de transportes hospitalares, desenvolvido com **Expo** e **React Native**.

## 📱 Sobre

O LogLife Mobile é o aplicativo de campo usado por motoristas e operadores para:
- Visualizar transportes atribuídos
- Iniciar e acompanhar rotas
- Registrar eventos de custódia
- Capturar fotos e assinaturas
- Enviar localização em tempo real

## 🚀 Como Executar

### Pré-requisitos

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- Expo Go no celular (Play Store / App Store)

### Configuração

1. **Clone o repositório:**
```bash
git clone https://github.com/seu-usuario/loglife-mobile.git
cd loglife-mobile
```

2. **Instale as dependências:**
```bash
npm install
```

3. **Configure a URL da API:**

Edite `src/config/appConfig.ts`:
```typescript
export const appConfig = {
    // Desenvolvimento local:
    apiBaseUrl: 'http://SEU_IP_LOCAL:5001',
    
    // Produção:
    // apiBaseUrl: 'https://api.loglife.com.br',
};
```

4. **Execute:**
```bash
npm start
```

5. **Abra no celular:**
   - Escaneie o QR Code com o app **Expo Go**
   - Ou pressione `w` para abrir no navegador

### Scripts Disponíveis

| Comando | Descrição |
|---------|-----------|
| `npm start` | Inicia o servidor Expo |
| `npm run start:clear` | Inicia com cache limpo |
| `npm run android` | Abre no Android |
| `npm run ios` | Abre no iOS |
| `npm run web` | Abre no navegador |

## 📁 Estrutura

```
src/
├── App.tsx              # Navegação principal
├── config/
│   └── appConfig.ts     # Configuração (URL da API)
├── context/
│   └── AuthContext.tsx  # Autenticação
├── lib/
│   ├── api.ts           # Cliente Axios
│   └── storage.ts       # AsyncStorage
├── screens/
│   ├── LoginScreen.tsx
│   ├── DashboardScreen.tsx
│   ├── TransportsScreen.tsx
│   ├── TransportDetailScreen.tsx
│   ├── CustodyEventScreen.tsx
│   ├── PhotoCaptureScreen.tsx
│   └── SignatureScreen.tsx
└── hooks/
    └── useTracking.ts   # Rastreamento GPS
```

## 🔗 API Backend

Este app se conecta à API do LogLife:
- **Repositório:** [LogLife](https://github.com/seu-usuario/LogLife)
- **Documentação:** http://localhost:5001/docs (Swagger)

## 🔐 Credenciais de Teste

| Usuário | Senha | Perfil |
|---------|-------|--------|
| admin | admin123 | Administrador |
| operador | operador123 | Operador |
| motorista | motorista123 | Motorista |

## 📄 Licença

MIT
