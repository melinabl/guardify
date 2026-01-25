// services/BluetoothService.ts

import { Buffer } from "buffer";
import * as ExpoDevice from "expo-device";
import { PermissionsAndroid, Platform } from "react-native";
import { BleManager, Device, State } from "react-native-ble-plx";

class BluetoothService {
  private manager: BleManager;
  private connectedDevices: Map<string, Device> = new Map();

  // UUIDs du ESP32 de ta camarade
  private SERVICE_UUID = "12345678-1234-1234-1234-1234567890ab";
  private BUZZER_CHAR_UUID = "abcdefab-1234-5678-1234-abcdefabcdef";

  constructor() {
    this.manager = new BleManager();
  }

  // Demander les permissions nécessaires
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === "android") {
      if (ExpoDevice.platformApiLevel && ExpoDevice.platformApiLevel >= 31) {
        // Android 12+
        const permissions = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ]);

        return (
          permissions["android.permission.BLUETOOTH_SCAN"] === "granted" &&
          permissions["android.permission.BLUETOOTH_CONNECT"] === "granted" &&
          permissions["android.permission.ACCESS_FINE_LOCATION"] === "granted"
        );
      } else {
        // Android < 12
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );
        return granted === "granted";
      }
    }
    return true; // iOS gère les permissions automatiquement
  }

  // Vérifier si le Bluetooth est activé
  async isBluetoothEnabled(): Promise<boolean> {
    const state = await this.manager.state();
    return state === State.PoweredOn;
  }

  // Scanner les périphériques BLE
  async startScanning(
    onDeviceFound: (device: Device) => void,
    onError?: (error: Error) => void,
  ): Promise<void> {
    try {
      // Vérifier les permissions
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        throw new Error("Permissions Bluetooth refusées");
      }

      // Vérifier si Bluetooth est activé
      const isEnabled = await this.isBluetoothEnabled();
      if (!isEnabled) {
        throw new Error("Bluetooth désactivé. Veuillez l'activer.");
      }

      console.log("🔍 Démarrage du scan BLE...");

      this.manager.startDeviceScan(null, null, (error, device) => {
        if (error) {
          console.error("Erreur scan BLE:", error);
          if (onError) onError(error);
          return;
        }

        if (device) {
          // Filtrer uniquement les tags Guardify
          if (device.name && device.name.includes("Guardify")) {
            console.log("📱 Tag Guardify trouvé:", device.name, device.id);
            onDeviceFound(device);
          }
        }
      });
    } catch (error) {
      console.error("Erreur lors du scan:", error);
      if (onError && error instanceof Error) onError(error);
    }
  }

  // Arrêter le scan
  stopScanning(): void {
    this.manager.stopDeviceScan();
    console.log("⏹️ Scan BLE arrêté");
  }

  // Se connecter à un périphérique
  async connectToDevice(deviceId: string): Promise<Device | null> {
    try {
      console.log("🔗 Connexion au device:", deviceId);

      const device = await this.manager.connectToDevice(deviceId);
      await device.discoverAllServicesAndCharacteristics();

      this.connectedDevices.set(deviceId, device);
      console.log("✅ Connecté avec succès à:", device.name);

      return device;
    } catch (error) {
      console.error("Erreur de connexion:", error);
      return null;
    }
  }

  // Se déconnecter d'un périphérique
  async disconnectDevice(deviceId: string): Promise<void> {
    try {
      const device = this.connectedDevices.get(deviceId);
      if (device) {
        await this.manager.cancelDeviceConnection(deviceId);
        this.connectedDevices.delete(deviceId);
        console.log("🔌 Déconnecté de:", deviceId);
      }
    } catch (error) {
      console.error("Erreur de déconnexion:", error);
    }
  }

  // Faire sonner le buzzer (envoyer "ON")
  async triggerBuzzer(
    deviceId: string,
    duration: number = 2000,
  ): Promise<boolean> {
    try {
      const device = this.connectedDevices.get(deviceId);
      if (!device) {
        console.error("Device non connecté");
        return false;
      }

      // Envoyer "ON" pour activer le buzzer
      const onCommand = Buffer.from("ON").toString("base64");
      await device.writeCharacteristicWithResponseForService(
        this.SERVICE_UUID,
        this.BUZZER_CHAR_UUID,
        onCommand,
      );

      console.log("🔔 Buzzer activé !");

      // Arrêter le buzzer après la durée spécifiée
      setTimeout(async () => {
        try {
          const offCommand = Buffer.from("OFF").toString("base64");
          await device.writeCharacteristicWithResponseForService(
            this.SERVICE_UUID,
            this.BUZZER_CHAR_UUID,
            offCommand,
          );
          console.log("🔕 Buzzer désactivé");
        } catch (error) {
          console.error("Erreur arrêt buzzer:", error);
        }
      }, duration);

      return true;
    } catch (error) {
      console.error("Erreur activation buzzer:", error);
      return false;
    }
  }

  // Monitorer le RSSI (force du signal) pour calculer la distance
  async monitorRSSI(
    deviceId: string,
    callback: (rssi: number) => void,
  ): Promise<() => void> {
    const device = this.connectedDevices.get(deviceId);
    if (!device) {
      return () => {};
    }

    // Lire le RSSI toutes les 2 secondes
    const interval = setInterval(async () => {
      try {
        const rssi = await device.readRSSI();
        callback(rssi);
      } catch (error) {
        console.error("Erreur lecture RSSI:", error);
        clearInterval(interval);
      }
    }, 2000);

    // Retourner une fonction pour arrêter le monitoring
    return () => clearInterval(interval);
  }

  // Calculer la distance approximative en mètres à partir du RSSI
  calculateDistance(rssi: number, txPower: number = -59): number {
    if (rssi === 0) {
      return -1; // Inconnu
    }

    const ratio = rssi / txPower;
    if (ratio < 1.0) {
      return Math.pow(ratio, 10);
    } else {
      const distance = 0.89976 * Math.pow(ratio, 7.7095) + 0.111;
      return Math.round(distance * 10) / 10; // Arrondi à 1 décimale
    }
  }

  // Vérifier si un device est connecté
  isDeviceConnected(deviceId: string): boolean {
    return this.connectedDevices.has(deviceId);
  }

  // Obtenir un device connecté
  getConnectedDevice(deviceId: string): Device | undefined {
    return this.connectedDevices.get(deviceId);
  }

  // Nettoyer les ressources
  destroy(): void {
    this.connectedDevices.forEach((device, id) => {
      this.disconnectDevice(id);
    });
    this.manager.destroy();
  }
}

export default new BluetoothService();
