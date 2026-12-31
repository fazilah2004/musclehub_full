package com.example.musclehub;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import java.util.ArrayList;

public class WorkoutCompleteActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_workout_complete);

        String workoutTitle = getIntent().getStringExtra("WORKOUT_TITLE");
        ArrayList<String> exercisesList = getIntent().getStringArrayListExtra("EXERCISE_LIST");
        
        if (workoutTitle == null) workoutTitle = "Workout";

        TextView tvTitle = findViewById(R.id.tv_title);
        if (tvTitle != null) {
            tvTitle.setText(workoutTitle + "\nCompleted");
        }

        // Save completion status
        SharedPreferences prefs = getSharedPreferences("WORKOUT_PREFS", Context.MODE_PRIVATE);
        SharedPreferences.Editor editor = prefs.edit();
        editor.putBoolean("COMPLETED_" + workoutTitle, true);
        
        // Also mark individual exercises as done so history shows 4/4
        if (exercisesList != null) {
            for (String ex : exercisesList) {
                editor.putBoolean("EX_DONE_" + workoutTitle + "_" + ex, true);
            }
        }
        editor.apply();

        findViewById(R.id.btn_back_home).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(WorkoutCompleteActivity.this, DashboardActivity.class);
                intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
                startActivity(intent);
                finish();
            }
        });

        findViewById(R.id.btn_back).setOnClickListener(v -> onBackPressed());
    }
}