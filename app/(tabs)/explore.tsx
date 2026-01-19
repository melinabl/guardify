// app/(tabs)/explore.tsx

import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Colors from '../../constants/colors';

type AlertSetting = {
  id: string;
  title: string;
  description: string;
  icon: string;
  enabled: boolean;
  type: 'notification' | 'vibration' | 'voice';
};

type GeneralSetting = {
  id: string;
  title: string;
  description: string;
  icon: string;
  value?: string;
  hasArrow?: boolean;
};

export default function SettingsScreen() {
  const [alertSettings, setAlertSettings] = useState<AlertSetting[]>([
    {
      id: '1',
      title: 'Notifications push',
      description: 'Recevoir des alertes par notification',
      icon: 'notifications',
      enabled: true,
      type: 'notification',
    },
    {
      id: '2',
      title: 'Vibrations',
      description: 'Faire vibrer le téléphone lors d\'une alerte',
      icon: 'phone-portrait',
      enabled: true,
      type: 'vibration',
    },
    {
      id: '3',
      title: 'Alertes vocales',
      description: 'Lire l\'alerte à voix haute (TTS)',
      icon: 'volume-high',
      enabled: false,
      type: 'voice',
    },
  ]);

  const [distanceAlert, setDistanceAlert] = useState(10); // en mètres
  const [autoReconnect, setAutoReconnect] = useState(true);
  const [batteryWarning, setBatteryWarning] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const toggleAlertSetting = (id: string) => {
    setAlertSettings((prev) =>
      prev.map((setting) =>
        setting.id === id ? { ...setting, enabled: !setting.enabled } : setting
      )
    );
  };

  const generalSettings: GeneralSetting[] = [
    {
      id: '1',
      title: 'Distance d\'alerte',
      description: `Alerter à ${distanceAlert}m de distance`,
      icon: 'resize',
      value: `${distanceAlert}m`,
      hasArrow: true,
    },
    {
      id: '2',
      title: 'Connexion automatique',
      description: 'Reconnecter automatiquement les objets',
      icon: 'sync',
    },
    {
      id: '3',
      title: 'Alerte batterie faible',
      description: 'Prévenir quand la batterie est < 20%',
      icon: 'battery-charging',
    },
  ];

  const accountSettings: GeneralSetting[] = [
    {
      id: '1',
      title: 'Mon compte',
      description: 'Gérer mes informations personnelles',
      icon: 'person',
      hasArrow: true,
    },
    {
      id: '2',
      title: 'Objets partagés',
      description: 'Gérer le partage avec d\'autres utilisateurs',
      icon: 'people',
      hasArrow: true,
    },
    {
      id: '3',
      title: 'Historique',
      description: 'Consulter l\'historique des alertes',
      icon: 'time',
      hasArrow: true,
    },
  ];

  const supportSettings: GeneralSetting[] = [
    {
      id: '1',
      title: 'Centre d\'aide',
      description: 'FAQ et tutoriels',
      icon: 'help-circle',
      hasArrow: true,
    },
    {
      id: '2',
      title: 'Nous contacter',
      description: 'Support et feedback',
      icon: 'mail',
      hasArrow: true,
    },
    {
      id: '3',
      title: 'À propos',
      description: 'Version 1.0.0',
      icon: 'information-circle',
      hasArrow: true,
    },
  ];

  const handleDistancePress = () => {
    Alert.alert(
      'Distance d\'alerte',
      'Choisissez la distance à laquelle vous souhaitez être alerté',
      [
        { text: '5 mètres', onPress: () => setDistanceAlert(5) },
        { text: '10 mètres', onPress: () => setDistanceAlert(10) },
        { text: '15 mètres', onPress: () => setDistanceAlert(15) },
        { text: '20 mètres', onPress: () => setDistanceAlert(20) },
        { text: 'Annuler', style: 'cancel' },
      ]
    );
  };

  const handleSettingPress = (title: string) => {
    Alert.alert('🚧 En développement', `La section "${title}" sera bientôt disponible`);
  };

  const renderAlertSetting = (setting: AlertSetting) => (
    <View key={setting.id} style={styles.settingCard}>
      <View style={styles.settingIconContainer}>
        <Ionicons name={setting.icon as any} size={24} color={Colors.primary} />
      </View>
      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{setting.title}</Text>
        <Text style={styles.settingDescription}>{setting.description}</Text>
      </View>
      <Switch
        value={setting.enabled}
        onValueChange={() => toggleAlertSetting(setting.id)}
        trackColor={{ false: Colors.border, true: Colors.primary }}
        thumbColor={Colors.white}
      />
    </View>
  );

  const renderGeneralSetting = (setting: GeneralSetting, index: number) => {
    let switchValue = false;
    let onToggle = () => {};

    if (setting.id === '2') {
      switchValue = autoReconnect;
      onToggle = () => setAutoReconnect(!autoReconnect);
    } else if (setting.id === '3') {
      switchValue = batteryWarning;
      onToggle = () => setBatteryWarning(!batteryWarning);
    }

    return (
      <TouchableOpacity
        key={setting.id}
        style={styles.settingCard}
        onPress={() => {
          if (setting.id === '1') handleDistancePress();
          else if (setting.hasArrow) handleSettingPress(setting.title);
        }}
        activeOpacity={setting.hasArrow || setting.id === '1' ? 0.7 : 1}
      >
        <View style={styles.settingIconContainer}>
          <Ionicons name={setting.icon as any} size={24} color={Colors.primary} />
        </View>
        <View style={styles.settingInfo}>
          <Text style={styles.settingTitle}>{setting.title}</Text>
          <Text style={styles.settingDescription}>{setting.description}</Text>
        </View>
        {setting.hasArrow ? (
          <View style={styles.settingRight}>
            {setting.value && <Text style={styles.settingValue}>{setting.value}</Text>}
            <Ionicons name="chevron-forward" size={20} color={Colors.text.secondary} />
          </View>
        ) : (
          <Switch
            value={switchValue}
            onValueChange={onToggle}
            trackColor={{ false: Colors.border, true: Colors.primary }}
            thumbColor={Colors.white}
          />
        )}
      </TouchableOpacity>
    );
  };

  const renderAccountSetting = (setting: GeneralSetting) => (
    <TouchableOpacity
      key={setting.id}
      style={styles.settingCard}
      onPress={() => handleSettingPress(setting.title)}
      activeOpacity={0.7}
    >
      <View style={styles.settingIconContainer}>
        <Ionicons name={setting.icon as any} size={24} color={Colors.primary} />
      </View>
      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{setting.title}</Text>
        <Text style={styles.settingDescription}>{setting.description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={Colors.text.secondary} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Paramètres</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Section Alertes */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="notifications" size={20} color={Colors.text.primary} />
            <Text style={styles.sectionTitle}>Types d'alertes</Text>
          </View>
          <View style={styles.sectionContent}>
            {alertSettings.map(renderAlertSetting)}
          </View>
          <Text style={styles.sectionFooter}>
            Personnalisez les types d'alertes que vous souhaitez recevoir lors d'un oubli
          </Text>
        </View>

        {/* Section Détection */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="settings" size={20} color={Colors.text.primary} />
            <Text style={styles.sectionTitle}>Détection & Connexion</Text>
          </View>
          <View style={styles.sectionContent}>
            {generalSettings.map((setting, index) => renderGeneralSetting(setting, index))}
          </View>
        </View>

        {/* Section Compte */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="person" size={20} color={Colors.text.primary} />
            <Text style={styles.sectionTitle}>Compte & Partage</Text>
          </View>
          <View style={styles.sectionContent}>
            {accountSettings.map(renderAccountSetting)}
          </View>
        </View>

        {/* Section Support */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="help-circle" size={20} color={Colors.text.primary} />
            <Text style={styles.sectionTitle}>Support</Text>
          </View>
          <View style={styles.sectionContent}>
            {supportSettings.map(renderAccountSetting)}
          </View>
        </View>

        {/* Bouton de déconnexion */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={() =>
            Alert.alert(
              'Déconnexion',
              'Êtes-vous sûr de vouloir vous déconnecter ?',
              [
                { text: 'Annuler', style: 'cancel' },
                { text: 'Déconnexion', style: 'destructive' },
              ]
            )
          }
        >
          <Ionicons name="log-out" size={24} color={Colors.danger} />
          <Text style={styles.logoutText}>Déconnexion</Text>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Guardify v1.0.0</Text>
          <Text style={styles.footerSubtext}>Projet universitaire - 2025</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  sectionContent: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    overflow: 'hidden',
  },
  sectionFooter: {
    fontSize: 13,
    color: Colors.text.secondary,
    marginTop: 8,
    marginHorizontal: 4,
    lineHeight: 18,
  },
  settingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  settingIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text.primary,
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 13,
    color: Colors.text.secondary,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingValue: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    gap: 12,
    marginTop: 16,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.danger,
  },
  footer: {
    alignItems: 'center',
    marginTop: 32,
    paddingVertical: 16,
  },
  footerText: {
    fontSize: 14,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  footerSubtext: {
    fontSize: 12,
    color: Colors.text.light,
    marginTop: 4,
  },
});