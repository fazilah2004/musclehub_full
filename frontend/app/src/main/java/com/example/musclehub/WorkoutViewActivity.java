package com.example.musclehub;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import java.util.ArrayList;

public class WorkoutViewActivity extends AppCompatActivity {

    private ArrayList<String> exercisesList;
    private String workoutTitle;
    private int exerciseIndex = 0;
    private int currentSet = 1;
    private final int TOTAL_SETS = 3;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_workout_view);

        workoutTitle = getIntent().getStringExtra("WORKOUT_TITLE");
        exercisesList = getIntent().getStringArrayListExtra("EXERCISE_LIST");
        exerciseIndex = getIntent().getIntExtra("EXERCISE_INDEX", 0);
        currentSet = getIntent().getIntExtra("CURRENT_SET", 1);

        if (exercisesList == null || exerciseIndex >= exercisesList.size()) {
            Intent intent = new Intent(this, WorkoutCompleteActivity.class);
            intent.putExtra("WORKOUT_TITLE", workoutTitle);
            startActivity(intent);
            finish();
            return;
        }

        TextView tvExerciseName = findViewById(R.id.tv_exercise_name);
        if (tvExerciseName != null) {
            tvExerciseName.setText(exercisesList.get(exerciseIndex));
        }

        TextView tvProgress = findViewById(R.id.tv_exercise_progress);
        if (tvProgress != null) {
            tvProgress.setText("Exercise " + (exerciseIndex + 1) + " of " + exercisesList.size());
        }

        findViewById(R.id.btn_close).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                finish();
            }
        });

        findViewById(R.id.btn_complete_set).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(WorkoutViewActivity.this, ExerciseTimerActivity.class);
                intent.putExtra("WORKOUT_TITLE", workoutTitle);
                intent.putStringArrayListExtra("EXERCISE_LIST", exercisesList);
                intent.putExtra("EXERCISE_INDEX", exerciseIndex);
                intent.putExtra("CURRENT_SET", currentSet);
                startActivity(intent);
                finish();
            }
        });

        findViewById(R.id.ll_skip).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(WorkoutViewActivity.this, ExerciseTimerActivity.class);
                intent.putExtra("WORKOUT_TITLE", workoutTitle);
                intent.putStringArrayListExtra("EXERCISE_LIST", exercisesList);
                intent.putExtra("EXERCISE_INDEX", exerciseIndex);
                intent.putExtra("CURRENT_SET", TOTAL_SETS);
                startActivity(intent);
                finish();
            }
        });
    }
}