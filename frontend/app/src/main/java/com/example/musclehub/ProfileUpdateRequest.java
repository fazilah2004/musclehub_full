package com.example.musclehub;

public class ProfileUpdateRequest {
    private String id;
    private String full_name;
    private String email;

    public ProfileUpdateRequest(String id, String fullName, String email) {
        this.id = id;
        this.full_name = fullName;
        this.email = email;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getFull_name() {
        return full_name;
    }

    public void setFull_name(String full_name) {
        this.full_name = full_name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
