const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

// Diretório raiz do monorepo
const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// Configurar para resolver módulos no monorepo
config.watchFolders = [monorepoRoot];

// Resolver para o node_modules local primeiro, depois o raiz
config.resolver.nodeModulesPaths = [
    path.resolve(projectRoot, 'node_modules'),
    path.resolve(monorepoRoot, 'node_modules'),
];

// Forçar React a resolver para uma única versão (evita "Invalid Hook Call")
config.resolver.extraNodeModules = {
    react: path.resolve(projectRoot, 'node_modules/react'),
    'react-native': path.resolve(projectRoot, 'node_modules/react-native'),
};

// Desabilitar a resolução de symlinks para evitar duplicação
config.resolver.unstable_enableSymlinks = false;

module.exports = config;
