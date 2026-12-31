package com.example.musclehub;

import android.os.Bundle;
import android.util.Patterns;
import android.view.View;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import com.google.android.material.textfield.TextInputEditText;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ForgotPasswordActivity extends AppCompatActivity {

    private TextInputEditText etEmail, etNewPassword, etConfirmPassword;
    private ApiService apiService;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_forgot_password);

        etEmail = findViewById(R.id.et_email);
        etNewPassword = findViewById(R.id.et_new_password);
        etConfirmPassword = findViewById(R.id.et_confirm_password);

        apiService = RetrofitClient.getApiService();

        findViewById(R.id.btn_back).setOnClickListener(v -> finish());

        findViewById(R.id.btn_reset_password).setOnClickListener(v -> {
            if (validateInput()) {
                resetPassword();
            }
        });
    }

    private boolean validateInput() {
        String email = etEmail.getText().toString().trim();
        String newPassword = etNewPassword.getText().toString().trim();
        String confirmPassword = etConfirmPassword.getText().toString().trim();

        if (email.isEmpty() || !Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
            etEmail.setError("Please enter a valid email");
            etEmail.requestFocus();
            return false;
        }

        // Check if email is @gmail.com only
        if (!email.endsWith("@gmail.com")) {
            etEmail.setError("Only @gmail.com email addresses are allowed");
            etEmail.requestFocus();
            return false;
        }

        if (newPassword.isEmpty()) {
            etNewPassword.setError("Password is required");
            etNewPassword.requestFocus();
            return false;
        }

        // Check if password has at least 6 characters
        if (newPassword.length() < 6) {
            etNewPassword.setError("Password must be at least 6 characters long");
            etNewPassword.requestFocus();
            return false;
        }

        // Check if password contains only letters and numbers (no dots, symbols, or special characters)
        if (!newPassword.matches("^[a-zA-Z0-9]{6,}$")) {
            etNewPassword.setError("Password must contain only letters and numbers, no dots or special characters");
            etNewPassword.requestFocus();
            return false;
        }

        // Check if first character of password is a letter
        if (!Character.isLetter(newPassword.charAt(0))) {
            etNewPassword.setError("Password must start with a letter");
            etNewPassword.requestFocus();
            return false;
        }

        if (!newPassword.equals(confirmPassword)) {
            etConfirmPassword.setError("Passwords do not match");
            etConfirmPassword.requestFocus();
            return false;
        }

        return true;
    }

    private void resetPassword() {
        String email = etEmail.getText().toString().trim();
        String newPassword = etNewPassword.getText().toString().trim();
        String confirmPassword = etConfirmPassword.getText().toString().trim();

        ResetPasswordRequest request = new ResetPasswordRequest(email, newPassword, confirmPassword);

        apiService.resetPassword(request).enqueue(new Callback<ResetPasswordResponse>() {
            @Override
            public void onResponse(Call<ResetPasswordResponse> call, Response<ResetPasswordResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    ResetPasswordResponse resetResponse = response.body();
                    if (resetResponse.isSuccess()) {
                        Toast.makeText(ForgotPasswordActivity.this, resetResponse.getMessage(), Toast.LENGTH_SHORT).show();
                        finish();
                    } else {
                        Toast.makeText(ForgotPasswordActivity.this, resetResponse.getMessage(), Toast.LENGTH_SHORT).show();
                    }
                } else {
                    Toast.makeText(ForgotPasswordActivity.this, "Failed to reset password", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<ResetPasswordResponse> call, Throwable t) {
                Toast.makeText(ForgotPasswordActivity.this, "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }
}