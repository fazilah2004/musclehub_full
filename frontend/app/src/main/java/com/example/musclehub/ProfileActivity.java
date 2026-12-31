package com.example.musclehub;

import android.os.Bundle;
import android.util.Log;
import android.util.Patterns;
import android.view.View;
import android.widget.EditText;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ProfileActivity extends AppCompatActivity {

    private EditText etFullName, etEmail;
    private ApiService apiService;
    private String userId;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_profile);

        // Initialize UI elements
        etFullName = findViewById(R.id.et_full_name);
        etEmail = findViewById(R.id.et_email);

        // Initialize Retrofit
        try {
            apiService = RetrofitClient.getApiService();
        } catch (Exception e) {
            Log.e("ProfileActivity", "Retrofit initialization failed", e);
            Toast.makeText(this, "Service unavailable", Toast.LENGTH_SHORT).show();
        }

        // Get user ID from SharedPreferences
        userId = getSharedPreferences("app_prefs", MODE_PRIVATE).getString("user_id", "1");

        findViewById(R.id.btn_back).setOnClickListener(v -> finish());

        findViewById(R.id.btn_save_changes).setOnClickListener(v -> saveProfile());

        // Load user profile data
        loadUserProfile();
    }

    private void loadUserProfile() {
        if (apiService == null) return;

        GetProfileRequest request = new GetProfileRequest(userId);
        apiService.getProfile(request).enqueue(new Callback<GetProfileResponse>() {
            @Override
            public void onResponse(Call<GetProfileResponse> call, Response<GetProfileResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    GetProfileResponse.User user = response.body().getUser();
                    if (user != null) {
                        if (etFullName != null) etFullName.setText(user.getUsername());
                        if (etEmail != null) etEmail.setText(user.getEmail());
                    }
                }
            }

            @Override
            public void onFailure(Call<GetProfileResponse> call, Throwable t) {
                Log.e("ProfileActivity", "Error loading profile", t);
            }
        });
    }

    private void saveProfile() {
        if (etFullName == null || etEmail == null) return;

        String name = etFullName.getText().toString().trim();
        String email = etEmail.getText().toString().trim();

        if (name.isEmpty() || email.isEmpty()) {
            Toast.makeText(this, "Please fill all fields", Toast.LENGTH_SHORT).show();
            return;
        }

        if (!Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
            Toast.makeText(this, "Invalid email address", Toast.LENGTH_SHORT).show();
            return;
        }

        findViewById(R.id.btn_save_changes).setEnabled(false);
        updateProfileWithoutImage(name, email);
    }

    private void updateProfileWithoutImage(String fullName, String email) {
        if (apiService == null) return;

        UpdateProfileRequest request = new UpdateProfileRequest(userId, fullName, email);
        apiService.updateProfileWithoutImage(request).enqueue(new Callback<ProfileUpdateResponse>() {
            @Override
            public void onResponse(Call<ProfileUpdateResponse> call, Response<ProfileUpdateResponse> response) {
                findViewById(R.id.btn_save_changes).setEnabled(true);
                if (response.isSuccessful() && response.body() != null && response.body().isSuccess()) {
                    Toast.makeText(ProfileActivity.this, "Profile updated successfully!", Toast.LENGTH_SHORT).show();
                    loadUserProfile();
                } else {
                    Toast.makeText(ProfileActivity.this, "Update failed", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<ProfileUpdateResponse> call, Throwable t) {
                findViewById(R.id.btn_save_changes).setEnabled(true);
                Toast.makeText(ProfileActivity.this, "Network error", Toast.LENGTH_SHORT).show();
            }
        });
    }
}
