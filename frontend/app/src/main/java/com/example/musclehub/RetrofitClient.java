package com.example.musclehub;

import okhttp3.OkHttpClient;
import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;
import java.util.concurrent.TimeUnit;

public class RetrofitClient {
    private static final String BASE_URL = "http://10.211.225.83/musclehub/";
    private static Retrofit retrofit;

    public static Retrofit getRetrofit() {
        if (retrofit == null) {
            try {
                OkHttpClient okHttpClient = new OkHttpClient.Builder()
                        .connectTimeout(30, TimeUnit.SECONDS)
                        .readTimeout(30, TimeUnit.SECONDS)
                        .writeTimeout(30, TimeUnit.SECONDS)
                        .build();

                retrofit = new Retrofit.Builder()
                        .baseUrl(BASE_URL)
                        .client(okHttpClient)
                        .addConverterFactory(GsonConverterFactory.create())
                        .build();
            } catch (Exception e) {
                android.util.Log.e("RetrofitClient", "Error initializing Retrofit", e);
            }
        }
        return retrofit;
    }

    public static ApiService getApiService() {
        Retrofit retroInstance = getRetrofit();
        if (retroInstance == null) {
            throw new RuntimeException("Failed to initialize Retrofit");
        }
        return retroInstance.create(ApiService.class);
    }
}
