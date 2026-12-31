import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, X, Flame } from 'lucide-react';
import { useToast } from '../context/ToastContext';

// Matches BmiActivity + activity_bmi.xml
export function BmiPage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const heightRef = useRef(null);

  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [result, setResult] = useState(null);

  const handleCalculate = () => {
    if (!height.trim() || !weight.trim()) {
      showToast('Please enter both height and weight');
      return;
    }

    const hMeters = parseFloat(height) / 100;
    const wKg = parseFloat(weight);

    if (Number.isNaN(hMeters) || Number.isNaN(wKg) || hMeters <= 0 || wKg <= 0) {
      showToast('Please enter valid values');
      return;
    }

    const bmi = wKg / (hMeters * hMeters);

    let status;
    let advice;
    let color;

    if (bmi < 18.5) {
      status = 'Underweight';
      color = '#3498DB';
      advice = 'Focus on nutrient-dense foods and strength training to build healthy weight.';
    } else if (bmi < 25) {
      status = 'Normal';
      color = '#2ECC71';
      advice = 'Great job! Maintain your current balanced diet and regular physical activity.';
    } else if (bmi < 30) {
      status = 'Overweight';
      color = '#F1C40F';
      advice = 'Consider a combination of cardio and strength training with a calorie-controlled diet.';
    } else {
      status = 'Obese';
      color = '#E74C3C';
      advice = 'Focus on strength training and a calorie-rich diet to build muscle mass. Consult a nutritionist for a personalized plan.';
    }

    setResult({
      value: bmi.toFixed(1),
      status,
      advice,
      color,
    });
  };

  const handleReset = () => {
    setHeight('');
    setWeight('');
    setResult(null);
    heightRef.current?.focus();
  };

  return (
    <div className="app-shell">
      <div className="screen-scroll" style={{ padding: 24 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 48,
              height: 48,
              minWidth: 48,
              borderRadius: '50%',
              background: '#FF8A8A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
            }}
          >
            <TrendingUp size={24} strokeWidth={2.4} />
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: '#1A1A1A' }}>BMI Calculator</h1>
            <p style={{ fontSize: 12, color: '#888888', marginTop: 2 }}>Track your fitness</p>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close"
            onClick={() => navigate(-1)}
          >
            <X size={22} color="#888888" />
          </button>
        </div>

        {/* Calculator Card */}
        <div
          style={{
            marginTop: 32,
            background: '#F5F5F5',
            borderRadius: 24,
            padding: 24,
          }}
        >
          <label
            htmlFor="bmi-height"
            style={{ fontSize: 14, color: '#888888', fontWeight: 500, display: 'block' }}
          >
            Height (cm)
          </label>
          <input
            ref={heightRef}
            id="bmi-height"
            type="number"
            inputMode="decimal"
            placeholder="Enter height"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            style={{
              width: '100%',
              height: 56,
              marginTop: 8,
              border: 'none',
              outline: 'none',
              borderRadius: 16,
              background: '#EEEEEE',
              padding: '0 16px',
              fontSize: 16,
              color: '#1A1A1A',
            }}
          />

          <label
            htmlFor="bmi-weight"
            style={{
              fontSize: 14,
              color: '#888888',
              fontWeight: 500,
              display: 'block',
              marginTop: 20,
            }}
          >
            Weight (kg)
          </label>
          <input
            id="bmi-weight"
            type="number"
            inputMode="decimal"
            placeholder="Enter weight"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            style={{
              width: '100%',
              height: 56,
              marginTop: 8,
              border: 'none',
              outline: 'none',
              borderRadius: 16,
              background: '#EEEEEE',
              padding: '0 16px',
              fontSize: 16,
              color: '#1A1A1A',
            }}
          />

          <button
            type="button"
            className="btn-primary tall"
            style={{ marginTop: 28, height: 56 }}
            onClick={handleCalculate}
          >
            Calculate BMI
          </button>
        </div>

        {/* Result Card */}
        {result && (
          <div
            style={{
              marginTop: 24,
              background: '#F5F5F5',
              borderRadius: 24,
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 14, color: '#888888' }}>Your BMI</span>
            <span
              style={{
                fontSize: 48,
                fontWeight: 800,
                color: '#FF8A8A',
                marginTop: 4,
                lineHeight: 1.1,
              }}
            >
              {result.value}
            </span>

            <span
              style={{
                marginTop: 16,
                background: result.color,
                color: '#FFFFFF',
                fontSize: 16,
                fontWeight: 700,
                padding: '8px 24px',
                borderRadius: 16,
              }}
            >
              {result.status}
            </span>

            <div
              style={{
                width: '100%',
                marginTop: 24,
                background: '#EEEEEE',
                borderRadius: 16,
                padding: 16,
              }}
            >
              <p style={{ fontSize: 14, fontWeight: 700, color: '#1A1A1A' }}>Fitness Advice</p>
              <p style={{ fontSize: 12, color: '#888888', marginTop: 8, lineHeight: 1.5 }}>
                {result.advice}
              </p>
            </div>

            <button
              type="button"
              onClick={handleReset}
              style={{
                marginTop: 20,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                color: '#FF8A8A',
                fontSize: 14,
                fontWeight: 700,
                padding: '8px 16px',
              }}
            >
              <Flame size={18} />
              <span>Reset</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
