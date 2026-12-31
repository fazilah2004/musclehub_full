package com.example.musclehub;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.os.CountDownTimer;
import android.view.View;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import com.google.android.material.button.MaterialButton;
import java.util.Locale;

public class BeginnerWarmupActivity extends AppCompatActivity {

    private TextView tvTimer;
    private MaterialButton btnStartWarmup;
    private CountDownTimer countDownTimer;
    private boolean isTimerRunning = false;
    private long timeLeftInMillis = 300000; // 5 minutes

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_beginner_warmup);

        tvTimer = findViewById(R.id.tv_timer);
        btnStartWarmup = findViewById(R.id.btn_start_warmup);

        btnStartWarmup.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (!isTimerRunning) {
                    startTimer();
                }
            }
        });

        findViewById(R.id.tv_skip_warmup).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (countDownTimer != null) {
                    countDownTimer.cancel();
                }
                
                // Mark step 2 as complete
                SharedPreferences prefs = getSharedPreferences("BeginnerGuide", MODE_PRIVATE);
                prefs.edit().putInt("step", 3).apply();
                
                finish();
            }
        });
    }

    private void startTimer() {
        countDownTimer = new CountDownTimer(timeLeftInMillis, 1000) {
            @Override
            public void onTick(long millisUntilFinished) {
                timeLeftInMillis = millisUntilFinished;
                updateCountDownText();
            }

            @Override
            public void onFinish() {
                isTimerRunning = false;
                btnStartWarmup.setText("Restart Warm-Up");
                
                // Also mark complete on finish
                SharedPreferences prefs = getSharedPreferences("BeginnerGuide", MODE_PRIVATE);
                prefs.edit().putInt("step", 3).apply();
            }
        }.start();

        isTimerRunning = true;
        btnStartWarmup.setText("Running...");
        btnStartWarmup.setEnabled(false);
    }

    private void updateCountDownText() {
        int minutes = (int) (timeLeftInMillis / 1000) / 60;
        int seconds = (int) (timeLeftInMillis / 1000) % 60;

        String timeLeftFormatted = String.format(Locale.getDefault(), "%d:%02d", minutes, seconds);
        tvTimer.setText(timeLeftFormatted);
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (countDownTimer != null) {
            countDownTimer.cancel();
        }
    }
}