"use client";

import { useState } from 'react';
import { Upload, FileText, X } from 'lucide-react';

export function FileUploader({ label, acceptedTypes }: { label: string, acceptedTypes: string }) {
    const [isDragging, setIsDragging] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);

    const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setIsDragging(true);
        } else if (e.type === "dragleave") {
            setIsDragging(false);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const droppedFile = e.dataTransfer.files[0];
            setFile(droppedFile);
            setUploading(true);
            setTimeout(() => setUploading(false), 2000);
        }
    };

    const handleRemove = (e: React.MouseEvent) => {
        e.stopPropagation();
        setFile(null);
    }

    return (
        <div className="w-full">
            <label className="block text-sm font-medium text-slate-400 mb-2 uppercase tracking-wide">{label}</label>

            {!file ? (
                <div
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-xl p-8 transition-colors flex flex-col items-center justify-center cursor-pointer min-h-[160px] relative
            ${isDragging ? 'border-brand-primary bg-brand-primary/5' : 'border-white/10 hover:border-brand-primary/50 hover:bg-white/5'}`}
                >
                    <input
                        type="file"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        onChange={(e) => {
                            if (e.target.files?.[0]) {
                                setFile(e.target.files[0]);
                                setUploading(true);
                                setTimeout(() => setUploading(false), 2000);
                            }
                        }}
                    />
                    <div className="p-3 bg-white/5 rounded-full mb-3 pointer-events-none">
                        <Upload className={isDragging ? 'text-brand-primary' : 'text-slate-400'} size={24} />
                    </div>
                    <p className="text-sm text-slate-300 font-medium text-center pointer-events-none">
                        {isDragging ? 'Solte o arquivo aqui' : 'Arraste ou clique para selecionar'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 uppercase pointer-events-none">{acceptedTypes}</p>
                </div>
            ) : (
                <div className="border border-white/10 rounded-xl p-4 bg-white/5 flex items-center justify-between animate-in fade-in zoom-in-95 duration-200">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-brand-primary/20 rounded text-brand-primary">
                            <FileText size={20} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-white truncate max-w-[200px]">{file.name}</p>
                            <p className="text-xs text-slate-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                    </div>

                    {uploading ? (
                        <div className="text-xs text-brand-primary animate-pulse font-medium">Analisando IA...</div>
                    ) : (
                        <button onClick={handleRemove} className="text-slate-500 hover:text-white transition-colors p-1 hover:bg-white/10 rounded">
                            <X size={18} />
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
