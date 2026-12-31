package com.example.musclehub;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class LoginActivity extends AppCompatActivity {
    private EditText etEmail, etPassword;
    private Button btnLogin;
    private ApiService apiService;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        try {
            setContentView(R.layout.activity_login);

            // Initialize Retrofit with error handling
            try {
                apiService = RetrofitClient.getApiService();
                if (apiService == null) {
                    android.util.Log.w("LoginActivity", "ApiService is null after initialization");
                }
            } catch (Exception retrofitEx) {
                android.util.Log.e("LoginActivity", "Failed to initialize ApiService", retrofitEx);
                apiService = null; // Ensure it's null so we can check later
            }

            // Initialize UI elements with null checks
            try {
                etEmail = findViewById(R.id.et_email);
                etPassword = findViewById(R.id.et_password);
                btnLogin = findViewById(R.id.btn_login);

                if (btnLogin != null) {
                    btnLogin.setOnClickListener(v -> performLogin());
                }

                TextView tvSignupLink = findViewById(R.id.tv_signup_link);
                if (tvSignupLink != null) {
                    tvSignupLink.setOnClickListener(v -> {
                        Intent intent = new Intent(LoginActivity.this, SignupActivity.class);
                        startActivity(intent);
                    });
                }

                TextView tvForgotPassword = findViewById(R.id.tv_forgot_password);
                if (tvForgotPassword != null) {
                    tvForgotPassword.setOnClickListener(v -> {
                        Intent intent = new Intent(LoginActivity.this, ForgotPasswordActivity.class);
                        startActivity(intent);
                    });
                }

                android.view.View btnBack = findViewById(R.id.btn_back);
                if (btnBack != null) {
                    btnBack.setOnClickListener(v -> onBackPressed());
                }
            } catch (Exception uiEx) {
                android.util.Log.e("LoginActivity", "Error initializing UI elements", uiEx);
            }
        } catch (Exception e) {
            android.util.Log.e("LoginActivity", "Error in onCreate", e);
            e.printStackTrace();
        }
    }

    private void performLogin() {
        String email = etEmail.getText().toString().trim();
        String password = etPassword.getText().toString().trim();

        // Validate input
        if (email.isEmpty()) {
            Toast.makeText(this, "Please enter email", Toast.LENGTH_SHORT).show();
            return;
        }

        // Check if email is @gmail.com only
        if (!email.endsWith("@gmail.com")) {
            Toast.makeText(this, "Only @gmail.com email addresses are allowed", Toast.LENGTH_SHORT).show();
            return;
        }

        if (password.isEmpty()) {
            Toast.makeText(this, "Please enter password", Toast.LENGTH_SHORT).show();
            return;
        }

        // Check if apiService is initialized
        if (apiService == null) {
            Toast.makeText(this, "Network service not available. Please check your connection.", Toast.LENGTH_SHORT).show();
            return;
        }

        // Create login request
        LoginRequest loginRequest = new LoginRequest(email, password);

        // Make API call
        btnLogin.setEnabled(false);
        btnLogin.setText("Logging in...");

        try {
            apiService.login(loginRequest).enqueue(new Callback<LoginResponse>() {
                @Override
                public void onResponse(Call<LoginResponse> call, Response<LoginResponse> response) {
                    try {
                        btnLogin.setEnabled(true);
                        btnLogin.setText("Login");

                        if (response.isSuccessful() && response.body() != null) {
                            LoginResponse loginResponse = response.body();
                            if (loginResponse.isSuccess()) {
                                Toast.makeText(LoginActivity.this, "Login successful!", Toast.LENGTH_SHORT).show();
                                
                                // Save user ID and email to SharedPreferences
                                getSharedPreferences("app_prefs", MODE_PRIVATE)
                                    .edit()
                                    .putString("user_id", loginResponse.getUserId())
                                    .putString("user_email", loginResponse.getUserEmail())
                                    .putString("user_name", loginResponse.getUserName())
                                    .apply();
                                
                                Intent intent = new Intent(LoginActivity.this, DashboardActivity.class);
                                startActivity(intent);
                                finish();
                            } else {
                                Toast.makeText(LoginActivity.this, loginResponse.getMessage(), Toast.LENGTH_SHORT).show();
                            }
                        } else {
                            Toast.makeText(LoginActivity.this, "Login failed. Please try again.", Toast.LENGTH_SHORT).show();
                        }
                    } catch (Exception e) {
                        android.util.Log.e("LoginActivity", "Error in onResponse", e);
                        Toast.makeText(LoginActivity.this, "Error processing response: " + e.getMessage(), Toast.LENGTH_SHORT).show();
                        btnLogin.setEnabled(true);
                        btnLogin.setText("Login");
                    }
                }

                @Override
                public void onFailure(Call<LoginResponse> call, Throwable t) {
                    btnLogin.setEnabled(true);
                    btnLogin.setText("Login");
                    android.util.Log.e("LoginActivity", "Login API call failed", t);
                    Toast.makeText(LoginActivity.this, "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
                }
            });
        } catch (Exception e) {
            btnLogin.setEnabled(true);
            btnLogin.setText("Login");
            android.util.Log.e("LoginActivity", "Error in performLogin", e);
            Toast.makeText(this, "Error: " + e.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }
}