/**
 * Upload Zone Component - Drag & drop file upload
 */

import { useState, useCallback, useRef } from 'react';

interface UploadZoneProps {
    onUpload: (file: File) => Promise<void>;
    disabled?: boolean;
}

export function UploadZone({ onUpload, disabled }: UploadZoneProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = useCallback(async (file: File) => {
        if (!file.type.startsWith('image/')) {
            alert('Please upload an image file');
            return;
        }

        try {
            setIsUploading(true);
            setUploadStatus('idle');
            await onUpload(file);
            setUploadStatus('success');
            setTimeout(() => setUploadStatus('idle'), 3000);
        } catch {
            setUploadStatus('error');
        } finally {
            setIsUploading(false);
        }
    }, [onUpload]);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    }, [handleFile]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleFile(file);
        // Reset input
        e.target.value = '';
    };

    return (
        <div
            onClick={handleClick}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`
        relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
        transition-all duration-200 ease-out
        ${isDragging
                    ? 'border-indigo-500 bg-indigo-500/10 scale-[1.02]'
                    : 'border-slate-600 hover:border-slate-500 hover:bg-slate-800/50'
                }
        ${isUploading ? 'pointer-events-none opacity-60' : ''}
        ${disabled ? 'pointer-events-none opacity-40' : ''}
        ${uploadStatus === 'success' ? 'border-green-500 bg-green-500/10' : ''}
        ${uploadStatus === 'error' ? 'border-red-500 bg-red-500/10' : ''}
      `}
        >
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                disabled={disabled || isUploading}
            />

            <div className="flex flex-col items-center gap-3">
                {isUploading ? (
                    <>
                        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                        <p className="text-lg text-slate-300">Uploading & Processing...</p>
                        <p className="text-sm text-slate-500">OCR in progress</p>
                    </>
                ) : uploadStatus === 'success' ? (
                    <>
                        <div className="text-5xl">✅</div>
                        <p className="text-lg text-green-400">Receipt uploaded!</p>
                        <p className="text-sm text-slate-500">Processing complete</p>
                    </>
                ) : uploadStatus === 'error' ? (
                    <>
                        <div className="text-5xl">❌</div>
                        <p className="text-lg text-red-400">Upload failed</p>
                        <p className="text-sm text-slate-500">Please try again</p>
                    </>
                ) : (
                    <>
                        <div className="text-5xl">📤</div>
                        <p className="text-lg text-slate-300">
                            {isDragging ? 'Drop it here!' : 'Drop receipt image here'}
                        </p>
                        <p className="text-sm text-slate-500">or click to browse</p>
                        <p className="text-xs text-slate-600 mt-2">
                            Supports JPG, PNG, WebP • Max 10MB
                        </p>
                    </>
                )}
            </div>
        </div>
    );
}
