import React, { useMemo } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CalorieHeroCard } from '../components/dashboard/CalorieHeroCard';
import { DailyMissionCard } from '../components/dashboard/DailyMissionCard';
import { HomeHeader } from '../components/dashboard/HomeHeader';
import { HydrationStrip } from '../components/dashboard/HydrationStrip';
import { MacroCardsGrid } from '../components/dashboard/MacroCardsGrid';
import { TodaysMealsSection } from '../components/dashboard/TodaysMealsSection';
import { WeeklyDiscoverySection } from '../components/dashboard/WeeklyDiscoverySection';
import { summarizeDailyLog } from '../engine/nutrition';
import { useChopwellStore } from '../store/useChopwellStore';
import { getLagosDateString } from '../utils/date';

export const HomeScreen: React.FC = () => {
  const profile = useChopwellStore((s) => s.profile);
  const selectedDate = useChopwellStore((s) => s.selectedDate);
  const setSelectedDate = useChopwellStore((s) => s.setSelectedDate);
  const foods = useChopwellStore((s) => s.foods);
  const foodLogs = useChopwellStore((s) => s.foodLogs);
  const waterLogs = useChopwellStore((s) => s.waterLogs);
  const dailyMissions = useChopwellStore((s) => s.dailyMissions);
  const userXP = useChopwellStore((s) => s.userXP);
  const userStreak = useChopwellStore((s) => s.userStreak);
  const logWater = useChopwellStore((s) => s.logWater);

  const todayStr = getLagosDateString();
  const isToday = selectedDate === todayStr;

  const dayFoodLogs = useMemo(
    () => foodLogs.filter((f) => f.date === selectedDate),
    [foodLogs, selectedDate]
  );
  const dayWaterLogs = useMemo(
    () => waterLogs.filter((w) => w.date === selectedDate),
    [waterLogs, selectedDate]
  );

  const summary = useMemo(
    () => summarizeDailyLog(dayFoodLogs, dayWaterLogs),
    [dayFoodLogs, dayWaterLogs]
  );

  const goal = profile?.goal;

  return (
    <MotionConfig reducedMotion="user">
      <div className="px-5 pt-5 pb-8 space-y-5">
        <HomeHeader
          name={profile?.name || 'Friend'}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          totalXP={userXP.totalXP}
          mealStreak={userStreak.mealLoggingStreak}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={selectedDate}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-5"
          >
            <CalorieHeroCard
              consumedCalories={summary.totalCalories}
              targetCalories={goal?.dailyCalorieTarget}
              mealsLoggedCount={dayFoodLogs.length}
              categoriesCount={summary.categoriesLogged.length}
              isToday={isToday}
            />

            <MacroCardsGrid
              proteinG={summary.totalProtein}
              proteinTargetG={goal?.proteinTargetG ?? 65}
              carbsG={summary.totalCarbs}
              carbsTargetG={goal?.carbsTargetG ?? 220}
              fatG={summary.totalFat}
              fatTargetG={goal?.fatTargetG ?? 65}
            />

            <DailyMissionCard
              missions={dailyMissions}
              onQuickWater={() => logWater('Cup', 250)}
            />

            <HydrationStrip
              totalWaterMl={summary.totalWaterMl}
              waterTargetMl={goal?.waterTargetMl ?? 2250}
              onLogWater={(label, ml) => logWater(label, ml)}
            />

            <TodaysMealsSection
              dayFoodLogs={dayFoodLogs}
              mealTotals={summary.mealTotals}
            />

            <WeeklyDiscoverySection
              foods={foods}
              foodLogs={foodLogs}
              selectedDate={selectedDate}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
};
