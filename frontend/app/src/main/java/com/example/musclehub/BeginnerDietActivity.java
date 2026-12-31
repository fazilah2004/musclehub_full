package com.example.musclehub;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import androidx.appcompat.app.AppCompatActivity;

public class BeginnerDietActivity extends AppCompatActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_beginner_diet);

        findViewById(R.id.btn_done).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                // Mark Step 3 as completed
                SharedPreferences prefs = getSharedPreferences("BeginnerGuide", MODE_PRIVATE);
                prefs.edit().putInt("step", 3).apply();
                finish();
            }
        });
    }
}