package com.example.musclehub;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.ImageDecoder;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.PickVisualMediaRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;
import androidx.constraintlayout.widget.ConstraintLayout;

import org.tensorflow.lite.Interpreter;
import org.tensorflow.lite.support.common.FileUtil;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;

public class WorkoutAiActivity extends AppCompatActivity {

    private ActivityResultLauncher<PickVisualMediaRequest> pickMedia;
    private Uri selectedImageUri;
    private Interpreter tflite;
    
    private ImageView ivPreview;
    private ConstraintLayout clUploadPlaceholder;
    private CardView cvResult;
    private TextView tvDetectionResult;

    private static final int IMAGE_SIZE = 224;

    // ⚠️ MUST MATCH TRAINING ORDER
    private final String[] labels = {
            "Dumbbells",
            "Elliptical Machine",
            "Home Machine",
            "Recumbent Bike"
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_workout_ai);

        // Initialize UI elements
        ivPreview = findViewById(R.id.iv_preview);
        clUploadPlaceholder = findViewById(R.id.cl_upload_placeholder);
        cvResult = findViewById(R.id.cv_result);
        tvDetectionResult = findViewById(R.id.tv_detection_result);

        loadModel();

        findViewById(R.id.btn_back).setOnClickListener(v -> onBackPressed());

        // Image Picker
        pickMedia = registerForActivityResult(
                new ActivityResultContracts.PickVisualMedia(),
                uri -> {
                    if (uri != null) {
                        selectedImageUri = uri;
                        displayImagePreview(uri);
                        Toast.makeText(this, "Image selected", Toast.LENGTH_SHORT).show();
                    } else {
                        Toast.makeText(this, "No image selected", Toast.LENGTH_SHORT).show();
                    }
                }
        );

        findViewById(R.id.btn_choose_image).setOnClickListener(v ->
                pickMedia.launch(
                        new PickVisualMediaRequest.Builder()
                                .setMediaType(ActivityResultContracts.PickVisualMedia.ImageOnly.INSTANCE)
                                .build()
                )
        );

