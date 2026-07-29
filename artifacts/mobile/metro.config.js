const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

config.watchFolders = [...(config.watchFolders || []), "Z:/ps"];

module.exports = config;
