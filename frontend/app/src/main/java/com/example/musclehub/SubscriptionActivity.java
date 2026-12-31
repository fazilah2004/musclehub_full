package com.example.musclehub;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;

public class SubscriptionActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_subscription);

        // 1. Back Button Logic
        View btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        // 2. Skip Button Logic
        View btnSkip = findViewById(R.id.btnSkipForNow);
        if (btnSkip != null) {
            btnSkip.setOnClickListener(v -> {
                startActivity(new Intent(this, DashboardActivity.class));
                finish();
            });
        }

        // 3. Price Card (The ₹10 Button) Logic
        View priceCard = findViewById(R.id.priceCard);
        if (priceCard != null) {
            priceCard.setOnClickListener(v -> activatePremiumAndNavigate());
        }

        // 4. Subscribe Button Logic
        View btnSubscribe = findViewById(R.id.btnSubscribe);
        if (btnSubscribe != null) {
            btnSubscribe.setOnClickListener(v -> activatePremiumAndNavigate());
        }
    }

    private void activatePremiumAndNavigate() {
        try {
            // Save premium status
            SharedPreferences prefs = getSharedPreferences("app_prefs", MODE_PRIVATE);
            prefs.edit()
                    .putBoolean("is_premium", true)
                    .putLong("subscription_time", System.currentTimeMillis())
                    .apply();

            Toast.makeText(this, "Premium Activated 🎉", Toast.LENGTH_SHORT).show();

            // Navigate to WorkoutAiActivity
            Intent intent = new Intent(this, WorkoutAiActivity.class);
            startActivity(intent);
            
            // Finish this activity so they can't go back to the paywall
            finish();
        } catch (Exception e) {
            Toast.makeText(this, "Error: " + e.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }
}
