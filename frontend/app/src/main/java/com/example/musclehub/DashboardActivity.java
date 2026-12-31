package com.example.musclehub;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;

public class DashboardActivity extends AppCompatActivity {
    private static final String TAG = "DashboardActivity";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        try {
            setContentView(R.layout.activity_dashboard);

            // Load and display user info from SharedPreferences
            loadUserInfo();

            // Settings Button (Top Right)
            View settingsBtn = findViewById(R.id.iv_settings);
            if (settingsBtn != null) {
                settingsBtn.setOnClickListener(v -> {
                    try {
                        startActivity(new Intent(DashboardActivity.this, ProfileActivity.class));
                    } catch (Exception e) {
                        Log.e(TAG, "Error starting ProfileActivity", e);
                        Toast.makeText(DashboardActivity.this, "Error opening profile", Toast.LENGTH_SHORT).show();
                    }
                });
            }

            // User Profile Card - Go to Profile
            View userCard = findViewById(R.id.cl_user_card);
            if (userCard != null) {
                userCard.setOnClickListener(v -> {
                    try {
                        startActivity(new Intent(DashboardActivity.this, ProfileActivity.class));
                    } catch (Exception e) {
                        Log.e(TAG, "Error starting ProfileActivity", e);
                        Toast.makeText(DashboardActivity.this, "Error opening profile", Toast.LENGTH_SHORT).show();
                    }
                });
            }

            // Logout via the right arrow icon in the profile card
            View logoutBtn = findViewById(R.id.iv_user_arrow);
            if (logoutBtn != null) {
                logoutBtn.setOnClickListener(v -> {
                    try {
                        Intent intent = new Intent(DashboardActivity.this, LoginActivity.class);
                        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                        startActivity(intent);
                        finish();
                    } catch (Exception e) {
                        Log.e(TAG, "Error logging out", e);
                        Toast.makeText(DashboardActivity.this, "Error logging out", Toast.LENGTH_SHORT).show();
                    }
                });
            }

            // BMI Calculator Card
            View bmiCard = findViewById(R.id.cl_bmi_card);
            if (bmiCard != null) {
                bmiCard.setOnClickListener(v -> {
                    try {
                        startActivity(new Intent(DashboardActivity.this, BmiActivity.class));
                    } catch (Exception e) {
                        Log.e(TAG, "Error starting BmiActivity", e);
                        Toast.makeText(DashboardActivity.this, "Error opening BMI calculator", Toast.LENGTH_SHORT).show();
                    }
                });
            }

            // Ask Workout AI Card - Check subscription
            View aiCard = findViewById(R.id.cl_ai_card);
            if (aiCard != null) {
                aiCard.setOnClickListener(v -> {
                    try {
                        // Check if user is premium/subscribed
                        SharedPreferences prefs = getSharedPreferences("app_prefs", MODE_PRIVATE);
                        boolean isPremium = prefs.getBoolean("is_premium", false);
                        
                        Log.d(TAG, "AI Card clicked. Is Premium: " + isPremium);
                        
                        if (isPremium) {
                            // User is subscribed, go to AI activity
                            Log.d(TAG, "Starting WorkoutAiActivity");
                            startActivity(new Intent(DashboardActivity.this, WorkoutAiActivity.class));
                        } else {
                            // User is not subscribed, show subscription screen
                            Log.d(TAG, "Starting SubscriptionActivity");
                            startActivity(new Intent(DashboardActivity.this, SubscriptionActivity.class));
                        }
                    } catch (Exception e) {
                        Log.e(TAG, "Error in AI card click", e);
                        Toast.makeText(DashboardActivity.this, "Error: " + e.getMessage(), Toast.LENGTH_SHORT).show();
                    }
                });
            } else {
                Log.w(TAG, "AI Card view not found");
            }

            // Bottom Navigation Links
            View myWorkoutsBtn = findViewById(R.id.ll_my_workouts);
            if (myWorkoutsBtn != null) {
                myWorkoutsBtn.setOnClickListener(v -> {
                    try {
                        startActivity(new Intent(DashboardActivity.this, WorkoutsActivity.class));
                    } catch (Exception e) {
                        Log.e(TAG, "Error starting WorkoutsActivity", e);
                        Toast.makeText(DashboardActivity.this, "Error opening workouts", Toast.LENGTH_SHORT).show();
                    }
                });
            }

            View streakBtn = findViewById(R.id.ll_streak);
            if (streakBtn != null) {
                streakBtn.setOnClickListener(v -> {
                    try {
                        startActivity(new Intent(DashboardActivity.this, HistoryActivity.class));
                    } catch (Exception e) {
                        Log.e(TAG, "Error starting HistoryActivity", e);
                        Toast.makeText(DashboardActivity.this, "Error opening history", Toast.LENGTH_SHORT).show();
                    }
                });
            }

            View beginnerBtn = findViewById(R.id.ll_beginner);
            if (beginnerBtn != null) {
                beginnerBtn.setOnClickListener(v -> {
                    try {
                        startActivity(new Intent(DashboardActivity.this, BeginnerGuideActivity.class));
                    } catch (Exception e) {
                        Log.e(TAG, "Error starting BeginnerGuideActivity", e);
                        Toast.makeText(DashboardActivity.this, "Error opening beginner guide", Toast.LENGTH_SHORT).show();
                    }
                });
            }
        } catch (Exception e) {
            Log.e(TAG, "Error in onCreate", e);
            Toast.makeText(this, "Error loading dashboard", Toast.LENGTH_SHORT).show();
        }
    }

    private void loadUserInfo() {
        try {
            SharedPreferences prefs = getSharedPreferences("app_prefs", MODE_PRIVATE);
            String userName = prefs.getString("user_name", "User");
            String userEmail = prefs.getString("user_email", "user@example.com");

            TextView tvUserName = findViewById(R.id.tv_user_name);
            TextView tvUserEmail = findViewById(R.id.tv_user_email);

            if (tvUserName != null) {
                tvUserName.setText(userName);
            }
            if (tvUserEmail != null) {
                tvUserEmail.setText(userEmail);
            }
        } catch (Exception e) {
            Log.e(TAG, "Error loading user info", e);
        }
    }
}
