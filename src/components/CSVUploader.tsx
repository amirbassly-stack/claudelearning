'use client';

import { useState, useRef } from 'react';

interface CSVUploaderProps {
  onUploadSuccess: () => void;
  getToken: () => string | null;
}

export default function CSVUploader({ onUploadSuccess, getToken }: CSVUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.name.endsWith('.csv')) {
      setError('Please upload a CSV file');
      return;
    }

    try {
      setUploading(true);
      setError('');
      setSuccess('');

      const formData = new FormData();
      formData.append('file', file);

      const token = getToken();
      const response = await fetch('/api/articles/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      setSuccess(`Successfully uploaded ${data.created} articles!`);
      if (data.errors && data.errors.length > 0) {
        setError(`Some rows had errors: ${data.errors.join(', ')}`);
      }

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Notify parent to refresh articles
      setTimeout(() => {
        onUploadSuccess();
        setSuccess('');
      }, 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = () => {
    const csvContent = `title,category,content,tags
How to Reset Your Password,Account Management,"Follow these steps to reset your password:

1. Go to the login page
2. Click 'Forgot Password'
3. Enter your email
4. Check your inbox for the reset link","password, reset, account"
Update Billing Information,Billing,"To update your payment method:

- Go to Settings > Billing
- Click 'Update Card'
- Enter new card details
- Save changes","billing, payment"
Getting Started Guide,Onboarding,"Welcome! Here's how to get started:

## Step 1
Create your account

## Step 2
Configure your settings

## Step 3
Start using the platform","onboarding, guide, tutorial"`;

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kb-import-template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            📤 Bulk Import from CSV
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Upload your existing knowledge base as a CSV file. Our system will automatically import all articles.
          </p>

          {/* CSV Format Info */}
          <div className="bg-white rounded-md p-3 mb-4 text-sm">
            <p className="font-medium text-gray-700 mb-1">Required CSV Format:</p>
            <code className="text-xs bg-gray-100 px-2 py-1 rounded block">
              title,category,content,tags
            </code>
            <p className="text-xs text-gray-500 mt-1">
              All columns required. Tags should be comma-separated in quotes.
            </p>
          </div>

          {/* Success Message */}
          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-md text-sm flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {success}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
              {error}
            </div>
          )}

          {/* Upload Actions */}
          <div className="flex gap-3">
            <label className="cursor-pointer">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
              />
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium disabled:opacity-50">
                {uploading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Uploading...
                  </>
                ) : (
                  <>
                    📁 Choose CSV File
                  </>
                )}
              </span>
            </label>

            <button
              onClick={downloadTemplate}
              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 font-medium"
            >
              ⬇️ Download Template
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
