import { useState, useEffect } from 'react';
import { CheckCircle, CreditCard as Edit3, X, AlertTriangle, Activity, Loader2, Brain } from 'lucide-react';
import { doctorApi } from '../../services/api';
import type { DiagnosisResult } from '../../types';

const DEMO_DIAGNOSES: DiagnosisResult[] = [
  {
    id: 'diag_1',
    condition: 'Contact Dermatitis',
    confidence: 0.73,
    imageUrl: 'https://images.pexels.com/photos/3845810/pexels-photo-3845810.jpeg?w=300',
    uploadedAt: new Date(Date.now() - 3600000),
    status: 'pending',
    patientId: 'p1',
    patientName: 'John Patient',
  },
  {
    id: 'diag_2',
    condition: 'Psoriasis',
    confidence: 0.81,
    imageUrl: 'https://images.pexels.com/photos/4226256/pexels-photo-4226256.jpeg?w=300',
    uploadedAt: new Date(Date.now() - 7200000),
    status: 'pending',
    patientId: 'p2',
    patientName: 'Alice Brown',
  },
  {
    id: 'diag_3',
    condition: 'Eczema (Atopic Dermatitis)',
    confidence: 0.92,
    imageUrl: 'https://images.pexels.com/photos/5473182/pexels-photo-5473182.jpeg?w=300',
    uploadedAt: new Date(Date.now() - 86400000),
    status: 'confirmed',
    patientId: 'p3',
    patientName: 'Robert Kim',
    doctorNotes: 'Confirmed. Prescribed betamethasone cream.',
  },
  {
    id: 'diag_4',
    condition: 'Acne Vulgaris',
    confidence: 0.65,
    imageUrl: 'https://images.pexels.com/photos/4225880/pexels-photo-4225880.jpeg?w=300',
    uploadedAt: new Date(Date.now() - 172800000),
    status: 'corrected',
    patientId: 'p4',
    patientName: 'Emma Wilson',
    correctedDiagnosis: 'Rosacea',
    doctorNotes: 'AI misclassified. Pattern consistent with rosacea. Referred to dermatologist.',
  },
];

interface ReviewModalProps {
  diagnosis: DiagnosisResult;
  onClose: () => void;
  onConfirm: (id: string, notes: string) => Promise<void>;
  onCorrect: (id: string, corrected: string, notes: string) => Promise<void>;
}

