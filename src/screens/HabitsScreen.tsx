import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { useApp } from '../context/AppContext';
import { Header } from '../components/common/Header';
import { GlassBackdrop } from '../components/common/GlassBackdrop';
import { HabitTrackerSection } from '../components/habits/HabitTrackerSection';
import { spacing } from '../theme/spacing';

export const HabitsScreen: React.FC = React.memo(() => {
  const { settings, habitStats } = useApp();
  const isTamil = settings.displayLanguage === 'ta';

  const subtitleText = isTamil
    ? `இன்று ${habitStats.completedToday} / ${habitStats.totalHabits} முடிந்தது · சிறந்த தொடர் ${habitStats.overallBestStreak} நாட்கள்`
    : `${habitStats.completedToday} of ${habitStats.totalHabits} done today · Best streak ${habitStats.overallBestStreak}d`;

  return (
    <GlassBackdrop>
      <Header
        title={isTamil ? 'பழக்கங்கள்' : 'Habits'}
        subtitle={subtitleText}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <HabitTrackerSection />
      </ScrollView>
    </GlassBackdrop>
  );
});

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: 4,
    paddingBottom: 28,
  },
});
