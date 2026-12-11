import React, { useState, useRef, DragEvent } from 'react';
import Link from 'next/link';
import { Loader2, UploadCloud, FileText, Info } from 'lucide-react';
import { uploadContract } from '@/utils/supabase/storage';
import { useAuthStore } from '@/features/auth/store/useAuthstore';
import { createClient } from '@/lib/supabase/client';

interface UploadDropzoneProps {
  onUpload: (path: string, country: string, fileName?: string) => Promise<void> | void;
}

export const UploadDropzone: React.FC<UploadDropzoneProps> = ({ onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isuploading, setIsUploading] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [country, setCountry] = useState<string>('US');
  const user = useAuthStore((state) => state.user);
  const userId = user?.id;

  const handleUploadClick = () => {
    if (!fileInputRef.current) return;
    fileInputRef.current.click();
  };

  const processFile = async (file: File) => {
    let activeUserId = userId;

    if (!activeUserId) {
      try {
        const supabase = await createClient();
        const { data: { user: sbUser } } = await supabase.auth.getUser();
        if (sbUser) {
          activeUserId = sbUser.id;
        }
      } catch {
        // ignore
      }
    }

    if (!activeUserId) {
      setError('Please sign in to analyze contracts.');
      return;
    }

    setIsUploading(true);
    setError(null);

    const result = await uploadContract(file, activeUserId);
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
            className="w-full h-10 bg-paper border border-rule text-ink text-xs font-medium rounded-[6px] px-3 focus:border-iris transition-colors outline-none cursor-pointer"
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

          <span className="inline-flex items-center gap-2 bg-ink group-hover:bg-iris-deep text-white text-xs font-medium px-4 py-2 rounded-[6px] transition-colors pointer-events-none">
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

        {/* Third-party AI & accuracy disclosure */}
        <div className="pt-1 flex items-start gap-2 text-[11px] text-subtle leading-relaxed">
          <Info size={13} className="text-iris shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            LegalGPT uses third-party AI APIs for clause analysis and can make mistakes. Uploaded files are stored in your workspace—always verify important terms with official laws or a licensed attorney.{' '}
            <Link href="/privacy" className="text-iris font-medium hover:underline">
              Privacy
            </Link>
            {' · '}
            <Link href="/disclaimer" className="text-iris font-medium hover:underline">
              Disclaimer
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
};

