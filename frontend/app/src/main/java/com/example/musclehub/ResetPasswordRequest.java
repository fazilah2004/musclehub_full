package com.example.musclehub;

public class ResetPasswordRequest {
    private String email;
    private String new_password;
    private String confirm_password;

    public ResetPasswordRequest(String email, String newPassword, String confirmPassword) {
        this.email = email;
        this.new_password = newPassword;
        this.confirm_password = confirmPassword;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getNewPassword() {
        return new_password;
    }

    public void setNewPassword(String newPassword) {
        this.new_password = newPassword;
    }

    public String getConfirmPassword() {
        return confirm_password;
    }

    public void setConfirmPassword(String confirmPassword) {
        this.confirm_password = confirmPassword;
    }
}
