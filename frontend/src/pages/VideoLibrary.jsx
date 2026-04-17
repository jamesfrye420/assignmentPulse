import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from '../context/useAuth';
import { useSocket } from '../hooks/useSocket';
import VideoCard from '../components/VideoCard';
import ConfirmModal from '../components/ConfirmModal';
import { VideoGridSkeleton } from '../components/Skeletons';
import toast from 'react-hot-toast';
import { Search, Film } from 'lucide-react';

const VideoLibrary = () => {
  const { canUpload } = useAuth();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [progressMap, setProgressMap] = useState({});

  const fetchVideos = useCallback(async () => {
    try {
      const params = { sortBy, order };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (search) params.search = search;
      const res = await api.get('/videos', { params });
      setVideos(res.data.videos);
    } catch {
      toast.error('Failed to load videos');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, sortBy, order, search]);

  useEffect(() => { fetchVideos(); }, [fetchVideos]);

  useSocket({
    onProgress: (data) => {
      setProgressMap((prev) => ({ ...prev, [data.videoId]: data.progress }));
      setVideos((prev) =>
        prev.map((v) =>
          v._id === data.videoId ? { ...v, processingProgress: data.progress, processingStage: data.stage, status: 'processing' } : v
        )
      );
    },
    onComplete: (data) => {
      setProgressMap((prev) => { const u = { ...prev }; delete u[data.videoId]; return u; });
      setVideos((prev) =>
        prev.map((v) => v._id === data.videoId ? { ...v, status: data.status, processingProgress: 100 } : v)
      );
    },
  });

  const handleDelete = (id) => {
    setDeleteTarget(id);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/videos/${deleteTarget}`);
      setVideos((prev) => prev.filter((v) => v._id !== deleteTarget));
      toast.success('Video deleted');
    } catch {
      toast.error('Failed to delete video');
    } finally {
      setDeleteTarget(null);
    }
  };

  if (loading) {
    return (
      <div className="library-stack">
        <div className="library-hero">
          <div>
            <div className="skeleton-block h-3 w-28 rounded-lg" />
            <div className="skeleton-block mt-4 h-10 w-2/3 rounded-2xl" />
            <div className="skeleton-block mt-4 h-4 max-w-2xl rounded-lg" />
          </div>
          <div className="library-summary">
            <div className="skeleton-block h-7 w-28 rounded-full" />
            <div className="skeleton-block h-7 w-24 rounded-full" />
            <div className="skeleton-block h-7 w-32 rounded-full" />
          </div>
        </div>
        <div className="library-loading__toolbar">
          <div className="skeleton-block h-12 rounded-xl" />
          <div className="skeleton-block h-12 rounded-xl" />
          <div className="skeleton-block h-12 rounded-xl" />
        </div>
        <VideoGridSkeleton count={6} />
      </div>
    );
  }

  return (
    <div className="library-stack">
      <section className="library-hero">
        <div>
          <div className="library-hero__eyebrow">Content catalog</div>
          <h1 className="library-hero__title">Video library</h1>
          <p className="library-hero__body">
            Browse everything in one place, search by title, narrow the view by review status, and manage your collection with less friction.
          </p>
        </div>
        <div className="library-summary">
          <span className="ui-badge ui-badge--accent">{videos.length} results</span>
          <span className="ui-badge">{statusFilter === 'all' ? 'All statuses' : statusFilter}</span>
          <span className="ui-badge">{canUpload ? 'Delete enabled' : 'Read only'}</span>
        </div>
      </section>

      <section className="library-filters">
        <div className="library-search">
          <Search size={18} className="library-search__icon" />
          <input
            type="text"
            placeholder="Search videos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="ui-input"
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="ui-select">
          <option value="all">All Status</option>
          <option value="safe">Safe</option>
          <option value="flagged">Flagged</option>
          <option value="processing">Processing</option>
          <option value="pending">Pending</option>
        </select>
        <select value={`${sortBy}-${order}`} onChange={(e) => { const [s, o] = e.target.value.split('-'); setSortBy(s); setOrder(o); }} className="ui-select">
          <option value="createdAt-desc">Newest First</option>
          <option value="createdAt-asc">Oldest First</option>
          <option value="size-desc">Largest</option>
          <option value="size-asc">Smallest</option>
          <option value="title-asc">Title A-Z</option>
          <option value="title-desc">Title Z-A</option>
        </select>
      </section>

      {videos.length === 0 ? (
        <div className="empty-state">
          <Film size={52} className="text-[hsl(var(--text-muted))]" />
          <p className="empty-state__body">{search || statusFilter !== 'all' ? 'No videos match your filters right now. Try widening the search or switching status filters.' : 'No videos yet. Uploaded videos will appear here as soon as they enter the pipeline.'}</p>
        </div>
      ) : (
        <div className="video-grid">
          {videos.map((video) => (
            <VideoCard key={video._id} video={video} onDelete={canUpload ? handleDelete : undefined} progress={progressMap[video._id]} />
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Video"
        message="This will permanently delete the video and its file. This action cannot be undone."
        confirmLabel="Delete"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default VideoLibrary;
