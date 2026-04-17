import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Upload as UploadIcon, X, Film } from 'lucide-react';

const Upload = () => {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped && dropped.type.startsWith('video/')) {
      setFile(dropped);
      if (!title) setTitle(dropped.name.replace(/\.[^/.]+$/, ''));
    } else {
      toast.error('Please drop a valid video file');
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      if (!title) setTitle(selected.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) { toast.error('Please select a video'); return; }
    if (!title.trim()) { toast.error('Please enter a title'); return; }

    const formData = new FormData();
    formData.append('video', file);
    formData.append('title', title.trim());

    setUploading(true);
    setProgress(0);

    try {
      await api.post('/videos/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          const pct = Math.round((e.loaded * 100) / (e.total || 1));
          setProgress(pct);
        },
      });
      toast.success('Video uploaded! Processing started.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="upload-stack">
      <section className="upload-hero">
        <div>
          <div className="upload-hero__eyebrow">New submission</div>
          <h1 className="upload-hero__title">Upload video</h1>
          <p className="upload-hero__body">
            Add a title, drop in a file, and send it off for review. You can track progress right away and return to the dashboard when it is on its way.
          </p>
        </div>
        <div className="upload-summary">
          <span className="ui-badge ui-badge--accent">Video only</span>
          <span className="ui-badge">Up to 100MB</span>
          <span className="ui-badge">{file ? 'File selected' : 'Awaiting file'}</span>
        </div>
      </section>

      <section className="upload-panel">
        <form onSubmit={handleSubmit} className="upload-form">
          <div className="field-stack">
            <label className="field-label">Video title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="ui-input"
              placeholder="Enter video title"
            />
            <p className="field-help">Choose a clear title so it is easy to find later.</p>
          </div>

          <div className="field-stack">
            <label className="field-label">Video file</label>
            <div
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onClick={() => fileInputRef.current?.click()}
              className="dropzone"
              data-active={dragOver}
            >
              <input ref={fileInputRef} type="file" accept="video/*" onChange={handleFileChange} className="hidden" />
              {file ? (
                <div className="dropzone-file">
                  <div className="dropzone-file__meta">
                    <div className="dropzone__icon">
                      <Film size={28} />
                    </div>
                    <div className="min-w-0">
                      <p className="dropzone-file__name truncate">{file.name}</p>
                      <p className="dropzone-file__size">{formatSize(file.size)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setFile(null); }}
                    className="ui-icon-button"
                    aria-label="Remove selected file"
                  >
                    <X size={20} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="dropzone__icon">
                    <UploadIcon size={30} />
                  </div>
                  <div>
                    <p className="dropzone__title">Drag and drop your video here</p>
                    <p className="dropzone__body">Click to browse if you prefer. Supported video formats include MP4, WebM, MOV, AVI, and MKV.</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {uploading && (
            <div className="upload-progress">
              <div className="upload-progress__row">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="upload-progress__track">
                <div className="upload-progress__fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={uploading || !file}
            className="ui-button w-full"
          >
            {uploading ? `Uploading... ${progress}%` : 'Upload & Process'}
          </button>
        </form>

        <div className="space-y-4">
          <div>
            <h2 className="section-header__title">Before you send it</h2>
            <p className="section-header__body">Make sure the title is clear and the file is the final version you want reviewed.</p>
          </div>
          <div className="upload-summary">
            <span className="ui-badge">Ready for review</span>
            <span className="ui-badge">Single upload</span>
            <span className="ui-badge">{title.trim() ? 'Title added' : 'Add a title'}</span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Upload;
