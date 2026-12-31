package com.example.musclehub;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import java.util.ArrayList;

public class WorkoutOverviewActivity extends AppCompatActivity {

    private ArrayList<String> exercisesList = new ArrayList<>();
    private String workoutTitle = "";
    private String workoutDuration = "";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_workout_overview);

        // Get extras from Intent
        workoutTitle = getIntent().getStringExtra("WORKOUT_TITLE");
        workoutDuration = getIntent().getStringExtra("WORKOUT_DURATION");
        
        // Find Views
        TextView tvTitle = findViewById(R.id.tv_workout_title);
        TextView tvDuration = findViewById(R.id.tv_duration);
        
        TextView tvEx1Name = findViewById(R.id.tv_ex1_name);
        TextView tvEx1Details = findViewById(R.id.tv_ex1_details);
        TextView tvEx2Name = findViewById(R.id.tv_ex2_name);
        TextView tvEx2Details = findViewById(R.id.tv_ex2_details);
        TextView tvEx3Name = findViewById(R.id.tv_ex3_name);
        TextView tvEx3Details = findViewById(R.id.tv_ex3_details);
        TextView tvEx4Name = findViewById(R.id.tv_ex4_name);
        TextView tvEx4Details = findViewById(R.id.tv_ex4_details);

        // Update UI based on the workout selected
        if (workoutTitle != null) {
            tvTitle.setText(workoutTitle);
            tvDuration.setText(workoutDuration);

            if (workoutTitle.contains("Day 1")) {
                setDayExercises("Squats", "3 sets • 12 reps • 60s rest",
                               "Push-ups", "3 sets • 15 reps • 45s rest",
                               "Dumbbell Rows", "3 sets • 10 reps • 60s rest",
                               "Plank", "3 sets • 45s • 30s rest",
                               tvEx1Name, tvEx1Details, tvEx2Name, tvEx2Details, tvEx3Name, tvEx3Details, tvEx4Name, tvEx4Details);
            } else if (workoutTitle.contains("Day 2")) {
                setDayExercises("Bench Press", "4 sets • 8 reps • 90s rest",
                               "Lat Pulldowns", "3 sets • 12 reps • 60s rest",
                               "Shoulder Press", "3 sets • 10 reps • 60s rest",
                               "Bicep Curls", "3 sets • 15 reps • 45s rest",
                               tvEx1Name, tvEx1Details, tvEx2Name, tvEx2Details, tvEx3Name, tvEx3Details, tvEx4Name, tvEx4Details);
            } else if (workoutTitle.contains("Day 3")) {
                setDayExercises("Deadlifts", "4 sets • 6 reps • 120s rest",
                               "Leg Extensions", "3 sets • 12 reps • 45s rest",
                               "Leg Curls", "3 sets • 12 reps • 45s rest",
                               "Calf Raises", "4 sets • 20 reps • 30s rest",
                               tvEx1Name, tvEx1Details, tvEx2Name, tvEx2Details, tvEx3Name, tvEx3Details, tvEx4Name, tvEx4Details);
            } else if (workoutTitle.contains("Day 4")) {
                setDayExercises("Russian Twists", "3 sets • 30 reps • 30s rest",
                               "Mountain Climbers", "3 sets • 45s • 30s rest",
                               "Leg Raises", "3 sets • 15 reps • 30s rest",
                               "Burpees", "3 sets • 12 reps • 60s rest",
                               tvEx1Name, tvEx1Details, tvEx2Name, tvEx2Details, tvEx3Name, tvEx3Details, tvEx4Name, tvEx4Details);
            } else if (workoutTitle.contains("Day 5")) {
                setDayExercises("Incline Bench", "3 sets • 10 reps • 90s rest",
                               "Tricep Dips", "3 sets • 12 reps • 60s rest",
                               "Lateral Raises", "3 sets • 15 reps • 45s rest",
                               "Chest Flys", "3 sets • 12 reps • 60s rest",
                               tvEx1Name, tvEx1Details, tvEx2Name, tvEx2Details, tvEx3Name, tvEx3Details, tvEx4Name, tvEx4Details);
            } else if (workoutTitle.contains("Day 6")) {
                setDayExercises("Pull-ups", "3 sets • Max reps • 90s rest",
                               "Face Pulls", "3 sets • 15 reps • 45s rest",
                               "Hammer Curls", "3 sets • 12 reps • 45s rest",
                               "Shrugs", "3 sets • 15 reps • 60s rest",
                               tvEx1Name, tvEx1Details, tvEx2Name, tvEx2Details, tvEx3Name, tvEx3Details, tvEx4Name, tvEx4Details);
            } else if (workoutTitle.contains("Day 7")) {
                setDayExercises("Yoga Flow", "1 set • 20 min • N/A rest",
                               "Foam Rolling", "1 set • 10 min • N/A rest",
                               "Walking", "1 set • 30 min • N/A rest",
                               "Bird Dog", "3 sets • 12 reps • 30s rest",
                               tvEx1Name, tvEx1Details, tvEx2Name, tvEx2Details, tvEx3Name, tvEx3Details, tvEx4Name, tvEx4Details);
            }
        }

        findViewById(R.id.btn_back).setOnClickListener(v -> onBackPressed());

        findViewById(R.id.btn_start_workout).setOnClickListener(v -> {
            Intent intent = new Intent(WorkoutOverviewActivity.this, WorkoutViewActivity.class);
            intent.putExtra("WORKOUT_TITLE", workoutTitle);
            intent.putStringArrayListExtra("EXERCISE_LIST", exercisesList);
            intent.putExtra("EXERCISE_INDEX", 0);
            intent.putExtra("CURRENT_SET", 1);
            startActivity(intent);
        });
    }

    private void setDayExercises(String n1, String d1, String n2, String d2, String n3, String d3, String n4, String d4,
                                 TextView tvN1, TextView tvD1, TextView tvN2, TextView tvD2, 
                                 TextView tvN3, TextView tvD3, TextView tvN4, TextView tvD4) {
        tvN1.setText(n1); tvD1.setText(d1);
        tvN2.setText(n2); tvD2.setText(d2);
        tvN3.setText(n3); tvD3.setText(d3);
        tvN4.setText(n4); tvD4.setText(d4);
        
        exercisesList.clear();
        exercisesList.add(n1);
        exercisesList.add(n2);
        exercisesList.add(n3);
        exercisesList.add(n4);
    }
}