import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, Camera, Sparkles, Loader2 } from 'lucide-react';
import { EQUIPMENT_AI_LABELS } from '../data/workouts';
import { useToast } from '../context/ToastContext';

const IMAGE_SIZE = 224;
const MODEL_URL = '/models/gym_equipment_classifier.tflite';

// Matches WorkoutAiActivity + activity_workout_ai.xml
// Uses your exact Android TFLite model (place gym_equipment_classifier.tflite in public/models/)
export function EquipmentAiPage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const fileInputRef = useRef(null);
  const imgRef = useRef(null);

  const [previewUrl, setPreviewUrl] = useState(null);
  const [detecting, setDetecting] = useState(false);
  const [resultText, setResultText] = useState('');
  const [modelNotice, setModelNotice] = useState('');

  const handleChooseFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      showToast('No image selected');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setResultText('');
    setModelNotice('');
    showToast('Image selected');
  };

  const runTfliteDetection = async () => {
    if (!previewUrl) {
      showToast('Please choose an image first');
      return;
    }

    setDetecting(true);
    setModelNotice('');

    try {
      // Check if the TFLite model asset has been placed in public/models/
      const headResp = await fetch(MODEL_URL, { method: 'HEAD' });
      if (!headResp.ok) {
        throw new Error('MODEL_MISSING');
      }

      // Dynamically load TFJS & TFLite runtime (variable specifier prevents Vite dev pre-resolution errors)
      const tfModule = '@tensorflow/tfjs';
      const tfliteModule = '@tensorflow/tfjs-tflite';
      const tf = await import(/* @vite-ignore */ tfModule);
      const tflite = await import(/* @vite-ignore */ tfliteModule);

      const model = await tflite.loadTFLiteModel(MODEL_URL);

      const img = imgRef.current;
      const tensor = tf.tidy(() => {
        const pixels = tf.browser.fromPixels(img);
        const resized = tf.image.resizeBilinear(pixels, [IMAGE_SIZE, IMAGE_SIZE]);
        const normalized = resized.div(255.0);
        return normalized.expandDims(0);
      });

      const prediction = model.predict(tensor);
      const scores = await prediction.data();
      tensor.dispose();
      prediction.dispose();

      let maxIndex = 0;
      let maxProb = -1;
      for (let i = 0; i < EQUIPMENT_AI_LABELS.length; i++) {
        const prob = scores[i] ?? 0;
        if (prob > maxProb) {
          maxProb = prob;
          maxIndex = i;
        }
      }

      const confidence = (maxProb * 100).toFixed(2);
      setResultText(`Detected: ${EQUIPMENT_AI_LABELS[maxIndex]} (${confidence}%)`);
    } catch (err) {
      if (err.message === 'MODEL_MISSING') {
        setModelNotice(
          'Copy E:\\MUSCLEHUB og final\\MUSCLEHUB6\\app\\src\\main\\assets\\gym_equipment_classifier.tflite to public/models/gym_equipment_classifier.tflite and ensure @tensorflow/tfjs & @tensorflow/tfjs-tflite are installed for live in-browser TFLite inference.'
        );
        showToast('TFLite model file not found in public/models/');
      } else {
        setModelNotice(
          'Unable to initialize TensorFlow.js TFLite runtime. Run "npm install @tensorflow/tfjs @tensorflow/tfjs-tflite" and verify the model file exists in public/models/.'
        );
        showToast('AI failed');
      }
    } finally {
      setDetecting(false);
    }
  };

  return (
    <div className="app-shell surface">
      <div className="screen-scroll" style={{ paddingBottom: 40 }}>
        {/* Curved Coral Header */}
        <div className="curved-header medium">
          <button
            type="button"
            className="icon-btn-translucent"
            aria-label="Back"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={20} />
          </button>

          <h1>Equipment Ai</h1>
          <p className="subtitle">Get Equipment Name instantly</p>
        </div>

        {/* Overlapping Upload Card */}
        <div
          className="card"
          style={{
            margin: '-40px 24px 0',
            padding: 24,
            boxShadow: 'var(--shadow-elevated)',
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#121926' }}>
            Upload Equipment Image
          </h2>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleChooseFile}
            style={{ display: 'none' }}
          />

          {previewUrl ? (
            <div style={{ marginTop: 20 }}>
              <img
                ref={imgRef}
                src={previewUrl}
                alt="Selected image preview"
                crossOrigin="anonymous"
                style={{
                  width: '100%',
                  height: 240,
                  objectFit: 'cover',
                  borderRadius: 16,
                  display: 'block',
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  marginTop: 10,
                  color: '#FF8A8A',
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                Choose a different image
              </button>
            </div>
          ) : (
            <div
              style={{
                marginTop: 22,
                height: 240,
                borderRadius: 14,
                background: '#F9FAFB',
                border: '1.5px dashed #E4E7EC',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 20,
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(18, 25, 38, 0.06)',
                  color: '#667085',
                }}
              >
                <Upload size={26} />
              </div>

              <p
                style={{
                  marginTop: 16,
                  fontSize: 14,
                  color: '#98A2B3',
                  lineHeight: 1.45,
                  whiteSpace: 'pre-line',
                }}
              >
                {'Upload an image of your\nequipment'}
              </p>

              <button
                type="button"
                className="btn-black"
                style={{ marginTop: 20 }}
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera size={18} />
                <span>Choose Image</span>
              </button>
            </div>
          )}

          {/* Detection Result Card (#1F2937) */}
          {resultText && (
            <div
              style={{
                marginTop: 22,
                background: '#1F2937',
                borderRadius: 16,
                padding: 20,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.14)',
              }}
            >
              <p style={{ fontSize: 15, fontWeight: 700, color: '#FFFFFF' }}>Detection Result</p>
              <p
                style={{
                  marginTop: 10,
                  fontSize: 18,
                  fontWeight: 700,
                  color: '#FF8A8A',
                }}
              >
                {resultText}
              </p>
            </div>
          )}

          {modelNotice && (
            <div
              style={{
                marginTop: 16,
                background: '#FFF4F4',
                borderRadius: 12,
                padding: 14,
                fontSize: 12,
                color: '#B42318',
                lineHeight: 1.5,
              }}
            >
              {modelNotice}
            </div>
          )}

          <button
            type="button"
            className="btn-primary tall"
            style={{ marginTop: 22 }}
            onClick={runTfliteDetection}
            disabled={detecting}
          >
            {detecting ? (
              <>
                <Loader2 size={20} className="spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <Sparkles size={20} />
                <span>Get AI Equipment detect</span>
              </>
            )}
          </button>
        </div>

        <p
          style={{
            margin: '36px 40px 0',
            textAlign: 'center',
            fontSize: 14,
            color: '#98A2B3',
            lineHeight: 1.5,
            whiteSpace: 'pre-line',
          }}
        >
          {'Our AI analyzes your equipment to build the\nperfect routine.'}
        </p>
      </div>
    </div>
  );
}
