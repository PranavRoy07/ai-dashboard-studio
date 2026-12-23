import { useDropzone } from "react-dropzone";

export function UploadZone({
  onFiles,
  busy,
}: {
  onFiles: (files: File[]) => void;
  busy?: boolean;
}) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onFiles,
    disabled: busy,
    accept: {
      "text/csv": [".csv"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
    },
  });

  return (
    <div {...getRootProps()} className={`dropzone ${isDragActive ? "active" : ""}`}>
      <input {...getInputProps()} />
      <div className="drop-icon" aria-hidden="true">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      </div>
      <p className="drop-title">
        {busy
          ? "Uploading and profiling your files..."
          : isDragActive
            ? "Release to upload your reports"
            : "Drop CSV or Excel reports here, or click to browse"}
      </p>
      <p className="muted" style={{ fontSize: 13 }}>
        Combine multiple reports automatically · Up to 20 MB per file · Full data stays local on your backend
      </p>
    </div>
  );
}
