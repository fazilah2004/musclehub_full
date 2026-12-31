package com.example.musclehub;

import android.os.Bundle;
import android.view.View;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

import java.util.Locale;

public class BmiActivity extends AppCompatActivity {

    private EditText etHeight, etWeight;
    private CardView cvResult, cvCalculator;
    private TextView tvBmiValue, tvBmiStatus, tvFitnessAdvice;
    private LinearLayout llReset;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_bmi);

        etHeight = findViewById(R.id.et_height);
        etWeight = findViewById(R.id.et_weight);
        cvResult = findViewById(R.id.cv_result);
        cvCalculator = findViewById(R.id.cv_calculator);
        tvBmiValue = findViewById(R.id.tv_bmi_value);
        tvBmiStatus = findViewById(R.id.tv_bmi_status);
        tvFitnessAdvice = findViewById(R.id.tv_fitness_advice);
        llReset = findViewById(R.id.ll_reset);

        findViewById(R.id.btn_close).setOnClickListener(v -> finish());

        findViewById(R.id.btn_calculate).setOnClickListener(v -> calculateBmi());

        if (llReset != null) {
            llReset.setOnClickListener(v -> resetCalculator());
        }
    }

    private void calculateBmi() {
        String heightStr = etHeight.getText().toString();
        String weightStr = etWeight.getText().toString();

        if (heightStr.isEmpty() || weightStr.isEmpty()) {
            Toast.makeText(this, "Please enter both height and weight", Toast.LENGTH_SHORT).show();
            return;
        }

        try {
            float height = Float.parseFloat(heightStr) / 100; // cm to meters
            float weight = Float.parseFloat(weightStr);

            if (height <= 0 || weight <= 0) {
                Toast.makeText(this, "Please enter valid values", Toast.LENGTH_SHORT).show();
                return;
            }

            float bmi = weight / (height * height);
            displayResult(bmi);
        } catch (NumberFormatException e) {
            Toast.makeText(this, "Invalid input", Toast.LENGTH_SHORT).show();
        }
    }

    private void displayResult(float bmi) {
        cvResult.setVisibility(View.VISIBLE);
        tvBmiValue.setText(String.format(Locale.getDefault(), "%.1f", bmi));

        String status;
        String advice;
        int color;

        if (bmi < 18.5) {
            status = "Underweight";
            color = 0xFF3498DB; // Blue
            advice = "Focus on nutrient-dense foods and strength training to build healthy weight.";
        } else if (bmi < 25) {
            status = "Normal";
            color = 0xFF2ECC71; // Green
            advice = "Great job! Maintain your current balanced diet and regular physical activity.";
        } else if (bmi < 30) {
            status = "Overweight";
            color = 0xFFF1C40F; // Yellow
            advice = "Consider a combination of cardio and strength training with a calorie-controlled diet.";
        } else {
            status = "Obese";
            color = 0xFFE74C3C; // Red
            advice = "Focus on strength training and a calorie-rich diet to build muscle mass. Consult a nutritionist for a personalized plan.";
        }

        tvBmiStatus.setText(status);
        tvBmiStatus.getBackground().setTint(color);
        tvFitnessAdvice.setText(advice);
        
        // Hide keyboard or scroll to result if needed
    }

    private void resetCalculator() {
        etHeight.setText("");
        etWeight.setText("");
        cvResult.setVisibility(View.GONE);
        etHeight.requestFocus();
    }
}