package com.example.musclehub;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;

import java.util.Locale;

public class HistoryActivity extends AppCompatActivity {

    private LinearLayout llHistoryList;
    private SharedPreferences prefs;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_history);

        prefs = getSharedPreferences("WORKOUT_PREFS", Context.MODE_PRIVATE);

        findViewById(R.id.btn_back).setOnClickListener(v -> getOnBackPressedDispatcher().onBackPressed());

        llHistoryList = findViewById(R.id.ll_history_list);

        // Reset All Button Logic
        View btnResetAll = findViewById(R.id.btn_reset_all);
        if (btnResetAll != null) {
            btnResetAll.setOnClickListener(v -> {
                prefs.edit().clear().apply();
                loadHistory();
                Toast.makeText(this, "History reset successfully", Toast.LENGTH_SHORT).show();
            });
        }
        
        loadHistory();
    }

    private void loadHistory() {
        llHistoryList.removeAllViews();

        int completedCount = 0;

        // Day 1
        completedCount += addWorkoutCard("Day 1: Full Body Blast", 
                new String[]{"Squats", "Push-ups", "Dumbbell Rows", "Plank"}, 
                new String[]{"3 sets x 12 reps", "3 sets x 15 reps", "3 sets x 10 reps", "3 sets x 45 sec"});
        
        // Day 2
        completedCount += addWorkoutCard("Day 2: Upper Body Focus", 
                new String[]{"Bench Press", "Lat Pulldowns", "Shoulder Press", "Bicep Curls"}, 
                new String[]{"4 sets x 8 reps", "3 sets x 12 reps", "3 sets x 10 reps", "3 sets x 15 reps"});
        
        // Day 3
        completedCount += addWorkoutCard("Day 3: Leg Power", 
                new String[]{"Deadlifts", "Leg Extensions", "Lying Leg Curls", "Calf Raises"}, 
                new String[]{"4 sets x 6 reps", "3 sets x 12 reps", "3 sets x 12 reps", "4 sets x 20 reps"});
        
        // Day 4
        completedCount += addWorkoutCard("Day 4: Core & Cardio", 
                new String[]{"Russian Twists", "Mountain Climbers", "Leg Raises", "Burpees"}, 
                new String[]{"3 sets x 30 reps", "3 sets x 45 sec", "3 sets x 15 reps", "3 sets x 12 reps"});
        
        // Day 5
        completedCount += addWorkoutCard("Day 5: Push Day", 
                new String[]{"Incline Bench", "Tricep Dips", "Lateral Raises", "Chest Flys"}, 
                new String[]{"3 sets x 10 reps", "3 sets x 12 reps", "3 sets x 15 reps", "3 sets x 12 reps"});
        
        // Day 6
        completedCount += addWorkoutCard("Day 6: Pull Day", 
                new String[]{"Pull-ups", "Face Pulls", "Hammer Curls", "Shrugs"}, 
                new String[]{"3 sets x Max reps", "3 sets x 15 reps", "3 sets x 12 reps", "3 sets x 15 reps"});
        
        // Day 7
        completedCount += addWorkoutCard("Day 7: Active Recovery", 
                new String[]{"Yoga Flow", "Foam Rolling", "Walking", "Bird Dog"}, 
                new String[]{"1 set x 20 min", "1 set x 10 min", "1 set x 30 min", "3 sets x 12 reps"});

        // Update stats
        TextView tvTotal = findViewById(R.id.tv_total_workouts);
        if (tvTotal != null) tvTotal.setText(String.valueOf(completedCount));
        
        TextView tvPct = findViewById(R.id.tv_completion_pct);
        if (tvPct != null) {
            int pct = (completedCount * 100) / 7;
            tvPct.setText(String.format(Locale.getDefault(), "%d%%", pct));
        }

        TextView tvPoints = findViewById(R.id.tv_total_points);
        if (tvPoints != null) tvPoints.setText(String.valueOf(completedCount * 10));
    }

    private int addWorkoutCard(String title, String[] exercises, String[] details) {
        View cardView = LayoutInflater.from(this).inflate(R.layout.item_workout_history_card, llHistoryList, false);
        
        TextView tvDay = cardView.findViewById(R.id.tv_day_title);
        tvDay.setText(title);
        
        TextView tvBadge = cardView.findViewById(R.id.tv_completed_badge);
        View progressBar = cardView.findViewById(R.id.v_progress_bar);
        TextView tvProgressCount = cardView.findViewById(R.id.tv_progress_count);
        LinearLayout llExercises = cardView.findViewById(R.id.ll_exercises_container);
        View llReset = cardView.findViewById(R.id.ll_reset);

        int doneInCard = 0;
        for (int i = 0; i < exercises.length; i++) {
            boolean isExDone = prefs.getBoolean("EX_DONE_" + title + "_" + exercises[i], false);
            if (isExDone) doneInCard++;
            
            final String exName = exercises[i];
            View row = addExerciseRow(llExercises, exName, details[i], isExDone);
            
            // Toggle exercise completion on click
            row.setOnClickListener(v -> {
                boolean currentlyDone = prefs.getBoolean("EX_DONE_" + title + "_" + exName, false);
                prefs.edit().putBoolean("EX_DONE_" + title + "_" + exName, !currentlyDone).apply();
                
                // If all exercises are done, mark the day as completed
                checkAndSetDayCompletion(title, exercises);
                
                loadHistory(); // Refresh UI
            });
        }

        // Reset Button Logic for individual card
        if (llReset != null) {
            llReset.setOnClickListener(v -> {
                SharedPreferences.Editor editor = prefs.edit();
                for (String ex : exercises) {
                    editor.remove("EX_DONE_" + title + "_" + ex);
                }
                editor.remove("COMPLETED_" + title);
                editor.apply();
                loadHistory(); // Refresh UI
            });
        }

        boolean isDayCompleted = (doneInCard == exercises.length);
        
        if (isDayCompleted) {
            tvBadge.setVisibility(View.VISIBLE);
            progressBar.setBackgroundColor(Color.parseColor("#6366F1")); // Indigo
            tvProgressCount.setText(String.format(Locale.getDefault(), "%d/%d exercises", doneInCard, exercises.length));
            cardView.setAlpha(1.0f);
        } else {
            tvBadge.setVisibility(View.GONE);
            progressBar.setBackgroundColor(Color.parseColor("#E5E7EB")); // Light gray
            tvProgressCount.setText(String.format(Locale.getDefault(), "%d/%d exercises", doneInCard, exercises.length));
            cardView.setAlpha(0.8f);
        }

        llHistoryList.addView(cardView);
        return isDayCompleted ? 1 : 0;
    }

    private void checkAndSetDayCompletion(String dayTitle, String[] exercises) {
        boolean allDone = true;
        for (String ex : exercises) {
            if (!prefs.getBoolean("EX_DONE_" + dayTitle + "_" + ex, false)) {
                allDone = false;
                break;
            }
        }
        prefs.edit().putBoolean("COMPLETED_" + dayTitle, allDone).apply();
    }

    private View addExerciseRow(LinearLayout container, String name, String details, boolean isCompleted) {
        View row = LayoutInflater.from(this).inflate(R.layout.item_history_exercise, container, false);
        TextView tvName = row.findViewById(R.id.tv_exercise_name);
        TextView tvDetails = row.findViewById(R.id.tv_exercise_details);
        ImageView ivCheck = row.findViewById(R.id.iv_check_icon);
        
        tvName.setText(name);
        tvDetails.setText(details);
        
        if (isCompleted) {
            row.setBackgroundTintList(ColorStateList.valueOf(Color.parseColor("#F0FDF4"))); // Light green bg
            ivCheck.setBackgroundTintList(ColorStateList.valueOf(Color.parseColor("#121926"))); // Dark check bg
            ivCheck.setImageTintList(ColorStateList.valueOf(Color.WHITE));
        } else {
            row.setBackgroundTintList(ColorStateList.valueOf(Color.parseColor("#F9FAFB")));
            ivCheck.setBackgroundTintList(ColorStateList.valueOf(Color.parseColor("#E5E7EB")));
            ivCheck.setImageTintList(ColorStateList.valueOf(Color.TRANSPARENT));
        }
        
        container.addView(row);
        return row;
    }
}
