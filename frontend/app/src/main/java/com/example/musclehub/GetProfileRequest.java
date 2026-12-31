package com.example.musclehub;

public class GetProfileRequest {
    private String id;

    public GetProfileRequest(String id) {
        this.id = id;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }
}
