// app/(tabs)/index.tsx

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import Colors from '../../constants/colors';
import { useObjects } from '../../context/ObjectsContext';

export default function HomeScreen() {
  const router = useRouter();
  
  // Utilisation du Context
  const { 
    objects, 
    removeObject, 
    toggleAlert, 
    connectedCount, 
    alertsEnabledCount, 
    lowBatteryCount 
  } = useObjects();

  const [refreshing, setRefreshing] = useState(false);
  const [selectedObject, setSelectedObject] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Rafraîchir la liste
  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      Alert.alert('✅ Actualisé', 'Liste des objets mise à jour');
    }, 1500);
  };

  // Ouvrir le détail d'un objet
  const handleObjectPress = (object: any) => {
    setSelectedObject(object);
    setModalVisible(true);
  };

  // Faire sonner l'objet
  const handleRing = (object: any) => {
    if (!object.isConnected) {
      Alert.alert('❌ Erreur', 'L\'objet n\'est pas connecté');
      return;
    }
    Alert.alert('🔔 Sonnerie', `${object.name} sonne maintenant !`);
  };

  // Localiser l'objet
  const handleLocate = (object: any) => {
    if (object.isConnected) {
      Alert.alert(
        '📍 Localisation',
        `${object.name} est à environ ${object.distance}m de vous`
      );
    } else {
      Alert.alert(
        '📍 Dernière position connue',
        `${object.name} a été vu pour la dernière fois ${object.lastSeen}`
      );
    }
  };

  // Supprimer un objet
  const handleDelete = (objectId: string) => {
    Alert.alert(
      '⚠️ Supprimer',
      'Êtes-vous sûr de vouloir supprimer cet objet ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            removeObject(objectId);
            setModalVisible(false);
            Alert.alert('✅ Supprimé', 'L\'objet a été retiré de la liste');
          },
        },
      ]
    );
  };

  // Filtrer les objets selon la recherche
  const filteredObjects = objects.filter(obj =>
    obj.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Obtenir la qualité du signal
  const getSignalQuality = (rssi?: number) => {
    if (!rssi) return { text: 'Aucun', color: Colors.text.secondary };
    if (rssi > -50) return { text: 'Excellent', color: Colors.secondary };
    if (rssi > -60) return { text: 'Bon', color: Colors.primary };
    if (rssi > -70) return { text: 'Moyen', color: Colors.warning };
    return { text: 'Faible', color: Colors.danger };
  };

  const renderObject = ({ item }: { item: any }) => {
    const signal = getSignalQuality(item.rssi);

    return (
      <TouchableOpacity
        style={styles.objectCard}
        onPress={() => handleObjectPress(item)}
        activeOpacity={0.7}
      >
        {!item.isConnected && (
          <View style={styles.disconnectedBadge}>
            <Text style={styles.disconnectedText}>Déconnecté</Text>
          </View>
        )}

        <View style={styles.objectIconContainer}>
          <Ionicons
            name={item.icon as any}
            size={32}
            color={item.isConnected ? Colors.primary : Colors.text.secondary}
          />
          {item.alertEnabled && (
            <View style={styles.alertBadge}>
              <Ionicons name="notifications" size={12} color={Colors.white} />
            </View>
          )}
        </View>

        <View style={styles.objectInfo}>
          <Text style={styles.objectName}>{item.name}</Text>
          
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: item.isConnected
                    ? Colors.secondary
                    : Colors.danger,
                },
              ]}
            />
            <Text style={styles.statusText}>
              {item.isConnected
                ? `${item.distance}m - Signal ${signal.text}`
                : item.lastSeen || 'Déconnecté'}
            </Text>
          </View>

          <View style={styles.batteryBar}>
            <View
              style={[
                styles.batteryFill,
                {
                  width: `${item.battery}%`,
                  backgroundColor:
                    item.battery! > 50
                      ? Colors.secondary
                      : item.battery! > 20
                      ? Colors.warning
                      : Colors.danger,
                },
              ]}
            />
          </View>
        </View>

        <View style={styles.rightSection}>
          <View style={styles.batteryContainer}>
            <Ionicons
              name={
                item.battery! > 50
                  ? 'battery-full'
                  : item.battery! > 20
                  ? 'battery-half'
                  : 'battery-dead'
              }
              size={24}
              color={
                item.battery! > 50
                  ? Colors.secondary
                  : item.battery! > 20
                  ? Colors.warning
                  : Colors.danger
              }
            />
            <Text style={styles.batteryText}>{item.battery}%</Text>
          </View>

          {item.isConnected && (
            <TouchableOpacity
              style={styles.ringButton}
              onPress={() => handleRing(item)}
            >
              <Ionicons name="notifications-outline" size={20} color={Colors.primary} />
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="radio" size={24} color={Colors.primary} />
          <Text style={styles.statNumber}>{connectedCount}</Text>
          <Text style={styles.statLabel}>Connectés</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="notifications" size={24} color={Colors.secondary} />
          <Text style={styles.statNumber}>{alertsEnabledCount}</Text>
          <Text style={styles.statLabel}>Alertes actives</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons
            name="battery-dead"
            size={24}
            color={lowBatteryCount > 0 ? Colors.danger : Colors.text.secondary}
          />
          <Text style={styles.statNumber}>{lowBatteryCount}</Text>
          <Text style={styles.statLabel}>Batterie faible</Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={Colors.text.secondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher un objet..."
          placeholderTextColor={Colors.text.secondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={Colors.text.secondary} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Mes Objets</Text>
        <TouchableOpacity onPress={() => setEditMode(!editMode)}>
          <Text style={styles.editButton}>{editMode ? 'Terminé' : 'Modifier'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Guardify</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="settings-outline" size={24} color={Colors.text.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={filteredObjects}
        renderItem={renderObject}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="cube-outline" size={64} color={Colors.text.secondary} />
            <Text style={styles.emptyText}>
              {searchQuery ? 'Aucun objet trouvé' : 'Aucun objet ajouté'}
            </Text>
            <Text style={styles.emptySubtext}>
              {searchQuery
                ? 'Essayez une autre recherche'
                : 'Appuyez sur + pour ajouter votre premier objet'}
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.8}
        onPress={() => router.push('/add-object')}
      >
        <Ionicons name="add" size={32} color={Colors.white} />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedObject && (
              <>
                <View style={styles.modalHeader}>
                  <View style={styles.modalIconContainer}>
                    <Ionicons
                      name={selectedObject.icon as any}
                      size={48}
                      color={Colors.primary}
                    />
                  </View>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setModalVisible(false)}
                  >
                    <Ionicons name="close" size={28} color={Colors.text.primary} />
                  </TouchableOpacity>
                </View>

                <Text style={styles.modalTitle}>{selectedObject.name}</Text>

                <View style={styles.modalInfoContainer}>
                  <View style={styles.modalInfoRow}>
                    <Text style={styles.modalInfoLabel}>État</Text>
                    <View style={styles.modalInfoValue}>
                      <View
                        style={[
                          styles.statusDot,
                          {
                            backgroundColor: selectedObject.isConnected
                              ? Colors.secondary
                              : Colors.danger,
                          },
                        ]}
                      />
                      <Text style={styles.modalInfoText}>
                        {selectedObject.isConnected ? 'Connecté' : 'Déconnecté'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.modalInfoRow}>
                    <Text style={styles.modalInfoLabel}>Batterie</Text>
                    <Text style={styles.modalInfoText}>{selectedObject.battery}%</Text>
                  </View>

                  {selectedObject.isConnected && (
                    <>
                      <View style={styles.modalInfoRow}>
                        <Text style={styles.modalInfoLabel}>Distance</Text>
                        <Text style={styles.modalInfoText}>
                          ~{selectedObject.distance}m
                        </Text>
                      </View>

                      <View style={styles.modalInfoRow}>
                        <Text style={styles.modalInfoLabel}>Signal</Text>
                        <Text style={styles.modalInfoText}>
                          {getSignalQuality(selectedObject.rssi).text} (
                          {selectedObject.rssi} dBm)
                        </Text>
                      </View>
                    </>
                  )}

                 <View style={styles.modalInfoRow}>
  <Text style={styles.modalInfoLabel}>Alertes</Text>
  <Switch
    value={objects.find(obj => obj.id === selectedObject.id)?.alertEnabled || false}
    onValueChange={() => toggleAlert(selectedObject.id)}
    trackColor={{ false: Colors.border, true: Colors.primary }}
    thumbColor={Colors.white}
  />
</View>
                </View>

                <View style={styles.modalActions}>
                  {selectedObject.isConnected && (
                    <>
                      <TouchableOpacity
                        style={[styles.modalButton, styles.primaryButton]}
                        onPress={() => handleRing(selectedObject)}
                      >
                        <Ionicons name="notifications" size={24} color={Colors.white} />
                        <Text style={styles.modalButtonText}>Faire sonner</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.modalButton, styles.secondaryButton]}
                        onPress={() => handleLocate(selectedObject)}
                      >
                        <Ionicons name="location" size={24} color={Colors.primary} />
                        <Text style={[styles.modalButtonText, styles.secondaryButtonText]}>
                          Localiser
                        </Text>
                      </TouchableOpacity>
                    </>
                  )}

                  <TouchableOpacity
                    style={[styles.modalButton, styles.dangerButton]}
                    onPress={() => handleDelete(selectedObject.id)}
                  >
                    <Ionicons name="trash" size={24} color={Colors.danger} />
                    <Text style={[styles.modalButtonText, styles.dangerButtonText]}>
                      Supprimer
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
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
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text.primary,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContainer: {
    paddingBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: Colors.text.primary,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  editButton: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '500',
  },
  listContainer: {
    padding: 16,
  },
  objectCard: {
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
    position: 'relative',
  },
  disconnectedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: Colors.danger,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  disconnectedText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: '600',
  },
  objectIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    position: 'relative',
  },
  alertBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  objectInfo: {
    flex: 1,
  },
  objectName: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 6,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 13,
    color: Colors.text.secondary,
  },
  batteryBar: {
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  batteryFill: {
    height: '100%',
    borderRadius: 2,
  },
  rightSection: {
    alignItems: 'center',
    gap: 8,
  },
  batteryContainer: {
    alignItems: 'center',
  },
  batteryText: {
    fontSize: 11,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  ringButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text.primary,
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 24,
    paddingHorizontal: 24,
    paddingBottom: 40,
    minHeight: 500,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginBottom: 24,
  },
  modalInfoContainer: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  modalInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalInfoLabel: {
    fontSize: 16,
    color: Colors.text.secondary,
  },
  modalInfoValue: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalInfoText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  modalActions: {
    gap: 12,
  },
  modalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
  },
  secondaryButton: {
    backgroundColor: Colors.background,
  },
  dangerButton: {
    backgroundColor: Colors.background,
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.white,
  },
  secondaryButtonText: {
    color: Colors.primary,
  },
  dangerButtonText: {
    color: Colors.danger,
  },
});