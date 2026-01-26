import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { AppStats } from '../types';
import { getStats, formatCurrency, loadSnoozeRecords } from '../utils';

export const StatsScreen: React.FC = () => {
  const [stats, setStats] = useState<AppStats | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async () => {
    const data = await getStats();
    setStats(data);
  };

  useEffect(() => {
    loadStats();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  if (!stats) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>Loading...</Text>
      </View>
    );
  }

  const maxWeekly = Math.max(...stats.weeklySpending, 1);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const getShameLevel = (total: number): { emoji: string; message: string; color: string } => {
    if (total === 0) return { emoji: '🏆', message: 'Sleep Champion!', color: '#34C759' };
    if (total < 10) return { emoji: '😌', message: 'Not too bad...', color: '#34C759' };
    if (total < 50) return { emoji: '😬', message: 'Getting expensive', color: '#FF9500' };
    if (total < 100) return { emoji: '💸', message: 'Your wallet is crying', color: '#FF9500' };
    if (total < 500) return { emoji: '🔥', message: 'Sleep addiction is real', color: '#FF3B30' };
    return { emoji: '☠️', message: 'Seek help immediately', color: '#FF3B30' };
  };

  const shame = getShameLevel(stats.totalSpent);

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FFF" />
      }
    >
      {/* Header Card */}
      <View style={styles.headerCard}>
        <Text style={styles.shameEmoji}>{shame.emoji}</Text>
        <Text style={[styles.shameMessage, { color: shame.color }]}>{shame.message}</Text>
        <Text style={styles.totalSpent}>{formatCurrency(stats.totalSpent)}</Text>
        <Text style={styles.totalLabel}>Total Spent on Snoozing</Text>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.totalSnoozes}</Text>
          <Text style={styles.statLabel}>Total Snoozes</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {stats.totalSnoozes > 0 
              ? formatCurrency(stats.totalSpent / stats.totalSnoozes)
              : '$0'}
          </Text>
          <Text style={styles.statLabel}>Avg per Snooze</Text>
        </View>
      </View>

      {/* Weekly Chart */}
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>This Week's Damage</Text>
        <View style={styles.chart}>
          {stats.weeklySpending.map((amount, index) => (
            <View key={index} style={styles.barContainer}>
              <Text style={styles.barValue}>
                {amount > 0 ? `$${amount.toFixed(0)}` : ''}
              </Text>
              <View 
                style={[
                  styles.bar,
                  { 
                    height: `${(amount / maxWeekly) * 100}%`,
                    backgroundColor: amount > 0 ? '#FF9500' : '#333',
                    minHeight: 4,
                  }
                ]} 
              />
              <Text style={styles.barLabel}>{days[index]}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Fun Facts */}
      <View style={styles.factsCard}>
        <Text style={styles.factsTitle}>What else could you buy?</Text>
        {stats.totalSpent >= 5 && (
          <Text style={styles.factItem}>
            ☕️ {Math.floor(stats.totalSpent / 5)} cups of coffee
          </Text>
        )}
        {stats.totalSpent >= 15 && (
          <Text style={styles.factItem}>
            🍕 {Math.floor(stats.totalSpent / 15)} pizzas
          </Text>
        )}
        {stats.totalSpent >= 50 && (
          <Text style={styles.factItem}>
            🎮 {Math.floor(stats.totalSpent / 50)} indie games
          </Text>
        )}
        {stats.totalSpent >= 1000 && (
          <Text style={styles.factItem}>
            ✈️ {Math.floor(stats.totalSpent / 300)} flights
          </Text>
        )}
        {stats.totalSpent === 0 && (
          <Text style={styles.factItem}>
            🎉 Nothing yet - keep it up!
          </Text>
        )}
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  loading: {
    color: '#666',
    fontSize: 17,
    textAlign: 'center',
    marginTop: 100,
  },
  headerCard: {
    backgroundColor: '#1C1C1E',
    margin: 16,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  shameEmoji: {
    fontSize: 64,
    marginBottom: 8,
  },
  shameMessage: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 16,
  },
  totalSpent: {
    fontSize: 48,
    fontWeight: '700',
    color: '#FFF',
    letterSpacing: -1,
  },
  totalLabel: {
    fontSize: 15,
    color: '#666',
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFF',
  },
  statLabel: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  chartCard: {
    backgroundColor: '#1C1C1E',
    margin: 16,
    borderRadius: 16,
    padding: 20,
  },
  chartTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 20,
  },
  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
  },
  barContainer: {
    alignItems: 'center',
    flex: 1,
    height: '100%',
    justifyContent: 'flex-end',
  },
  barValue: {
    fontSize: 10,
    color: '#FF9500',
    marginBottom: 4,
    fontWeight: '600',
  },
  bar: {
    width: '60%',
    borderRadius: 4,
    marginBottom: 8,
  },
  barLabel: {
    fontSize: 11,
    color: '#666',
  },
  factsCard: {
    backgroundColor: '#1C1C1E',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
  },
  factsTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 16,
  },
  factItem: {
    fontSize: 15,
    color: '#999',
    marginVertical: 6,
  },
});
