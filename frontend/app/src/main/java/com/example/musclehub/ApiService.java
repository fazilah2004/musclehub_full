package com.example.musclehub;

import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.Multipart;
import retrofit2.http.POST;
import retrofit2.http.Part;

public interface ApiService {
    @POST("signup.php")
    Call<SignupResponse> signup(@Body SignupRequest signupRequest);

    @POST("login.php")
    Call<LoginResponse> login(@Body LoginRequest loginRequest);

    @Multipart
    @POST("profile_api.php")
    Call<ProfileUpdateResponse> updateProfile(
            @Part("id") RequestBody id,
            @Part("full_name") RequestBody fullName,
            @Part("email") RequestBody email,
            @Part MultipartBody.Part profileImage
    );

    @POST("profile_api.php")
    Call<ProfileUpdateResponse> updateProfileWithoutImage(
            @Body UpdateProfileRequest request
    );

    @POST("get_profile_api.php")
    Call<GetProfileResponse> getProfile(@Body GetProfileRequest request);

    @POST("reset_password.php")
    Call<ResetPasswordResponse> resetPassword(@Body ResetPasswordRequest request);
}