// Exact 7-day MuscleHub workout catalog matching WorkoutsActivity, WorkoutOverviewActivity, and HistoryActivity

export const WORKOUT_DAYS = [
  {
    id: 'day1',
    dayNumber: 1,
    title: 'Day 1: Full Body Blast',
    duration: '45 min',
    exercisesCountText: '4 exercises',
    exercises: [
      { name: 'Squats', overviewDetails: '3 sets • 12 reps • 60s rest', historyDetails: '3 sets x 12 reps', defaultReps: '12', restSeconds: 60 },
      { name: 'Push-ups', overviewDetails: '3 sets • 15 reps • 45s rest', historyDetails: '3 sets x 15 reps', defaultReps: '15', restSeconds: 45 },
      { name: 'Dumbbell Rows', overviewDetails: '3 sets • 10 reps • 60s rest', historyDetails: '3 sets x 10 reps', defaultReps: '10', restSeconds: 60 },
      { name: 'Plank', overviewDetails: '3 sets • 45s • 30s rest', historyDetails: '3 sets x 45 sec', defaultReps: '45s', restSeconds: 30 },
    ],
  },
  {
    id: 'day2',
    dayNumber: 2,
    title: 'Day 2: Upper Body Focus',
    duration: '50 min',
    exercisesCountText: '4 exercises',
    exercises: [
      { name: 'Bench Press', overviewDetails: '4 sets • 8 reps • 90s rest', historyDetails: '4 sets x 8 reps', defaultReps: '8', restSeconds: 90 },
      { name: 'Lat Pulldowns', overviewDetails: '3 sets • 12 reps • 60s rest', historyDetails: '3 sets x 12 reps', defaultReps: '12', restSeconds: 60 },
      { name: 'Shoulder Press', overviewDetails: '3 sets • 10 reps • 60s rest', historyDetails: '3 sets x 10 reps', defaultReps: '10', restSeconds: 60 },
      { name: 'Bicep Curls', overviewDetails: '3 sets • 15 reps • 45s rest', historyDetails: '3 sets x 15 reps', defaultReps: '15', restSeconds: 45 },
    ],
  },
  {
    id: 'day3',
    dayNumber: 3,
    title: 'Day 3: Leg Power',
    duration: '60 min',
    exercisesCountText: '4 exercises',
    exercises: [
      { name: 'Deadlifts', overviewDetails: '4 sets • 6 reps • 120s rest', historyDetails: '4 sets x 6 reps', defaultReps: '6', restSeconds: 120 },
      { name: 'Leg Extensions', overviewDetails: '3 sets • 12 reps • 45s rest', historyDetails: '3 sets x 12 reps', defaultReps: '12', restSeconds: 45 },
      { name: 'Lying Leg Curls', overviewDetails: '3 sets • 12 reps • 45s rest', historyDetails: '3 sets x 12 reps', defaultReps: '12', restSeconds: 45 },
      { name: 'Calf Raises', overviewDetails: '4 sets • 20 reps • 30s rest', historyDetails: '4 sets x 20 reps', defaultReps: '20', restSeconds: 30 },
    ],
  },
  {
    id: 'day4',
    dayNumber: 4,
    title: 'Day 4: Core & Cardio',
    duration: '40 min',
    exercisesCountText: '4 exercises',
    exercises: [
      { name: 'Russian Twists', overviewDetails: '3 sets • 30 reps • 30s rest', historyDetails: '3 sets x 30 reps', defaultReps: '30', restSeconds: 30 },
      { name: 'Mountain Climbers', overviewDetails: '3 sets • 45s • 30s rest', historyDetails: '3 sets x 45 sec', defaultReps: '45s', restSeconds: 30 },
      { name: 'Leg Raises', overviewDetails: '3 sets • 15 reps • 30s rest', historyDetails: '3 sets x 15 reps', defaultReps: '15', restSeconds: 30 },
      { name: 'Burpees', overviewDetails: '3 sets • 12 reps • 60s rest', historyDetails: '3 sets x 12 reps', defaultReps: '12', restSeconds: 60 },
    ],
  },
  {
    id: 'day5',
    dayNumber: 5,
    title: 'Day 5: Push Day',
    duration: '55 min',
    exercisesCountText: '4 exercises',
    exercises: [
      { name: 'Incline Bench', overviewDetails: '3 sets • 10 reps • 90s rest', historyDetails: '3 sets x 10 reps', defaultReps: '10', restSeconds: 90 },
      { name: 'Tricep Dips', overviewDetails: '3 sets • 12 reps • 60s rest', historyDetails: '3 sets x 12 reps', defaultReps: '12', restSeconds: 60 },
      { name: 'Lateral Raises', overviewDetails: '3 sets • 15 reps • 45s rest', historyDetails: '3 sets x 15 reps', defaultReps: '15', restSeconds: 45 },
      { name: 'Chest Flys', overviewDetails: '3 sets • 12 reps • 60s rest', historyDetails: '3 sets x 12 reps', defaultReps: '12', restSeconds: 60 },
    ],
  },
  {
    id: 'day6',
    dayNumber: 6,
    title: 'Day 6: Pull Day',
    duration: '55 min',
    exercisesCountText: '4 exercises',
    exercises: [
      { name: 'Pull-ups', overviewDetails: '3 sets • Max reps • 90s rest', historyDetails: '3 sets x Max reps', defaultReps: 'Max', restSeconds: 90 },
      { name: 'Face Pulls', overviewDetails: '3 sets • 15 reps • 45s rest', historyDetails: '3 sets x 15 reps', defaultReps: '15', restSeconds: 45 },
      { name: 'Hammer Curls', overviewDetails: '3 sets • 12 reps • 45s rest', historyDetails: '3 sets x 12 reps', defaultReps: '12', restSeconds: 45 },
      { name: 'Shrugs', overviewDetails: '3 sets • 15 reps • 60s rest', historyDetails: '3 sets x 15 reps', defaultReps: '15', restSeconds: 60 },
    ],
  },
  {
    id: 'day7',
    dayNumber: 7,
    title: 'Day 7: Active Recovery',
    duration: '30 min',
    exercisesCountText: '4 exercises',
    exercises: [
      { name: 'Yoga Flow', overviewDetails: '1 set • 20 min • N/A rest', historyDetails: '1 set x 20 min', defaultReps: '20m', restSeconds: 30 },
      { name: 'Foam Rolling', overviewDetails: '1 set • 10 min • N/A rest', historyDetails: '1 set x 10 min', defaultReps: '10m', restSeconds: 30 },
      { name: 'Walking', overviewDetails: '1 set • 30 min • N/A rest', historyDetails: '1 set x 30 min', defaultReps: '30m', restSeconds: 30 },
      { name: 'Bird Dog', overviewDetails: '3 sets • 12 reps • 30s rest', historyDetails: '3 sets x 12 reps', defaultReps: '12', restSeconds: 30 },
    ],
  },
];

export const EQUIPMENT_AI_LABELS = [
  'Dumbbells',
  'Elliptical Machine',
  'Home Machine',
  'Recumbent Bike',
];

export function getWorkoutById(id) {
  return WORKOUT_DAYS.find((d) => d.id === id) || WORKOUT_DAYS[0];
}
