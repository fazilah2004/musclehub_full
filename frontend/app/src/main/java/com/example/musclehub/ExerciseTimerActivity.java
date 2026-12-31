package com.example.musclehub;

import android.content.Intent;
import android.os.Bundle;
import android.os.CountDownTimer;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Locale;

public class ExerciseTimerActivity extends AppCompatActivity {

    private TextView tvTimerText;
    private TextView tvExerciseName;
    private ImageView btnPauseTimer;
    private CountDownTimer countDownTimer;
    private boolean isTimerRunning;
    private long timeLeftInMillis = 60000;

    private ArrayList<String> exerciseList = new ArrayList<>();
    private String workoutTitle = "";
    private int currentExerciseIndex = 0;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_exercise_timer);

        workoutTitle = getIntent().getStringExtra("WORKOUT_TITLE");
        exerciseList = getIntent().getStringArrayListExtra("EXERCISE_LIST");
        currentExerciseIndex = getIntent().getIntExtra("EXERCISE_INDEX", 0);

        tvTimerText = findViewById(R.id.tv_timer_text);
        tvExerciseName = findViewById(R.id.tv_exercise_name);
        btnPauseTimer = findViewById(R.id.btn_pause_timer);

        if (exerciseList == null || exerciseList.isEmpty()) {
            setupDefaultExercises();
        }

        updateExerciseUI();

        findViewById(R.id.btn_close).setOnClickListener(v -> finish());

        findViewById(R.id.btn_start_next_set).setOnClickListener(v -> goToRestTime());

        findViewById(R.id.ll_skip).setOnClickListener(v -> skipToNextExercise());

        btnPauseTimer.setOnClickListener(v -> {
            if (isTimerRunning) pauseTimer();
            else startTimer();
        });

        startTimer();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        String action = intent.getStringExtra("ACTION");
        if ("NEXT_EXERCISE".equals(action)) {
            skipToNextExercise();
        } else if ("NEXT_SET".equals(action)) {
            timeLeftInMillis = 60000;
            startTimer();
        }
    }

    private void setupDefaultExercises() {
        exerciseList = new ArrayList<>(Arrays.asList("Bench Press", "Shoulder Press", "Pull Ups", "Bicep Curls"));
    }

    private void updateExerciseUI() {
        if (exerciseList != null && currentExerciseIndex < exerciseList.size()) {
            if (tvExerciseName != null) tvExerciseName.setText(exerciseList.get(currentExerciseIndex));
            TextView tvProgress = findViewById(R.id.tv_title);
            if (tvProgress != null) {
                tvProgress.setText("Exercise " + (currentExerciseIndex + 1) + " of " + exerciseList.size());
            }
        }
    }

    private void skipToNextExercise() {
        if (countDownTimer != null) countDownTimer.cancel();
        currentExerciseIndex++;
        if (exerciseList != null && currentExerciseIndex < exerciseList.size()) {
            updateExerciseUI();
            timeLeftInMillis = 60000;
            startTimer();
        } else {
            Intent intent = new Intent(this, WorkoutCompleteActivity.class);
            intent.putExtra("WORKOUT_TITLE", workoutTitle != null ? workoutTitle : "Workout");
            intent.putStringArrayListExtra("EXERCISE_LIST", exerciseList);
            startActivity(intent);
            finish();
        }
    }

    private void startTimer() {
        if (countDownTimer != null) countDownTimer.cancel();
        countDownTimer = new CountDownTimer(timeLeftInMillis, 1000) {
            @Override
            public void onTick(long millisUntilFinished) {
                timeLeftInMillis = millisUntilFinished;
                updateCountDownText();
            }

            @Override
            public void onFinish() {
                isTimerRunning = false;
                goToRestTime();
            }
        }.start();
        isTimerRunning = true;
        btnPauseTimer.setImageResource(R.drawable.ic_pause);
    }

    private void pauseTimer() {
        if (countDownTimer != null) countDownTimer.cancel();
        isTimerRunning = false;
        btnPauseTimer.setImageResource(R.drawable.ic_play);
    }

    private void updateCountDownText() {
        int minutes = (int) (timeLeftInMillis / 1000) / 60;
        int seconds = (int) (timeLeftInMillis / 1000) % 60;
        String timeFormatted = String.format(Locale.getDefault(), "%d:%02d", minutes, seconds);
        tvTimerText.setText(timeFormatted);
    }

    private void goToRestTime() {
        if (countDownTimer != null) countDownTimer.cancel();
        Intent intent = new Intent(this, RestTimerActivity.class);
        intent.putExtra("WORKOUT_TITLE", workoutTitle);
        intent.putStringArrayListExtra("EXERCISE_LIST", exerciseList);
        intent.putExtra("EXERCISE_INDEX", currentExerciseIndex);
        intent.putExtra("CURRENT_SET", 1);
        startActivity(intent);
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (countDownTimer != null) countDownTimer.cancel();
    }
}