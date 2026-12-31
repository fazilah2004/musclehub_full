package com.example.musclehub;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;

public class BeginnerGuideActivity extends AppCompatActivity {

    private TextView tvStep;
    private View progressFill;
    private SharedPreferences prefs;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_beginner_guide);

        tvStep = findViewById(R.id.tv_step);
        progressFill = findViewById(R.id.progress_fill);
        prefs = getSharedPreferences("BeginnerGuide", MODE_PRIVATE);

        updateUI();

        // Start Beginner Guide Button
        findViewById(R.id.btn_start_guide).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(BeginnerGuideActivity.this, BeginnerConfidenceActivity.class);
                startActivity(intent);
            }
        });

        // Gym Basics Card
        findViewById(R.id.cv_gym_basics).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(BeginnerGuideActivity.this, BeginnerConfidenceActivity.class);
                startActivity(intent);
            }
        });

        // Warm-up & Stretching Card
        findViewById(R.id.cv_warmup).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(BeginnerGuideActivity.this, BeginnerWarmupActivity.class);
                startActivity(intent);
            }
        });

        // Diet Basics Card
        findViewById(R.id.cv_diet_basics).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(BeginnerGuideActivity.this, BeginnerDietActivity.class);
                startActivity(intent);
            }
        });

        findViewById(R.id.tv_skip).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                finish();
            }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        updateUI();
    }

    private void updateUI() {
        int step = prefs.getInt("step", 1);
        tvStep.setText("Step " + step + " of 3");
        
        // Update progress bar width based on step
        float weight = (float) step / 3.0f;
        progressFill.post(() -> {
            View progressBg = findViewById(R.id.progress_bg);
            int fullWidth = progressBg.getWidth();
            progressFill.getLayoutParams().width = (int) (fullWidth * weight);
            progressFill.requestLayout();
        });
    }
}