function ReviewModal({ diagnosis, onClose, onConfirm, onCorrect }: ReviewModalProps) {
  const [mode, setMode] = useState<'confirm' | 'correct'>('confirm');
  const [notes, setNotes] = useState('');
  const [corrected, setCorrected] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      if (mode === 'confirm') {
        await onConfirm(diagnosis.id, notes);
      } else {
        await onCorrect(diagnosis.id, corrected, notes);
      }
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-900">Review AI Diagnosis</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex gap-4">
            <img
              src={diagnosis.imageUrl}
              alt="diagnosis"
              className="w-24 h-24 rounded-xl object-cover flex-shrink-0 bg-gray-100"
            />
            <div>
              <p className="text-xs text-gray-500 mb-1">AI Diagnosis</p>
              <p className="font-semibold text-gray-900">{diagnosis.condition}</p>
              <p className="text-sm text-gray-500 mt-1">Patient: {diagnosis.patientName}</p>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${diagnosis.confidence >= 0.8 ? 'bg-emerald-500' : diagnosis.confidence >= 0.65 ? 'bg-amber-500' : 'bg-red-500'}`}
                    style={{ width: `${diagnosis.confidence * 100}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-gray-700">{(diagnosis.confidence * 100).toFixed(0)}%</span>
              </div>
              <div className="flex items-center gap-1 mt-1">
                <Brain size={11} className="text-gray-400" />
                <span className="text-xs text-gray-400">Online learning will be triggered on review</span>
              </div>
            </div>
          </div>

          <div className="flex bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => setMode('confirm')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${
                mode === 'confirm' ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500'
              }`}
            >
              <CheckCircle size={15} />
              Confirm Diagnosis
            </button>
            <button
              onClick={() => setMode('correct')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${
                mode === 'correct' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500'
              }`}
            >
              <Edit3 size={15} />
              Correct Diagnosis
            </button>
          </div>

          {mode === 'correct' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Correct Diagnosis</label>
              <input
                type="text"
                value={corrected}
                onChange={(e) => setCorrected(e.target.value)}
                placeholder="Enter the correct diagnosis..."
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300 transition-colors"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Doctor Notes (optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes, observations, or treatment plan..."
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300 transition-colors resize-none"
            />
          </div>

          {mode === 'correct' && (
            <div className="flex items-center gap-2 text-xs text-blue-700 bg-blue-50 border border-blue-200 px-3 py-2 rounded-lg">
              <Brain size={13} />
              The CV model will be updated with this correction via online learning.
            </div>
          )}
        </div>

        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 text-sm font-semibold text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || (mode === 'correct' && !corrected.trim())}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${
              mode === 'confirm' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isSubmitting && <Loader2 size={15} className="animate-spin" />}
            {mode === 'confirm' ? 'Confirm Diagnosis' : 'Submit Correction'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DiagnosisReview() {
  const [diagnoses, setDiagnoses] = useState<DiagnosisResult[]>(DEMO_DIAGNOSES);
  const [reviewing, setReviewing] = useState<DiagnosisResult | null>(null);
  const [filter, setFilter] = useState<DiagnosisResult['status'] | 'all'>('all');

  useEffect(() => {
    doctorApi.getAllDiagnoses().then(setDiagnoses).catch(() => {});
  }, []);

  const handleConfirm = async (id: string, notes: string) => {
    try {
      await doctorApi.confirmDiagnosis(id, notes);
    } catch {
      // demo
    }
    setDiagnoses((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: 'confirmed', doctorNotes: notes || d.doctorNotes } : d))
    );
  };

  const handleCorrect = async (id: string, correctedDiagnosis: string, notes: string) => {
    try {
      await doctorApi.correctDiagnosis(id, correctedDiagnosis, notes);
    } catch {
      // demo
    }
    setDiagnoses((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, status: 'corrected', correctedDiagnosis, doctorNotes: notes || d.doctorNotes } : d
      )
    );
  };

  const filtered = filter === 'all' ? diagnoses : diagnoses.filter((d) => d.status === filter);
  const pending = diagnoses.filter((d) => d.status === 'pending').length;

  const statusBadge = {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    corrected: 'bg-blue-50 text-blue-700 border-blue-200',
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="px-6 py-5 bg-white border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <Activity size={20} className="text-emerald-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">Diagnosis Review</h2>
              <p className="text-xs text-gray-500">Review and correct AI-generated diagnoses</p>
            </div>
          </div>
          {pending > 0 && (
            <div className="flex items-center gap-1.5 text-sm font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-full">
              <AlertTriangle size={14} />
              {pending} pending review
            </div>
          )}
        </div>
      </div>

      <div className="px-6 py-3 bg-white border-b border-gray-100 flex gap-2">
        {(['all', 'pending', 'confirmed', 'corrected'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors ${
              filter === s ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            {s} ({s === 'all' ? diagnoses.length : diagnoses.filter((d) => d.status === s).length})
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {filtered.map((diag) => (
          <div key={diag.id} className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="flex gap-4 p-5">
              <img
                src={diag.imageUrl}
                alt="diagnosis"
                className="w-20 h-20 rounded-xl object-cover flex-shrink-0 bg-gray-100"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-gray-900">{diag.condition}</p>
                    {diag.correctedDiagnosis && (
                      <p className="text-sm text-blue-600 mt-0.5">
                        Corrected: {diag.correctedDiagnosis}
                      </p>
                    )}
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize flex-shrink-0 ${statusBadge[diag.status]}`}>
                    {diag.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Patient: <span className="font-medium text-gray-700">{diag.patientName}</span>
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${diag.confidence >= 0.8 ? 'bg-emerald-500' : diag.confidence >= 0.65 ? 'bg-amber-500' : 'bg-red-400'}`}
                      style={{ width: `${diag.confidence * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-500">AI confidence: {(diag.confidence * 100).toFixed(0)}%</span>
                </div>
                {diag.doctorNotes && (
                  <p className="text-xs text-gray-500 mt-2 bg-gray-50 px-2.5 py-1.5 rounded-lg">
                    <span className="font-medium">Note:</span> {diag.doctorNotes}
                  </p>
                )}
              </div>
            </div>
            {diag.status === 'pending' && (
              <div className="px-5 pb-4">
                <button
                  onClick={() => setReviewing(diag)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-200"
                >
                  <Activity size={15} />
                  Review Diagnosis
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {reviewing && (
        <ReviewModal
          diagnosis={reviewing}
          onClose={() => setReviewing(null)}
          onConfirm={handleConfirm}
          onCorrect={handleCorrect}
        />
      )}
    </div>
  );
}
