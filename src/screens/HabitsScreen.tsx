import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { useApp } from '../context/AppContext';
import { Header } from '../components/common/Header';
import { GlassBackdrop } from '../components/common/GlassBackdrop';
import { HabitTrackerSection } from '../components/habits/HabitTrackerSection';
import { spacing } from '../theme/spacing';

export const HabitsScreen: React.FC = React.memo(() => {
  const { settings } = useApp();
  const isTamil = settings.displayLanguage === 'ta';

  return (
    <GlassBackdrop>
      <Header
        title={isTamil ? 'ஆவிக்குரிய பழக்கங்கள்' : 'Spiritual Habits'}
        subtitle={
          isTamil
            ? 'அன்றாட ஆவிக்குரிய ஒழுக்கங்கள் & நிலைத்தன்மை'
            : 'Daily Disciplines & Consistency Tracker'
        }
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
    paddingTop: spacing.md,
    paddingBottom: 112,
  },
});
