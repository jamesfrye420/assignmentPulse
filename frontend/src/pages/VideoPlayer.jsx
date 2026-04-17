import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useSocket } from '../hooks/useSocket';
import toast from 'react-hot-toast';
import { ArrowLeft, ShieldCheck, ShieldAlert, Calendar, HardDrive, FileVideo, Clock, Loader } from 'lucide-react';

const formatSize = (bytes) => {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const statusBadge = {
  safe: { icon: ShieldCheck, label: 'Safe' },
  flagged: { icon: ShieldAlert, label: 'Flagged' },
  processing: { icon: Loader, label: 'Processing' },
  pending: { icon: Clock, label: 'Pending' },
};

const VideoPlayer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        const res = await api.get(`/videos/${id}`);
        setVideo(res.data.video);
      } catch {
        toast.error('Failed to load video');
        navigate('/videos');
      } finally {
        setLoading(false);
      }
    };
    fetchVideo();
  }, [id, navigate]);

  useSocket({
    onProgress: (data) => {
      if (data.videoId === id) {
        setVideo((prev) => prev ? { ...prev, status: 'processing', processingProgress: data.progress, processingStage: data.stage } : prev);
      }
    },
    onComplete: (data) => {
      if (data.videoId === id) {
        setVideo((prev) => prev ? { ...prev, status: data.status, processingProgress: 100, processingStage: 'Complete' } : prev);
        toast.success(`Analysis complete: ${data.status === 'safe' ? 'Safe' : 'Flagged'}`);
      }
    },
  });

  if (loading) {
    return (
      <div className="player-stack">
        <div className="player-toolbar">
          <div className="skeleton-block h-11 w-28 rounded-xl" />
          <div className="skeleton-block h-9 w-28 rounded-full" />
        </div>
        <div className="player-layout">
          <div className="player-stage">
            <div className="player-stage__media">
              <div className="skeleton-block aspect-video w-full" />
            </div>
            <div className="player-stage__body">
              <div className="skeleton-block h-3 w-28 rounded-lg" />
              <div className="skeleton-block h-10 w-2/3 rounded-2xl" />
              <div className="skeleton-block h-4 max-w-xl rounded-lg" />
            </div>
          </div>
          <div className="player-sidebar">
            <div className="player-panel">
              <div className="skeleton-block h-6 w-32 rounded-lg" />
              <div className="player-meta-grid">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="player-meta">
                    <div className="skeleton-block h-8 w-8 rounded-lg" />
                    <div className="w-full">
                      <div className="skeleton-block h-3 w-16 rounded-lg" />
                      <div className="skeleton-block mt-2 h-4 w-24 rounded-lg" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!video) return null;

  const token = localStorage.getItem('token');
  const apiUrl = import.meta.env.VITE_API_URL || '';
  const streamUrl = video.cloudinaryUrl || `${apiUrl}/api/videos/${video._id}/stream?token=${token}`;
  const badge = statusBadge[video.status] || statusBadge.pending;
  const BadgeIcon = badge.icon;
  const statusClassName = {
    safe: 'player-status player-status--safe',
    flagged: 'player-status player-status--flagged',
    processing: 'player-status player-status--processing',
    pending: 'player-status player-status--pending',
  }[video.status] || 'player-status player-status--pending';

  const renderPlayer = () => {
    if (video.status === 'safe') {
      return (
        <video controls autoPlay className="w-full aspect-video bg-black" src={streamUrl}>
          Your browser does not support video playback.
        </video>
      );
    }

    if (video.status === 'processing' || video.status === 'pending') {
      return (
        <div className="player-status-card">
          <div className="player-status-card__inner">
            <div className="player-status-card__icon">
              <Loader size={42} className="tone-accent animate-spin" />
            </div>
            <div className="player-status-card__title">Processing video</div>
            <div className="player-status-card__body">{video.processingStage || 'Preparing your video...'}</div>
            <div className="player-progress">
              <div className="player-progress__row">
                <span>Review progress</span>
                <span>{video.processingProgress || 0}%</span>
              </div>
              <div className="player-progress__track">
                <div className="player-progress__fill" style={{ width: `${video.processingProgress || 0}%` }} />
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="player-status-card">
        <div className="player-status-card__inner">
          <div className="player-status-card__icon">
            <ShieldAlert size={42} className="tone-danger" />
          </div>
          <div className="player-status-card__title">Content flagged</div>
          <div className="player-status-card__body">This video has been flagged during sensitivity analysis and cannot be played.</div>
        </div>
      </div>
    );
  };

  return (
    <div className="player-stack">
      <div className="player-toolbar">
        <button onClick={() => navigate(-1)} className="ui-button--ghost">
          <ArrowLeft size={18} />
          <span>Back</span>
        </button>
        <span className={statusClassName}>
          <BadgeIcon size={16} className={video.status === 'processing' ? 'animate-spin' : ''} />
          {badge.label}
        </span>
      </div>

      <div className="player-layout">
        <div className="player-stage">
          <div className="player-stage__media">
            {renderPlayer()}
          </div>

          <div className="player-stage__body">
            <div className="player-stage__header">
              <div>
                <div className="player-stage__eyebrow">Now playing</div>
                <h1 className="player-stage__title">{video.title}</h1>
              </div>
            </div>
            <p className="player-stage__bodycopy">
              Watch approved content in an immersive view and keep key details close at hand while a video is being reviewed.
            </p>
          </div>
        </div>

        <aside className="player-sidebar">
          <div className="player-panel">
            <div className="player-panel__title">Video details</div>
            <div className="player-panel__body">Everything you need to identify the upload at a glance, from format and size to when it was added and who sent it.</div>
            <div className="player-meta-grid">
              <div className="player-meta">
                <FileVideo size={18} className="text-[hsl(var(--text-muted))]" />
                <div>
                  <div className="player-meta__label">Format</div>
                  <div className="player-meta__value">{video.mimetype.split('/')[1]?.toUpperCase()}</div>
                </div>
              </div>
              <div className="player-meta">
                <HardDrive size={18} className="text-[hsl(var(--text-muted))]" />
                <div>
                  <div className="player-meta__label">Size</div>
                  <div className="player-meta__value">{formatSize(video.size)}</div>
                </div>
              </div>
              <div className="player-meta">
                <Calendar size={18} className="text-[hsl(var(--text-muted))]" />
                <div>
                  <div className="player-meta__label">Uploaded</div>
                  <div className="player-meta__value">{new Date(video.createdAt).toLocaleDateString()}</div>
                </div>
              </div>
              <div className="player-meta">
                <div className="app-avatar h-9 w-9 text-xs">
                  {(video.userId?.name || 'U').charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="player-meta__label">Uploaded by</div>
                  <div className="player-meta__value">{video.userId?.name || 'Unknown'}</div>
                </div>
              </div>
            </div>
          </div>

          {(video.status === 'processing' || video.status === 'pending') && (
            <div className="player-panel">
              <div className="player-panel__title">Review status</div>
              <div className="player-progress">
                <div className="player-progress__row">
                  <span>{video.processingStage || 'Preparing your video...'}</span>
                  <span>{video.processingProgress || 0}%</span>
                </div>
                <div className="player-progress__track">
                  <div className="player-progress__fill" style={{ width: `${video.processingProgress || 0}%` }} />
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default VideoPlayer;
