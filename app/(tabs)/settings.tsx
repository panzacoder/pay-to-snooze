import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Linking } from 'react-native';
import { useSettingsStore } from '../../src/stores';
import { PunishmentTier } from '../../src/types';
import { getTierDisplayName, getTierProgression } from '../../src/utils/pricing';

const TIERS: PunishmentTier[] = ['easy', 'medium', 'hard'];

export default function SettingsScreen() {
  const { punishmentTier, setPunishmentTier } = useSettingsStore();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Punishment Level</Text>
        {TIERS.map((tier) => (
          <Pressable
            key={tier}
            style={[styles.tierOption, punishmentTier === tier && styles.tierOptionSelected]}
            onPress={() => setPunishmentTier(tier)}
          >
            <View style={styles.tierHeader}>
              <View style={[styles.radio, punishmentTier === tier && styles.radioSelected]} />
              <Text style={styles.tierName}>{getTierDisplayName(tier)}</Text>
            </View>
            <Text style={styles.tierProgression}>{getTierProgression(tier)}</Text>
          </Pressable>
        ))}
        <Text style={styles.tierNote}>Resets daily at midnight.</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <Pressable style={styles.linkRow} onPress={() => Linking.openURL('https://example.com/privacy')}>
          <Text style={styles.linkText}>Privacy Policy</Text>
        </Pressable>
        <Pressable style={styles.linkRow} onPress={() => Linking.openURL('https://example.com/terms')}>
          <Text style={styles.linkText}>Terms of Service</Text>
        </Pressable>
      </View>

      <View style={styles.footer}>
        <Text style={styles.version}>Pay to Snooze v2.0.0</Text>
        <Text style={styles.credit}>Based on the viral tweet by @Karim_RC</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  section: { padding: 16, marginBottom: 16 },
  sectionTitle: {
    color: '#8E8E93',
    fontSize: 13,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  tierOption: {
    backgroundColor: '#1C1C1E',
    borderRadius: 10,
    padding: 16,
    marginBottom: 8,
  },
  tierOptionSelected: {
    borderWidth: 2,
    borderColor: '#FF9500',
  },
  tierHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#666',
    marginRight: 12,
  },
  radioSelected: {
    borderColor: '#FF9500',
    backgroundColor: '#FF9500',
  },
  tierName: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '500',
  },
  tierProgression: {
    color: '#8E8E93',
    fontSize: 13,
    marginLeft: 34,
  },
  tierNote: {
    color: '#666',
    fontSize: 13,
    marginTop: 8,
    textAlign: 'center',
  },
  linkRow: {
    backgroundColor: '#1C1C1E',
    borderRadius: 10,
    padding: 16,
    marginBottom: 8,
  },
  linkText: {
    color: '#007AFF',
    fontSize: 17,
  },
  footer: {
    alignItems: 'center',
    padding: 32,
  },
  version: {
    color: '#8E8E93',
    fontSize: 13,
  },
  credit: {
    color: '#666',
    fontSize: 11,
    marginTop: 4,
  },
});
