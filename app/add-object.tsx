// app/add-object.tsx

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Colors from '../constants/colors';
import { useObjects } from '../context/ObjectsContext';

type BLEDevice = {
  id: string;
  name: string;
  rssi: number;
};

type IconOption = {
  name: string;
  icon: string;
};

const iconOptions: IconOption[] = [
  { name: 'Portefeuille', icon: 'wallet' },
  { name: 'Clés', icon: 'key' },
  { name: 'Téléphone', icon: 'phone-portrait' },
  { name: 'Sac', icon: 'bag' },
  { name: 'Sac à dos', icon: 'backpack' },
  { name: 'Lunettes', icon: 'glasses' },
  { name: 'Médicaments', icon: 'medical' },
  { name: 'Carte', icon: 'card' },
  { name: 'Badge', icon: 'id-card' },
  { name: 'Parapluie', icon: 'umbrella' },
  { name: 'Livre', icon: 'book' },
  { name: 'Ordinateur', icon: 'laptop' },
];

export default function AddObjectScreen() {
  const router = useRouter();
  const { addObject } = useObjects(); // Utilisation du Context

  const [scanning, setScanning] = useState(false);
  const [devices, setDevices] = useState<BLEDevice[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<BLEDevice | null>(null);
  const [objectName, setObjectName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('wallet');
  const [step, setStep] = useState<'scan' | 'configure'>('scan');

  // Simuler la découverte de périphériques BLE
  const startScanning = () => {
    setScanning(true);
    setDevices([]);

    // Simuler la découverte progressive de tags
    const mockDevices: BLEDevice[] = [
      { id: 'ESP32-001', name: 'Guardify Tag #001', rssi: -45 },
      { id: 'ESP32-002', name: 'Guardify Tag #002', rssi: -62 },
      { id: 'ESP32-003', name: 'Guardify Tag #003', rssi: -78 },
    ];

    let index = 0;
    const interval = setInterval(() => {
      if (index < mockDevices.length) {
        setDevices((prev) => [...prev, mockDevices[index]]);
        index++;
      } else {
        clearInterval(interval);
        setScanning(false);
      }
    }, 1000);

    // Arrêter après 10 secondes
    setTimeout(() => {
      clearInterval(interval);
      setScanning(false);
    }, 10000);
  };

  const stopScanning = () => {
    setScanning(false);
  };

  const handleDeviceSelect = (device: BLEDevice) => {
    setSelectedDevice(device);
    setStep('configure');
  };

  const handleSaveObject = () => {
    if (!objectName.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer un nom pour cet objet');
      return;
    }

    if (!selectedDevice) {
      Alert.alert('Erreur', 'Aucun périphérique sélectionné');
      return;
    }

    // Créer le nouvel objet
    const newObject = {
      id: Date.now().toString(), // ID unique basé sur le timestamp
      name: objectName.trim(),
      icon: selectedIcon,
      isConnected: true,
      battery: 100,
      distance: 0.5,
      alertEnabled: true,
      rssi: selectedDevice.rssi,
      deviceId: selectedDevice.id,
    };

    // Ajouter l'objet au Context
    addObject(newObject);

    // Afficher un message de succès et retourner à l'écran principal
    Alert.alert(
      '✅ Objet ajouté',
      `"${objectName}" a été ajouté à votre liste d'objets surveillés`,
      [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]
    );
  };

  const getSignalStrength = (rssi: number) => {
    if (rssi > -50) return { text: 'Excellent', color: Colors.secondary, bars: 4 };
    if (rssi > -60) return { text: 'Bon', color: Colors.primary, bars: 3 };
    if (rssi > -70) return { text: 'Moyen', color: Colors.warning, bars: 2 };
    return { text: 'Faible', color: Colors.danger, bars: 1 };
  };

  const renderDevice = ({ item }: { item: BLEDevice }) => {
    const signal = getSignalStrength(item.rssi);

    return (
      <TouchableOpacity
        style={styles.deviceCard}
        onPress={() => handleDeviceSelect(item)}
        activeOpacity={0.7}
      >
        <View style={styles.deviceIcon}>
          <Ionicons name="bluetooth" size={32} color={Colors.primary} />
        </View>

        <View style={styles.deviceInfo}>
          <Text style={styles.deviceName}>{item.name}</Text>
          <View style={styles.signalRow}>
            <View style={styles.signalBars}>
              {[...Array(4)].map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.signalBar,
                    {
                      backgroundColor:
                        index < signal.bars ? signal.color : Colors.border,
                      height: 8 + index * 4,
                    },
                  ]}
                />
              ))}
            </View>
            <Text style={[styles.signalText, { color: signal.color }]}>
              {signal.text} ({item.rssi} dBm)
            </Text>
          </View>
        </View>

        <Ionicons name="chevron-forward" size={24} color={Colors.text.secondary} />
      </TouchableOpacity>
    );
  };

  const renderIconOption = ({ item }: { item: IconOption }) => {
    const isSelected = selectedIcon === item.icon;

    return (
      <TouchableOpacity
        style={[styles.iconOption, isSelected && styles.iconOptionSelected]}
        onPress={() => setSelectedIcon(item.icon)}
        activeOpacity={0.7}
      >
        <Ionicons
          name={item.icon as any}
          size={32}
          color={isSelected ? Colors.white : Colors.primary}
        />
        <Text
          style={[
            styles.iconOptionText,
            isSelected && styles.iconOptionTextSelected,
          ]}
        >
          {item.name}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {step === 'scan' ? 'Scanner un tag' : 'Configurer l\'objet'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {step === 'scan' ? (
        // Étape 1 : Scanner les périphériques BLE
        <View style={styles.content}>
          <View style={styles.instructionCard}>
            <Ionicons name="information-circle" size={48} color={Colors.primary} />
            <Text style={styles.instructionTitle}>Comment ajouter un tag ?</Text>
            <Text style={styles.instructionText}>
              1. Assurez-vous que votre tag est allumé{'\n'}
              2. Placez-le à proximité de votre téléphone{'\n'}
              3. Appuyez sur "Scanner" pour détecter les tags disponibles{'\n'}
              4. Sélectionnez votre tag dans la liste
            </Text>
          </View>

          {/* Liste des périphériques découverts */}
          {devices.length > 0 && (
            <View style={styles.devicesSection}>
              <Text style={styles.sectionTitle}>Tags détectés ({devices.length})</Text>
              <FlatList
                data={devices}
                renderItem={renderDevice}
                keyExtractor={(item) => item.id}
                style={styles.devicesList}
              />
            </View>
          )}

          {/* État du scan */}
          {scanning && devices.length === 0 && (
            <View style={styles.scanningContainer}>
              <ActivityIndicator size="large" color={Colors.primary} />
              <Text style={styles.scanningText}>Recherche de tags en cours...</Text>
              <Text style={styles.scanningSubtext}>
                Assurez-vous que le Bluetooth est activé
              </Text>
            </View>
          )}

          {/* Bouton scan */}
          <View style={styles.bottomSection}>
            {!scanning ? (
              <TouchableOpacity
                style={styles.scanButton}
                onPress={startScanning}
                activeOpacity={0.8}
              >
                <Ionicons name="scan" size={24} color={Colors.white} />
                <Text style={styles.scanButtonText}>
                  {devices.length > 0 ? 'Scanner à nouveau' : 'Démarrer le scan'}
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.scanButton, styles.stopButton]}
                onPress={stopScanning}
                activeOpacity={0.8}
              >
                <Ionicons name="stop-circle" size={24} color={Colors.white} />
                <Text style={styles.scanButtonText}>Arrêter le scan</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      ) : (
        // Étape 2 : Configurer l'objet
        <View style={styles.content}>
          <View style={styles.configCard}>
            <View style={styles.devicePreview}>
              <Ionicons name="bluetooth" size={48} color={Colors.primary} />
              <Text style={styles.devicePreviewName}>
                {selectedDevice?.name}
              </Text>
              <Text style={styles.devicePreviewId}>ID: {selectedDevice?.id}</Text>
            </View>

            {/* Nom de l'objet */}
            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>Nom de l'objet</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Portefeuille, Clés, Médicaments..."
                placeholderTextColor={Colors.text.secondary}
                value={objectName}
                onChangeText={setObjectName}
                autoFocus
              />
            </View>

            {/* Choix de l'icône */}
            <View style={styles.iconSection}>
              <Text style={styles.inputLabel}>Choisir une icône</Text>
              <FlatList
                data={iconOptions}
                renderItem={renderIconOption}
                keyExtractor={(item) => item.icon}
                numColumns={3}
                style={styles.iconGrid}
                columnWrapperStyle={styles.iconRow}
              />
            </View>
          </View>

          {/* Boutons d'action */}
          <View style={styles.bottomSection}>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => setStep('scan')}
              activeOpacity={0.7}
            >
              <Text style={styles.secondaryButtonText}>Retour</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleSaveObject}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>Ajouter l'objet</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  instructionCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  instructionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text.primary,
    marginTop: 16,
    marginBottom: 16,
  },
  instructionText: {
    fontSize: 15,
    color: Colors.text.secondary,
    lineHeight: 24,
    textAlign: 'center',
  },
  devicesSection: {
    flex: 1,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 12,
  },
  devicesList: {
    flex: 1,
  },
  deviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  deviceIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  signalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  signalBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  signalBar: {
    width: 4,
    borderRadius: 2,
  },
  signalText: {
    fontSize: 13,
    fontWeight: '500',
  },
  scanningContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  scanningText: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text.primary,
  },
  scanningSubtext: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  bottomSection: {
    flexDirection: 'row',
    gap: 12,
  },
  scanButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  stopButton: {
    backgroundColor: Colors.danger,
  },
  scanButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.white,
  },
  configCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 24,
  },
  devicePreview: {
    alignItems: 'center',
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: 24,
  },
  devicePreviewName: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text.primary,
    marginTop: 12,
  },
  devicePreviewId: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginTop: 4,
  },
  inputSection: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Colors.text.primary,
  },
  iconSection: {
    flex: 1,
  },
  iconGrid: {
    flex: 1,
  },
  iconRow: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  iconOption: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: Colors.background,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  iconOptionSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  iconOptionText: {
    fontSize: 11,
    color: Colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
  iconOptionTextSelected: {
    color: Colors.white,
    fontWeight: '600',
  },
  primaryButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.white,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
  },
});