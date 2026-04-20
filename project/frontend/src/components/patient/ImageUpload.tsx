import { useState, useRef, useCallback } from 'react';
import { Upload, X, CheckCircle, Clock, AlertTriangle, Loader2, Image as ImageIcon, FileImage } from 'lucide-react';
import { imageApi } from '../../services/api';
import type { DiagnosisResult } from '../../types';

const DEMO_DIAGNOSES: DiagnosisResult[] = [
  {
    id: 'diag_1',
    condition: 'Eczema (Atopic Dermatitis)',
    confidence: 0.87,
    imageUrl: 'https://images.pexels.com/photos/4226256/pexels-photo-4226256.jpeg?w=200',
    uploadedAt: new Date(Date.now() - 86400000 * 2),
    status: 'confirmed',
    patientId: 'patient_1',
    patientName: 'John Patient',
    doctorNotes: 'Diagnosis confirmed. Prescribed topical corticosteroid.',
  },
  {
    id: 'diag_2',
    condition: 'Contact Dermatitis',
    confidence: 0.73,
    imageUrl: 'https://images.pexels.com/photos/3845810/pexels-photo-3845810.jpeg?w=200',
    uploadedAt: new Date(Date.now() - 3600000),
    status: 'pending',
    patientId: 'patient_1',
    patientName: 'John Patient',
  },
];

const statusConfig = {
  pending: { icon: Clock, label: 'Awaiting Review', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
  confirmed: { icon: CheckCircle, label: 'Confirmed', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' },
  corrected: { icon: AlertTriangle, label: 'Diagnosis Updated', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
};

export default function ImageUpload() {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<DiagnosisResult | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [diagnoses] = useState<DiagnosisResult[]>(DEMO_DIAGNOSES);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File) => {
    if (!f.type.startsWith('image/')) {
      setUploadError('Please upload a valid image file (JPG, PNG, etc.)');
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setUploadError('File size must be under 10MB.');
      return;
    }
    setFile(f);
    setUploadError(null);
    setUploadResult(null);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleFile(dropped);
  }, []);

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    setUploadError(null);
    try {
      const result = await imageApi.uploadImage(file, 'patient_1');
      setUploadResult(result);
      setFile(null);
      setPreview(null);
    } catch {
      setUploadError('Upload failed. Please ensure the backend is running and try again.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="px-6 py-5 bg-white border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
            <FileImage size={20} className="text-blue-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Image Analysis</h2>
            <p className="text-xs text-gray-500">Upload medical images for AI-powered diagnosis</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          className={`border-2 border-dashed rounded-2xl p-8 transition-all duration-200 cursor-pointer text-center ${
            isDragging ? 'border-blue-400 bg-blue-50 scale-[1.01]' : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50/30'
          }`}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />

          {preview ? (
            <div className="relative">
              <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-xl object-contain shadow-md" />
              <button
                onClick={(e) => { e.stopPropagation(); setPreview(null); setFile(null); }}
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
              >
                <X size={12} />
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto">
                <Upload size={28} className="text-blue-400" />
              </div>
              <div>
                <p className="text-gray-700 font-medium">Drop your image here, or click to browse</p>
                <p className="text-sm text-gray-400 mt-1">Supports JPG, PNG, WEBP — Max 10MB</p>
              </div>
            </div>
          )}
        </div>

        {uploadError && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 px-4 py-3 rounded-xl">
            <AlertTriangle size={15} />
            {uploadError}
          </div>
        )}

        {file && (
          <div className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                <ImageIcon size={18} className="text-gray-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-800">{file.name}</p>
                <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            </div>
            <button
              onClick={handleUpload}
              disabled={isUploading}
              className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md shadow-blue-200"
            >
              {isUploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
              {isUploading ? 'Analyzing...' : 'Analyze Image'}
            </button>
          </div>
        )}

        {uploadResult && (
          <div className="bg-white border border-emerald-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle size={18} className="text-emerald-500" />
              <h3 className="font-semibold text-gray-900">Analysis Complete</h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Detected Condition</span>
                <span className="text-sm font-semibold text-gray-800">{uploadResult.condition}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Confidence</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${uploadResult.confidence * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-800">{(uploadResult.confidence * 100).toFixed(0)}%</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg mt-3">
              A doctor will review this diagnosis shortly. Do not rely solely on AI analysis.
            </p>
          </div>
        )}

        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Previous Analyses</h3>
          <div className="space-y-3">
            {diagnoses.map((diag) => {
              const cfg = statusConfig[diag.status];
              const StatusIcon = cfg.icon;
              return (
                <div key={diag.id} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm flex items-start gap-4">
                  <img
                    src={diag.imageUrl}
                    alt="diagnosis"
                    className="w-16 h-16 rounded-xl object-cover flex-shrink-0 bg-gray-100"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-gray-900 text-sm">{diag.condition}</p>
                      <span className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full border flex-shrink-0 ${cfg.color} ${cfg.bg} ${cfg.border}`}>
                        <StatusIcon size={11} />
                        {cfg.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Confidence: {(diag.confidence * 100).toFixed(0)}% &middot; {new Date(diag.uploadedAt).toLocaleDateString()}
                    </p>
                    {diag.doctorNotes && (
                      <p className="text-xs text-gray-600 mt-1.5 bg-gray-50 px-2 py-1.5 rounded-lg">
                        <span className="font-medium">Doctor note:</span> {diag.doctorNotes}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
