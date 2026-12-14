import React, { useState, useRef, DragEvent } from 'react';
import Link from 'next/link';
import { Loader2, UploadCloud, FileText } from 'lucide-react';
import { uploadContract } from '@/utils/supabase/storage';
import { useAuthStore } from '@/features/auth/store/useAuthstore';
import { GuestNotice } from '@/features/auth/components/GuestNotice';

interface UploadDropzoneProps {
  onUpload: (path: string, country: string, fileName?: string) => Promise<void> | void;
}

export const UploadDropzone: React.FC<UploadDropzoneProps> = ({ onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isuploading, setIsUploading] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [country, setCountry] = useState<string>('US');
  const { user, guestUsed } = useAuthStore();
  const limited = user?.isGuest && guestUsed;
  const userId = user?.id;

  const handleUploadClick = () => {
    if (!fileInputRef.current) return;
    fileInputRef.current.click();
  };

  const processFile = async (file: File) => {
    if (!userId || limited) return;
    if (!/\.(pdf|docx|txt)$/i.test(file.name) || file.size > 25 * 1024 * 1024 || !file.size) {
      setError("Choose a non-empty PDF, DOCX, or TXT file up to 25 MB.");
      return;
    }

    setIsUploading(true);
    setError(null);

    const result = await uploadContract(file, userId);
    if (result.success && result.path) {
      await onUpload(result.path, country, file.name);
    } else {
      setError(result.error instanceof Error ? result.error.message : 'Failed to upload contract');
      setIsUploading(false);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  const handleDragOver = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = async (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (isuploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processFile(file);
    }
  };

  if (limited) {
    return (
      <div className="w-full max-w-xl mx-auto my-auto">
        <GuestNotice />
      </div>
    );
  }

  return (
    <div className="upload-panel w-full max-w-xl mx-auto my-auto">
      {/* Compact Editorial Header */}
      <div className="upload-heading">
        <p className="upload-kicker">New Contract Audit</p>
        <h2>
          Upload Contract <em>for Analysis</em>
        </h2>
        <p className="upload-subtitle">
          Detect liability risks, review problematic clauses, and generate balanced redlines.
        </p>
      </div>

      <div className="p-5 sm:p-6 space-y-4">
        {/* Target Jurisdiction Selector */}
        <div>
          <label
            htmlFor="country-select"
            className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-subtle mb-1.5"
          >
            Governing Jurisdiction
          </label>
          <select
            id="country-select"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            disabled={isuploading}
            className="w-full h-10 bg-paper border border-rule text-ink text-sm font-medium rounded-[6px] px-3 focus:border-iris transition-colors outline-none cursor-pointer"
          >
            <option value="US">United States (Federal &amp; Delaware Law)</option>
            <option value="UK">United Kingdom (England &amp; Wales)</option>
            <option value="EU">European Union</option>
            <option value="IN">India (Contract Act)</option>
            <option value="AU">Australia</option>
            <option value="CA">Canada</option>
          </select>
        </div>

        {/* Compact Drag & Drop Zone */}
        <button
          type="button"
          onClick={handleUploadClick}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          disabled={isuploading}
          aria-label="Upload contract"
          className={`w-full border border-dashed rounded-[6px] py-6 px-5 flex flex-col items-center justify-center cursor-pointer transition-colors outline-none group ${
            isDragOver
              ? 'bg-lilac/80 border-iris'
              : 'bg-paper/70 border-lilac-line hover:border-iris hover:bg-lilac/40'
          }`}
        >
          <div className="w-10 h-10 rounded-[6px] bg-lilac border border-lilac-line flex items-center justify-center mb-3 text-iris group-hover:scale-105 transition-transform">
            {isuploading ? (
              <Loader2 size={18} className="animate-spin text-iris" aria-hidden="true" />
            ) : (
              <UploadCloud size={18} aria-hidden="true" />
            )}
          </div>

          <h3 className="text-ink text-[15px] font-semibold mb-1 text-center font-sans">
            {isuploading ? 'Uploading and parsing document...' : 'Choose or drop a contract file'}
          </h3>

          <p className="text-subtle text-xs text-center mb-3.5">
            {error ? (
              <span className="text-rose-700 font-medium">{error}</span>
            ) : (
              'PDF, DOCX, or TXT up to 25MB'
            )}
          </p>

          <span className="inline-flex items-center gap-2 bg-brand-primary group-hover:bg-brand-primary-hover text-(--on-primary) text-sm font-medium px-4 py-2 rounded-[6px] transition-colors pointer-events-none">
            <FileText size={13} aria-hidden="true" />
            <span>{isuploading ? 'Processing...' : 'Select File'}</span>
          </span>
        </button>

        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".pdf,.docx,.txt"
          className="hidden"
          aria-label="Upload document file"
        />

        <p className="text-[11px] text-subtle leading-relaxed text-center">
          We save files in your workspace and use third-party AI to review them.{' '}
          <Link href="/privacy" className="text-iris underline underline-offset-2">Privacy</Link>
          {' · '}
          <Link href="/disclaimer" className="text-iris underline underline-offset-2">About AI review</Link>
        </p>

        <GuestNotice />
      </div>
    </div>
  );
};

