package com.example.musclehub;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import androidx.appcompat.app.AppCompatActivity;
import com.google.android.material.bottomsheet.BottomSheetDialog;

public class BeginnerConfidenceActivity extends AppCompatActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_beginner_confidence);

        findViewById(R.id.btn_back).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                markStep1Completed();
                onBackPressed();
            }
        });

        findViewById(R.id.cv_first_day).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                showFirstDayBottomSheet();
            }
        });

        findViewById(R.id.cv_where_to_start).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                showWhereToStartBottomSheet();
            }
        });

        findViewById(R.id.cv_how_to_use).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                showHowToUseMachinesBottomSheet();
            }
        });

        findViewById(R.id.cv_gym_etiquette).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                showGymEtiquetteBottomSheet();
            }
        });
    }

    private void markStep1Completed() {
        SharedPreferences prefs = getSharedPreferences("BeginnerGuide", MODE_PRIVATE);
        if (prefs.getInt("step", 1) < 2) {
            prefs.edit().putInt("step", 2).apply();
        }
    }

    private void showFirstDayBottomSheet() {
        BottomSheetDialog bottomSheetDialog = new BottomSheetDialog(this, R.style.BottomSheetDialogTheme);
        View bottomSheetView = getLayoutInflater().inflate(R.layout.bottom_sheet_first_day, null);
        bottomSheetDialog.setContentView(bottomSheetView);

        ImageView closeBtn = bottomSheetView.findViewById(R.id.btn_sheet_close);
        closeBtn.setOnClickListener(v -> bottomSheetDialog.dismiss());

        bottomSheetDialog.show();
    }

    private void showWhereToStartBottomSheet() {
        BottomSheetDialog bottomSheetDialog = new BottomSheetDialog(this, R.style.BottomSheetDialogTheme);
        View bottomSheetView = getLayoutInflater().inflate(R.layout.bottom_sheet_where_to_start, null);
        bottomSheetDialog.setContentView(bottomSheetView);

        ImageView closeBtn = bottomSheetView.findViewById(R.id.btn_sheet_close);
        closeBtn.setOnClickListener(v -> bottomSheetDialog.dismiss());

        bottomSheetDialog.show();
    }

    private void showHowToUseMachinesBottomSheet() {
        BottomSheetDialog bottomSheetDialog = new BottomSheetDialog(this, R.style.BottomSheetDialogTheme);
        View bottomSheetView = getLayoutInflater().inflate(R.layout.bottom_sheet_how_to_use_machines, null);
        bottomSheetDialog.setContentView(bottomSheetView);

        ImageView closeBtn = bottomSheetView.findViewById(R.id.btn_sheet_close);
        closeBtn.setOnClickListener(v -> bottomSheetDialog.dismiss());

        bottomSheetDialog.show();
    }

    private void showGymEtiquetteBottomSheet() {
        BottomSheetDialog bottomSheetDialog = new BottomSheetDialog(this, R.style.BottomSheetDialogTheme);
        View bottomSheetView = getLayoutInflater().inflate(R.layout.bottom_sheet_gym_etiquette, null);
        bottomSheetDialog.setContentView(bottomSheetView);

        ImageView closeBtn = bottomSheetView.findViewById(R.id.btn_sheet_close);
        closeBtn.setOnClickListener(v -> bottomSheetDialog.dismiss());

        bottomSheetDialog.show();
    }
}