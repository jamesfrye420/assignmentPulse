import { Play, Trash2, Clock, ShieldCheck, ShieldAlert, Loader } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const statusConfig = {
  pending: { icon: Clock, iconClass: 'tone-warning', badgeClass: 'ui-badge ui-badge--warning', label: 'Pending' },
  processing: { icon: Loader, iconClass: 'tone-accent', badgeClass: 'ui-badge ui-badge--accent', label: 'Processing' },
  safe: { icon: ShieldCheck, iconClass: 'tone-success', badgeClass: 'ui-badge ui-badge--success', label: 'Safe' },
  flagged: { icon: ShieldAlert, iconClass: 'tone-danger', badgeClass: 'ui-badge ui-badge--danger', label: 'Flagged' },
};

const formatSize = (bytes) => {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const VideoCard = ({ video, onDelete, progress }) => {
  const navigate = useNavigate();
  const status = statusConfig[video.status] || statusConfig.pending;
  const StatusIcon = status.icon;
  const isProcessing = video.status === 'processing' || progress !== undefined;
  const currentProgress = progress ?? video.processingProgress ?? 0;

  return (
    <div className="video-card">
      <div className="video-card__media">
        {video.status === 'safe' ? (
          <button onClick={() => navigate(`/videos/${video._id}`)} className="video-card__action" aria-label={`Play ${video.title}`}>
            <span className="video-card__play">
              <Play size={34} />
            </span>
          </button>
        ) : (
          <div className={`video-card__status ${status.iconClass}`}>
            <StatusIcon size={32} className={isProcessing ? 'animate-spin' : ''} />
            <span className="text-sm">{status.label}</span>
          </div>
        )}
      </div>

      {isProcessing && (
        <div className="video-card__progress">
          <div className="video-card__progress-row">
            <span>{video.processingStage || 'Processing...'}</span>
            <span>{currentProgress}%</span>
          </div>
          <div className="video-card__track">
            <div className="video-card__fill" style={{ width: `${currentProgress}%` }} />
          </div>
        </div>
      )}

      <div className="video-card__body">
        <h3 className="video-card__title truncate">{video.title}</h3>
        <div className="video-card__meta">
          <span>{formatSize(video.size)}</span>
          <span>•</span>
          <span>{new Date(video.createdAt).toLocaleDateString()}</span>
        </div>
        <div className="video-card__footer">
          <span className={status.badgeClass}>
            <StatusIcon size={12} className={isProcessing ? 'animate-spin' : ''} />
            {status.label}
          </span>
          {onDelete && (
            <button onClick={() => onDelete(video._id)} className="ui-icon-button" aria-label={`Delete ${video.title}`}>
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoCard;
