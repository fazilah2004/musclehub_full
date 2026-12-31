package com.example.musclehub;

import android.content.Intent;
import android.os.Bundle;
import android.os.CountDownTimer;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import com.google.android.material.progressindicator.CircularProgressIndicator;
import java.util.Locale;

public class RestTimerActivity extends AppCompatActivity {

    private TextView tvTimerText;
    private ImageView btnPauseTimer;
    private CircularProgressIndicator timerProgress;
    private CountDownTimer countDownTimer;
    
    private boolean isTimerRunning;
    private long timeLeftInMillis;
    private static final long START_TIME_IN_MILLIS = 30000;

    private int exerciseIndex = 0;
    private int currentSet = 1;
    private final int TOTAL_SETS = 3;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_rest_timer);

        exerciseIndex = getIntent().getIntExtra("EXERCISE_INDEX", 0);
        currentSet = getIntent().getIntExtra("CURRENT_SET", 1);

        tvTimerText = findViewById(R.id.tv_timer_text);
        btnPauseTimer = findViewById(R.id.btn_pause_timer);
        timerProgress = findViewById(R.id.timer_progress);

        if (savedInstanceState != null) {
            timeLeftInMillis = savedInstanceState.getLong("millisLeft");
            isTimerRunning = savedInstanceState.getBoolean("timerRunning");
            if (isTimerRunning) {
                startTimer();
            } else {
                updateCountDownText();
                updateProgressBar();
            }
        } else {
            timeLeftInMillis = START_TIME_IN_MILLIS;
            startTimer();
        }

        findViewById(R.id.btn_close).setOnClickListener(v -> finish());
        
        findViewById(R.id.btn_start_next_set).setOnClickListener(v -> startNextSetOrExercise());

        findViewById(R.id.ll_skip_exercise).setOnClickListener(v -> skipExercise());

        btnPauseTimer.setOnClickListener(v -> {
            if (isTimerRunning) {
                pauseTimer();
            } else {
                startTimer();
            }
        });
    }

    private void startTimer() {
        countDownTimer = new CountDownTimer(timeLeftInMillis, 10) {
            @Override
            public void onTick(long millisUntilFinished) {
                timeLeftInMillis = millisUntilFinished;
                updateCountDownText();
                updateProgressBar();
            }

            @Override
            public void onFinish() {
                isTimerRunning = false;
                startNextSetOrExercise();
            }
        }.start();

        isTimerRunning = true;
        btnPauseTimer.setImageResource(R.drawable.ic_pause);
    }

    private void pauseTimer() {
        if (countDownTimer != null) {
            countDownTimer.cancel();
        }
        isTimerRunning = false;
        btnPauseTimer.setImageResource(R.drawable.ic_play);
    }

    private void updateCountDownText() {
        int minutes = (int) (timeLeftInMillis / 1000) / 60;
        int seconds = (int) (timeLeftInMillis / 1000) % 60;
        String timeFormatted = String.format(Locale.getDefault(), "%d:%02d", minutes, seconds);
        tvTimerText.setText(timeFormatted);
    }

    private void updateProgressBar() {
        int progress = (int) ((timeLeftInMillis * 100) / START_TIME_IN_MILLIS);
        timerProgress.setProgress(progress, true);
    }

    private void startNextSetOrExercise() {
        if (countDownTimer != null) {
            countDownTimer.cancel();
        }
        
        // When rest is over, navigate back to the EXERCISE TIMER screen
        Intent intent = new Intent(this, ExerciseTimerActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
        
        if (currentSet < TOTAL_SETS) {
            // Same exercise, next set
            intent.putExtra("ACTION", "NEXT_SET");
        } else {
            // Next exercise, set 1
            intent.putExtra("ACTION", "NEXT_EXERCISE");
        }
        
        startActivity(intent);
        finish();
    }

    private void skipExercise() {
        if (countDownTimer != null) {
            countDownTimer.cancel();
        }
        Intent intent = new Intent(this, ExerciseTimerActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
        intent.putExtra("ACTION", "NEXT_EXERCISE");
        startActivity(intent);
        finish();
    }

    @Override
    protected void onSaveInstanceState(@NonNull Bundle outState) {
        super.onSaveInstanceState(outState);
        outState.putLong("millisLeft", timeLeftInMillis);
        outState.putBoolean("timerRunning", isTimerRunning);
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (countDownTimer != null) {
            countDownTimer.cancel();
        }
    }
}