        findViewById(R.id.btn_get_ai).setOnClickListener(v -> runAiDetection());
    }

    // ---------------------------
    // DISPLAY IMAGE PREVIEW
    // ---------------------------
    private void displayImagePreview(Uri uri) {
        new Thread(() -> {
            try {
                Bitmap bitmap;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                    bitmap = ImageDecoder.decodeBitmap(
                            ImageDecoder.createSource(getContentResolver(), uri)
                    );
                } else {
                    bitmap = MediaStore.Images.Media.getBitmap(getContentResolver(), uri);
                }

                runOnUiThread(() -> {
                    if (isFinishing() || isDestroyed()) return;
                    ivPreview.setImageBitmap(bitmap);
                    ivPreview.setVisibility(View.VISIBLE);
                    clUploadPlaceholder.setVisibility(View.GONE);
                    cvResult.setVisibility(View.GONE);
                });

            } catch (Exception e) {
                e.printStackTrace();
                runOnUiThread(() -> {
                    if (isFinishing() || isDestroyed()) return;
                    Toast.makeText(this, "Failed to load image preview", Toast.LENGTH_SHORT).show();
                });
            }
        }).start();
    }

    // ---------------------------
    // LOAD TFLITE MODEL
    // ---------------------------
    private void loadModel() {
        try {
            tflite = new Interpreter(
                    FileUtil.loadMappedFile(this, "gym_equipment_classifier.tflite")
            );
        } catch (IOException e) {
            e.printStackTrace();
            Toast.makeText(this, "Model load failed", Toast.LENGTH_LONG).show();
        }
    }

    // ---------------------------
    // RUN AI
    // ---------------------------
    private void runAiDetection() {

        if (selectedImageUri == null) {
            Toast.makeText(this, "Please choose an image first", Toast.LENGTH_SHORT).show();
            return;
        }

        Uri uri = selectedImageUri;
        new Thread(() -> {
            try {
                Bitmap bitmap;

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                    bitmap = ImageDecoder.decodeBitmap(
                            ImageDecoder.createSource(getContentResolver(), uri)
                    );
                } else {
                    bitmap = MediaStore.Images.Media.getBitmap(getContentResolver(), uri);
                }

                Bitmap resized = Bitmap.createScaledBitmap(bitmap, IMAGE_SIZE, IMAGE_SIZE, true);
                ByteBuffer inputBuffer = convertBitmapToByteBuffer(resized);

                float[][] output = new float[1][labels.length];
                tflite.run(inputBuffer, output);

                int maxIndex = 0;
                float maxProb = 0f;

                for (int i = 0; i < labels.length; i++) {
                    if (output[0][i] > maxProb) {
                        maxProb = output[0][i];
                        maxIndex = i;
                    }
                }

                String result = labels[maxIndex] + " (" + String.format("%.2f", maxProb * 100) + "%)";
                runOnUiThread(() -> {
                    if (isFinishing() || isDestroyed()) return;
                    displayDetectionResult(result);
                });

            } catch (Exception e) {
                e.printStackTrace();
                runOnUiThread(() -> {
                    if (isFinishing() || isDestroyed()) return;
                    Toast.makeText(this, "AI failed", Toast.LENGTH_LONG).show();
                });
            }
        }).start();
    }

    // ---------------------------
    // DISPLAY DETECTION RESULT
    // ---------------------------
    private void displayDetectionResult(String result) {
        tvDetectionResult.setText("Detected: " + result);
        cvResult.setVisibility(View.VISIBLE);
    }

    // ---------------------------
    // IMAGE → BYTEBUFFER
    // ---------------------------
    private ByteBuffer convertBitmapToByteBuffer(Bitmap bitmap) {
        // Ensure we can access pixel data: hardware bitmaps don't support getPixels()/getPixel().
        try {
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
                Bitmap.Config config = bitmap.getConfig();
                if (config == Bitmap.Config.HARDWARE || config == null) {
                    Bitmap converted = bitmap.copy(Bitmap.Config.ARGB_8888, false);
                    if (converted != null) {
                        bitmap = converted;
                    } else {
                        Bitmap tmp = Bitmap.createBitmap(bitmap.getWidth(), bitmap.getHeight(), Bitmap.Config.ARGB_8888);
                        Canvas canvas = new Canvas(tmp);
                        canvas.drawBitmap(bitmap, 0f, 0f, null);
                        bitmap = tmp;
                    }
                }
            }

            ByteBuffer buffer = ByteBuffer.allocateDirect(4 * IMAGE_SIZE * IMAGE_SIZE * 3);
            buffer.order(ByteOrder.nativeOrder());

            int[] pixels = new int[IMAGE_SIZE * IMAGE_SIZE];
            bitmap.getPixels(pixels, 0, IMAGE_SIZE, 0, 0, IMAGE_SIZE, IMAGE_SIZE);

            for (int pixel : pixels) {
                buffer.putFloat(((pixel >> 16) & 0xFF) / 255f);
                buffer.putFloat(((pixel >> 8) & 0xFF) / 255f);
                buffer.putFloat((pixel & 0xFF) / 255f);
            }

            return buffer;
        } catch (IllegalStateException e) {
            // As a safe fallback, draw into an explicit ARGB_8888 bitmap then read pixels.
            Bitmap tmp = Bitmap.createBitmap(bitmap.getWidth(), bitmap.getHeight(), Bitmap.Config.ARGB_8888);
            Canvas canvas = new Canvas(tmp);
            canvas.drawBitmap(bitmap, 0f, 0f, null);

            ByteBuffer buffer = ByteBuffer.allocateDirect(4 * IMAGE_SIZE * IMAGE_SIZE * 3);
            buffer.order(ByteOrder.nativeOrder());

            int[] pixels = new int[IMAGE_SIZE * IMAGE_SIZE];
            tmp.getPixels(pixels, 0, IMAGE_SIZE, 0, 0, IMAGE_SIZE, IMAGE_SIZE);

            for (int pixel : pixels) {
                buffer.putFloat(((pixel >> 16) & 0xFF) / 255f);
                buffer.putFloat(((pixel >> 8) & 0xFF) / 255f);
                buffer.putFloat((pixel & 0xFF) / 255f);
            }

            return buffer;
        }
    }
}
