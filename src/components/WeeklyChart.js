import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING } from '../constants/theme';
import { useApp } from '../context/AppContext';

export default function WeeklyChart({ data = [] }) {
  const { theme } = useApp();
  const maxVal = Math.max(1, ...data.map((d) => d.count));

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Weekly Productivity
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>
          Last 7 days
        </Text>
      </View>

      <View style={styles.chartRow}>
        {data.map((item) => {
          const barHeight = Math.max(6, Math.round((item.count / maxVal) * 72));
          const isActive = item.count > 0;
          return (
            <View key={item.dateISO} style={styles.barCol}>
              <Text style={[styles.countLabel, { color: theme.colors.textSecondary }]}>
                {item.count > 0 ? item.count : ''}
              </Text>
              <View
                style={[
                  styles.barTrack,
                  { backgroundColor: theme.colors.surfaceSecondary },
                ]}
              >
                <View
                  style={[
                    styles.barFill,
                    {
                      height: barHeight,
                      backgroundColor: isActive
                        ? theme.colors.primary
                        : theme.colors.border,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.dayLabel, { color: theme.colors.textMuted }]}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
  },
  chartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 112,
    paddingTop: SPACING.sm,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  countLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
    height: 14,
  },
  barTrack: {
    width: 18,
    height: 72,
    borderRadius: RADIUS.full,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: RADIUS.full,
  },
  dayLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 6,
  },
});
