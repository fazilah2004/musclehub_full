package com.example.musclehub;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;
import com.google.android.material.button.MaterialButton;

public class WorkoutsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_workouts);

        // Back Button
        ImageView btnBack = findViewById(R.id.btn_back);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> onBackPressed());
        }

        setupWorkoutButtons();
    }

    @Override
    protected void onResume() {
        super.onResume();
        updateWorkoutStatus();
    }

    private void setupWorkoutButtons() {
        findViewById(R.id.btn_day1).setOnClickListener(v -> openWorkoutOverview("Day 1: Full Body Blast", "45 min", "4 exercises"));
        findViewById(R.id.btn_day2).setOnClickListener(v -> openWorkoutOverview("Day 2: Upper Body Focus", "50 min", "4 exercises"));
        findViewById(R.id.btn_day3).setOnClickListener(v -> openWorkoutOverview("Day 3: Leg Power", "60 min", "4 exercises"));
        findViewById(R.id.btn_day4).setOnClickListener(v -> openWorkoutOverview("Day 4: Core & Cardio", "40 min", "4 exercises"));
        findViewById(R.id.btn_day5).setOnClickListener(v -> openWorkoutOverview("Day 5: Push Day", "55 min", "4 exercises"));
        findViewById(R.id.btn_day6).setOnClickListener(v -> openWorkoutOverview("Day 6: Pull Day", "55 min", "4 exercises"));
        findViewById(R.id.btn_day7).setOnClickListener(v -> openWorkoutOverview("Day 7: Active Recovery", "30 min", "4 exercises"));
    }

    private void openWorkoutOverview(String title, String duration, String exercises) {
        Intent intent = new Intent(this, WorkoutOverviewActivity.class);
        intent.putExtra("WORKOUT_TITLE", title);
        intent.putExtra("WORKOUT_DURATION", duration);
        intent.putExtra("WORKOUT_EXERCISES", exercises);
        startActivity(intent);
    }

    private void updateWorkoutStatus() {
        SharedPreferences prefs = getSharedPreferences("WORKOUT_PREFS", Context.MODE_PRIVATE);
        
        checkStatus(prefs, "Day 1: Full Body Blast", R.id.btn_day1);
        checkStatus(prefs, "Day 2: Upper Body Focus", R.id.btn_day2);
        checkStatus(prefs, "Day 3: Leg Power", R.id.btn_day3);
        checkStatus(prefs, "Day 4: Core & Cardio", R.id.btn_day4);
        checkStatus(prefs, "Day 5: Push Day", R.id.btn_day5);
        checkStatus(prefs, "Day 6: Pull Day", R.id.btn_day6);
        checkStatus(prefs, "Day 7: Active Recovery", R.id.btn_day7);
    }

    private void checkStatus(SharedPreferences prefs, String title, int buttonId) {
        boolean isCompleted = prefs.getBoolean("COMPLETED_" + title, false);
        MaterialButton btn = findViewById(buttonId);
        if (btn != null) {
            if (isCompleted) {
                btn.setText("Completed");
                btn.setEnabled(false);
                btn.setBackgroundTintList(android.content.res.ColorStateList.valueOf(android.graphics.Color.parseColor("#4CAF50")));
            } else {
                btn.setText("Start");
                btn.setEnabled(true);
                btn.setBackgroundTintList(android.content.res.ColorStateList.valueOf(android.graphics.Color.parseColor("#FF8A8A")));
            }
        }
    }
}