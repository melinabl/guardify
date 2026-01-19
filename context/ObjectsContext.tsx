// context/ObjectsContext.tsx

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';

// Type pour un objet surveillé
export type TrackedObject = {
  id: string;
  name: string;
  icon: string;
  isConnected: boolean;
  lastSeen?: string;
  battery?: number;
  distance?: number;
  alertEnabled: boolean;
  rssi?: number;
  deviceId?: string;
};

// Type pour les paramètres d'alerte
export type AlertSettings = {
  notifications: boolean;
  vibration: boolean;
  voice: boolean;
  distance: number;
  autoReconnect: boolean;
  batteryWarning: boolean;
};

type ObjectsContextType = {
  objects: TrackedObject[];
  addObject: (object: TrackedObject) => void;
  removeObject: (id: string) => void;
  updateObject: (id: string, updates: Partial<TrackedObject>) => void;
  toggleAlert: (id: string) => void;
  alertSettings: AlertSettings;
  updateAlertSettings: (updates: Partial<AlertSettings>) => void;
  connectedCount: number;
  alertsEnabledCount: number;
  lowBatteryCount: number;
  isLoading: boolean;
};

const ObjectsContext = createContext<ObjectsContextType | undefined>(undefined);

// Clés de stockage
const STORAGE_KEYS = {
  OBJECTS: '@guardify_objects',
  SETTINGS: '@guardify_settings',
};

// Données par défaut
const DEFAULT_OBJECTS: TrackedObject[] = [
  {
    id: '1',
    name: 'Portefeuille',
    icon: 'wallet',
    isConnected: true,
    battery: 85,
    distance: 2,
    alertEnabled: true,
    rssi: -45,
  },
  {
    id: '2',
    name: 'Clés',
    icon: 'key',
    isConnected: true,
    battery: 60,
    distance: 1,
    alertEnabled: true,
    rssi: -38,
  },
  {
    id: '3',
    name: 'Médicaments',
    icon: 'medical',
    isConnected: false,
    lastSeen: 'Il y a 2h',
    battery: 45,
    alertEnabled: true,
    rssi: -80,
  },
  {
    id: '4',
    name: 'Sac à dos',
    icon: 'backpack',
    isConnected: true,
    battery: 92,
    distance: 0.5,
    alertEnabled: false,
    rssi: -30,
  },
];

const DEFAULT_SETTINGS: AlertSettings = {
  notifications: true,
  vibration: true,
  voice: false,
  distance: 10,
  autoReconnect: true,
  batteryWarning: true,
};

export const ObjectsProvider = ({ children }: { children: ReactNode }) => {
  const [objects, setObjects] = useState<TrackedObject[]>([]);
  const [alertSettings, setAlertSettings] = useState<AlertSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  // Charger les données au démarrage
  useEffect(() => {
    loadData();
  }, []);

  // Charger les données depuis AsyncStorage
  const loadData = async () => {
    try {
      setIsLoading(true);

      // Charger les objets
      const storedObjects = await AsyncStorage.getItem(STORAGE_KEYS.OBJECTS);
      if (storedObjects) {
        setObjects(JSON.parse(storedObjects));
      } else {
        // Si aucune donnée sauvegardée, utiliser les données par défaut
        setObjects(DEFAULT_OBJECTS);
        await AsyncStorage.setItem(STORAGE_KEYS.OBJECTS, JSON.stringify(DEFAULT_OBJECTS));
      }

      // Charger les paramètres
      const storedSettings = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (storedSettings) {
        setAlertSettings(JSON.parse(storedSettings));
      } else {
        await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
      // En cas d'erreur, utiliser les données par défaut
      setObjects(DEFAULT_OBJECTS);
      setAlertSettings(DEFAULT_SETTINGS);
    } finally {
      setIsLoading(false);
    }
  };

  // Sauvegarder les objets dans AsyncStorage
  const saveObjects = async (newObjects: TrackedObject[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.OBJECTS, JSON.stringify(newObjects));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des objets:', error);
    }
  };

  // Sauvegarder les paramètres dans AsyncStorage
  const saveSettings = async (newSettings: AlertSettings) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(newSettings));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des paramètres:', error);
    }
  };

  // Ajouter un objet
  const addObject = (object: TrackedObject) => {
    const newObjects = [...objects, object];
    setObjects(newObjects);
    saveObjects(newObjects);
  };

  // Supprimer un objet
  const removeObject = (id: string) => {
    const newObjects = objects.filter((obj) => obj.id !== id);
    setObjects(newObjects);
    saveObjects(newObjects);
  };

  // Mettre à jour un objet
  const updateObject = (id: string, updates: Partial<TrackedObject>) => {
    const newObjects = objects.map((obj) =>
      obj.id === id ? { ...obj, ...updates } : obj
    );
    setObjects(newObjects);
    saveObjects(newObjects);
  };

  // Activer/Désactiver les alertes d'un objet
  const toggleAlert = (id: string) => {
    const newObjects = objects.map((obj) =>
      obj.id === id ? { ...obj, alertEnabled: !obj.alertEnabled } : obj
    );
    setObjects(newObjects);
    saveObjects(newObjects);
  };

  // Mettre à jour les paramètres d'alerte
  const updateAlertSettings = (updates: Partial<AlertSettings>) => {
    const newSettings = { ...alertSettings, ...updates };
    setAlertSettings(newSettings);
    saveSettings(newSettings);
  };

  // Statistiques calculées
  const connectedCount = objects.filter((o) => o.isConnected).length;
  const alertsEnabledCount = objects.filter((o) => o.alertEnabled).length;
  const lowBatteryCount = objects.filter((o) => o.battery && o.battery < 20).length;

  const value: ObjectsContextType = {
    objects,
    addObject,
    removeObject,
    updateObject,
    toggleAlert,
    alertSettings,
    updateAlertSettings,
    connectedCount,
    alertsEnabledCount,
    lowBatteryCount,
    isLoading,
  };

  return (
    <ObjectsContext.Provider value={value}>{children}</ObjectsContext.Provider>
  );
};

// Hook personnalisé pour utiliser le contexte
export const useObjects = () => {
  const context = useContext(ObjectsContext);
  if (context === undefined) {
    throw new Error('useObjects must be used within an ObjectsProvider');
  }
  return context;
};