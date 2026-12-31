package com.example.musclehub;

import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

public class MainActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        try {
            try {
                EdgeToEdge.enable(this);
            } catch (Exception edgeEx) {
                android.util.Log.e("MainActivity", "EdgeToEdge.enable failed", edgeEx);
            }
            
            setContentView(R.layout.activity_splash);
            
            try {
                android.view.View mainView = findViewById(R.id.main);
                if (mainView != null) {
                    ViewCompat.setOnApplyWindowInsetsListener(mainView, (v, insets) -> {
                        try {
                            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
                            if (systemBars != null) {
                                v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
                            }
                        } catch (Exception ex) {
                            android.util.Log.e("MainActivity", "Error setting window insets", ex);
                        }
                        return insets;
                    });
                }
            } catch (Exception insetsEx) {
                android.util.Log.e("MainActivity", "Error configuring window insets", insetsEx);
            }

            // Transition to LoginActivity after 2 seconds
            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                try {
                    if (!MainActivity.this.isFinishing()) {
                        startActivity(new Intent(MainActivity.this, LoginActivity.class));
                        finish();
                    }
                } catch (Exception e) {
                    android.util.Log.e("MainActivity", "Error starting LoginActivity", e);
                }
            }, 2000);
        } catch (Exception e) {
            android.util.Log.e("MainActivity", "Error in onCreate", e);
            e.printStackTrace();
        }
    }
}