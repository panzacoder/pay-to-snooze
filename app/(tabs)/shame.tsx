import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSnoozeStore } from '../../src/stores';
import {
  calculateStats,
  getShameLevel,
  getNextShameLevel,
  getCouldHaveBought,
} from '../../src/utils/stats';

export default function ShameScreen() {
  const { records } = useSnoozeStore();

  const stats = useMemo(() => calculateStats(records), [records]);
  const shameLevel = useMemo(() => getShameLevel(stats.totalSpent), [stats.totalSpent]);
  const nextLevel = useMemo(() => getNextShameLevel(stats.totalSpent), [stats.totalSpent]);
  const couldHaveBought = useMemo(() => getCouldHaveBought(stats.totalSpent), [stats.totalSpent]);

  const maxWeeklySpend = Math.max(...stats.weeklySpending.map((d) => d.amount), 1);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.totalSection}>
        <Text style={styles.totalAmount}>${stats.totalSpent.toFixed(2)}</Text>
        <Text style={styles.totalLabel}>Total Snooze Spending</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>This Week</Text>
        <View style={styles.chartContainer}>
          {stats.weeklySpending.map((day, index) => {
            const height = Math.max((day.amount / maxWeeklySpend) * 100, 4);
            const dayName = new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' }).charAt(0);
            return (
              <View key={index} style={styles.barContainer}>
                <View style={[styles.bar, { height }]} />
                <Text style={styles.barLabel}>{dayName}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Shame Level</Text>
        <View style={styles.shameLevelContainer}>
          <Text style={styles.shameEmoji}>{shameLevel.emoji}</Text>
          <View>
            <Text style={styles.shameName}>{shameLevel.name}</Text>
            {nextLevel && (
              <Text style={styles.nextLevel}>
                ${nextLevel.minSpent - stats.totalSpent} more until "{nextLevel.name}"
              </Text>
            )}
          </View>
        </View>
      </View>

      {couldHaveBought.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>You Could Have Bought</Text>
          {couldHaveBought.slice(0, 3).map((item, index) => (
            <View key={index} style={styles.itemRow}>
              <Text style={styles.itemEmoji}>{item.emoji}</Text>
              <Text style={styles.itemText}>{item.count} {item.item}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  totalSection: { alignItems: 'center', padding: 32 },
  totalAmount: { fontSize: 64, fontWeight: '700', color: '#FFF' },
  totalLabel: { fontSize: 15, color: '#8E8E93', marginTop: 4 },
  section: { padding: 16, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#333' },
  sectionTitle: { fontSize: 17, fontWeight: '600', color: '#FFF', marginBottom: 16 },
  chartContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120 },
  barContainer: { alignItems: 'center', flex: 1 },
  bar: { width: 32, backgroundColor: '#FF9500', borderRadius: 4, minHeight: 4 },
  barLabel: { fontSize: 11, color: '#8E8E93', marginTop: 4 },
  shameLevelContainer: { flexDirection: 'row', alignItems: 'center' },
  shameEmoji: { fontSize: 48, marginRight: 16 },
  shameName: { fontSize: 20, fontWeight: '500', color: '#FFF' },
  nextLevel: { fontSize: 13, color: '#8E8E93', marginTop: 4 },
  itemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  itemEmoji: { fontSize: 20, marginRight: 12 },
  itemText: { fontSize: 15, color: '#8E8E93' },
});
