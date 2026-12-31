package com.example.musclehub;

import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class SignupActivity extends AppCompatActivity {
    private Button btnSignup;
    private ImageView btnBack;
    private TextView tvLoginLink;
    private EditText etUsername;
    private EditText etEmail;
    private EditText etPassword;
    private EditText etConfirmPassword;
    private ApiService apiService;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        try {
            setContentView(R.layout.activity_signup);

            // Initialize Retrofit API Service
            apiService = RetrofitClient.getApiService();

            // Find views
            btnSignup = findViewById(R.id.btn_signup);
            btnBack = findViewById(R.id.btn_back);
            tvLoginLink = findViewById(R.id.tv_login_link);
            etUsername = findViewById(R.id.et_username);
            etEmail = findViewById(R.id.et_email);
            etPassword = findViewById(R.id.et_password);
            etConfirmPassword = findViewById(R.id.et_confirm_password);

            // Set click listeners
            btnSignup.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    performSignup();
                }
            });

            btnBack.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    finish();
                }
            });

            tvLoginLink.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    finish();
                }
            });
        } catch (Exception e) {
            android.util.Log.e("SignupActivity", "Error in onCreate", e);
            Toast.makeText(this, "Error initializing app: " + e.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }

    private void performSignup() {
        String username = etUsername.getText().toString().trim();
        String email = etEmail.getText().toString().trim();
        String password = etPassword.getText().toString().trim();
        String confirmPassword = etConfirmPassword.getText().toString().trim();

        // Validation
        if (username.isEmpty()) {
            etUsername.setError("Username is required");
            return;
        }

        if (email.isEmpty()) {
            etEmail.setError("Email is required");
            return;
        }

        // Check if email is @gmail.com only
        if (!email.endsWith("@gmail.com")) {
            etEmail.setError("Only @gmail.com email addresses are allowed");
            return;
        }

        if (password.isEmpty()) {
            etPassword.setError("Password is required");
            return;
        }

        // Check if password has at least 6 characters
        if (password.length() < 6) {
            etPassword.setError("Password must be at least 6 characters");
            return;
        }

        // Check if password contains only letters and numbers (no dots, symbols, or special characters)
        if (!password.matches("^[a-zA-Z0-9]{6,}$")) {
            etPassword.setError("Password must contain only letters and numbers, no dots or special characters");
            return;
        }

        // Check if first character of password is a letter
        if (!Character.isLetter(password.charAt(0))) {
            etPassword.setError("Password must start with a letter");
            return;
        }

        if (!password.equals(confirmPassword)) {
            etConfirmPassword.setError("Passwords do not match");
            return;
        }

        // Create signup request
        SignupRequest signupRequest = new SignupRequest(username, email, password);

        // Make API call
        Call<SignupResponse> call = apiService.signup(signupRequest);
        call.enqueue(new Callback<SignupResponse>() {
            @Override
            public void onResponse(Call<SignupResponse> call, Response<SignupResponse> response) {
                if (response.isSuccessful()) {
                    SignupResponse signupResponse = response.body();
                    if (signupResponse != null) {
                        if (signupResponse.isSuccess()) {
                            Toast.makeText(SignupActivity.this, "Signup successful!", Toast.LENGTH_SHORT).show();
                            finish();
                        } else {
                            Toast.makeText(SignupActivity.this, signupResponse.getMessage(), Toast.LENGTH_SHORT).show();
                        }
                    }
                } else {
                    String errorMsg = "Signup failed (Code: " + response.code() + ")";
                    try {
                        errorMsg = response.errorBody() != null ? response.errorBody().string() : errorMsg;
                    } catch (Exception e) {
                        android.util.Log.e("SignupActivity", "Error reading error body", e);
                    }
                    android.util.Log.e("SignupActivity", "Signup error: " + errorMsg);
                    Toast.makeText(SignupActivity.this, errorMsg, Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(Call<SignupResponse> call, Throwable t) {
                String errorMsg = "Connection failed: " + (t.getMessage() != null ? t.getMessage() : "Unknown error");
                android.util.Log.e("SignupActivity", "Signup failure", t);
                Toast.makeText(SignupActivity.this, errorMsg, Toast.LENGTH_LONG).show();
            }
        });
    }
}
