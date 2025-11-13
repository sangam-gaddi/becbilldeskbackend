'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { generateRecoveryPhrase, getRandomWordsForConfirmation } from '@/lib/utils/crypto';

type Step = 'usn' | 'details' | 'phrase-show' | 'phrase-confirm' | 'complete';

export default function SignupPage() {
  const router = useRouter();
  
  const [step, setStep] = useState<Step>('usn');
  const [usn, setUsn] = useState('');
  const [studentInfo, setStudentInfo] = useState<any>(null);
  const [formData, setFormData] = useState({ email: '', password: '', confirmPassword: '' });
  const [recoveryPhrase, setRecoveryPhrase] = useState('');
  const [confirmIndices, setConfirmIndices] = useState<number[]>([]);
  const [confirmWords, setConfirmWords] = useState<{ [key: number]: string }>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [phraseSaved, setPhraseSaved] = useState(false);

  const handleVerifyUSN = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/verify-usn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usn: usn.toUpperCase() }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error);
        setLoading(false);
        return;
      }

      setStudentInfo(data.student);
      setStep('details');
    } catch (err) {
      setError('Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    const phrase = generateRecoveryPhrase();
    setRecoveryPhrase(phrase);
    const indices = getRandomWordsForConfirmation(phrase, 3);
    setConfirmIndices(indices);
    setStep('phrase-show');
  };

  const handlePhraseConfirmation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phraseSaved) {
      setError('Please confirm you saved your phrase');
      return;
    }
    setStep('phrase-confirm');
  };

  const handlePhraseVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const phraseWords = recoveryPhrase.split(' ');
    for (const index of confirmIndices) {
      if (confirmWords[index]?.toLowerCase() !== phraseWords[index].toLowerCase()) {
        setError(`Word ${index + 1} is incorrect`);
        return;
      }
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usn: usn.toUpperCase(),
          email: formData.email,
          password: formData.password,
          recoveryPhrase,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error);
        setLoading(false);
        return;
      }

      setStep('complete');
      setTimeout(() => router.push('/dashboard'), 2000);
    } catch (err) {
      setError('Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(recoveryPhrase);
    alert('Copied!');
  };

  const downloadPhrase = () => {
    const element = document.createElement('a');
    const file = new Blob([`Recovery Phrase: ${recoveryPhrase}`], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `recovery-${usn}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 py-12 px-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl p-8">
        <h2 className="text-3xl font-bold text-center mb-6">Student Registration</h2>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {step === 'usn' && (
          <form onSubmit={handleVerifyUSN} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2">USN</label>
              <input
                type="text"
                value={usn}
                onChange={(e) => setUsn(e.target.value.toUpperCase())}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                placeholder="2BA23IS083"
                required
              />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700">
              {loading ? 'Verifying...' : 'Verify USN'}
            </button>
          </form>
        )}

        {step === 'details' && studentInfo && (
          <div>
            <div className="bg-green-50 border border-green-200 p-4 rounded-lg mb-6">
              <p className="font-semibold">✅ {studentInfo.studentName}</p>
              <p className="text-sm">{studentInfo.department} - {studentInfo.paymentCategory}</p>
            </div>

            <form onSubmit={handleDetailsSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 border rounded-lg text-gray-900"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Password</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-3 border rounded-lg text-gray-900"
                  minLength={8}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Confirm Password</label>
                <input
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="w-full px-4 py-3 border rounded-lg text-gray-900"
                  minLength={8}
                  required
                />
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold">
                Continue
              </button>
            </form>
          </div>
        )}

        {step === 'phrase-show' && (
          <div className="space-y-5">
            <div className="bg-yellow-50 border-2 border-yellow-400 p-4 rounded-lg">
              <p className="font-semibold text-yellow-900">⚠️ Save Your Recovery Phrase</p>
            </div>

            <div className="bg-gray-900 p-6 rounded-lg">
              <div className="grid grid-cols-3 gap-3 mb-4">
                {recoveryPhrase.split(' ').map((word, index) => (
                  <div key={index} className="bg-gray-800 p-3 rounded text-center">
                    <span className="text-gray-400 text-xs block">{index + 1}</span>
                    <span className="text-white font-mono text-sm">{word}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <button onClick={copyToClipboard} className="flex-1 bg-blue-600 text-white py-2 rounded">📋 Copy</button>
                <button onClick={downloadPhrase} className="flex-1 bg-green-600 text-white py-2 rounded">💾 Download</button>
              </div>
            </div>

            <div className="flex items-start space-x-2">
              <input type="checkbox" checked={phraseSaved} onChange={(e) => setPhraseSaved(e.target.checked)} className="mt-1" />
              <label className="text-sm">I have saved my recovery phrase</label>
            </div>

            <button onClick={handlePhraseConfirmation} disabled={!phraseSaved} className="w-full bg-blue-600 text-white py-3 rounded-lg disabled:opacity-50">
              Continue
            </button>
          </div>
        )}

        {step === 'phrase-confirm' && (
          <form onSubmit={handlePhraseVerification} className="space-y-5">
            {confirmIndices.map((index) => (
              <div key={index}>
                <label className="block text-sm font-medium mb-2">Word #{index + 1}</label>
                <input
                  type="text"
                  value={confirmWords[index] || ''}
                  onChange={(e) => setConfirmWords({ ...confirmWords, [index]: e.target.value })}
                  className="w-full px-4 py-3 border rounded-lg text-gray-900"
                  required
                />
              </div>
            ))}
            <button type="submit" disabled={loading} className="w-full bg-green-600 text-white py-3 rounded-lg">
              {loading ? 'Creating...' : 'Complete Registration'}
            </button>
          </form>
        )}

        {step === 'complete' && (
          <div className="text-center space-y-6">
            <div className="text-6xl">✅</div>
            <h3 className="text-2xl font-bold">Success!</h3>
            <p>Redirecting to dashboard...</p>
          </div>
        )}

        <p className="mt-6 text-center text-sm">
          Already have an account? <Link href="/" className="text-blue-600">Login</Link>
        </p>
      </div>
    </div>
  );
}
