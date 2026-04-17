import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/useAuth';
import { useSocket } from '../hooks/useSocket';
import api from '../services/api';
import VideoCard from '../components/VideoCard';
import { StatSkeleton, VideoGridSkeleton } from '../components/Skeletons';
import toast from 'react-hot-toast';
import { Film, ShieldCheck, ShieldAlert, Clock } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [progressMap, setProgressMap] = useState({});

  const fetchVideos = useCallback(async () => {
    try {
      const res = await api.get('/videos');
      setVideos(res.data.videos);
    } catch {
      toast.error('Failed to load videos');
    } finally {
      setLoading(false);
    }
  }, []);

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
      setProgressMap((prev) => {
        const updated = { ...prev };
        delete updated[data.videoId];
        return updated;
      });
      setVideos((prev) =>
        prev.map((v) =>
          v._id === data.videoId ? { ...v, status: data.status, processingProgress: 100, processingStage: 'Complete' } : v
        )
      );
      toast.success(`Video processed: ${data.status === 'safe' ? 'Safe' : 'Flagged'}`);
    },
    onError: () => {
      toast.error('Processing failed for a video');
      fetchVideos();
    },
  });

  const counts = {
    total: videos.length,
    safe: videos.filter((v) => v.status === 'safe').length,
    flagged: videos.filter((v) => v.status === 'flagged').length,
    processing: videos.filter((v) => v.status === 'processing' || v.status === 'pending').length,
  };

  const recentVideos = [...videos].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6);

  if (loading) {
    return (
      <div className="dashboard-stack">
        <div className="dashboard-hero">
          <div>
            <div className="skeleton-block h-3 w-28 rounded-lg" />
            <div className="skeleton-block mt-4 h-12 w-3/4 rounded-2xl" />
            <div className="skeleton-block mt-4 h-4 max-w-xl rounded-lg" />
          </div>
          <div className="dashboard-kpis">
            {Array.from({ length: 2 }).map((_, i) => <StatSkeleton key={`hero-${i}`} />)}
          </div>
        </div>
        <div className="dashboard-kpis">
          {Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />)}
        </div>
        <VideoGridSkeleton count={3} />
      </div>
    );
  }

  return (
    <div className="dashboard-stack">
      <section className="dashboard-hero">
        <div>
          <div className="dashboard-hero__eyebrow">Workspace overview</div>
          <h1 className="dashboard-hero__title">Welcome back, {user?.name}</h1>
          <p className="dashboard-hero__body">
            Keep an eye on your latest uploads, watch approved videos, and stay on top of anything still being reviewed.
          </p>
        </div>
        <div className="dashboard-kpis">
          {[
            { label: 'Ready to watch', value: counts.safe, icon: ShieldCheck, color: 'tone-success' },
            { label: 'In pipeline', value: counts.processing, icon: Clock, color: 'tone-warning' },
          ].map((item) => (
            <div key={item.label} className="dashboard-kpi">
              <div>
                <div className="dashboard-kpi__label">{item.label}</div>
                <div className="dashboard-kpi__value">{item.value}</div>
              </div>
              <div className="dashboard-kpi__icon">
                <item.icon size={22} className={item.color} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="dashboard-kpis">
        {[
          { label: 'Total Videos', value: counts.total, icon: Film, color: 'tone-accent' },
          { label: 'Safe', value: counts.safe, icon: ShieldCheck, color: 'tone-success' },
          { label: 'Flagged', value: counts.flagged, icon: ShieldAlert, color: 'tone-danger' },
          { label: 'Processing', value: counts.processing, icon: Clock, color: 'tone-warning' },
        ].map((stat) => (
          <div key={stat.label} className="dashboard-kpi">
            <div>
              <div className="dashboard-kpi__label">{stat.label}</div>
              <div className="dashboard-kpi__value">{stat.value}</div>
            </div>
            <div className="dashboard-kpi__icon">
              <stat.icon size={22} className={stat.color} />
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="section-header">
          <div>
            <h2 className="section-header__title">Recent videos</h2>
            <p className="section-header__body">Jump back into the latest uploads and check which videos are ready to watch, still in review, or flagged for attention.</p>
          </div>
          <span className="ui-badge">{recentVideos.length} showing</span>
        </div>

        {recentVideos.length === 0 ? (
          <div className="empty-state">
            <Film size={52} className="text-[hsl(var(--text-muted))]" />
            <p className="empty-state__body">No videos yet. Upload your first video to start the review and streaming workflow.</p>
          </div>
        ) : (
          <div className="video-grid">
            {recentVideos.map((video) => (
              <VideoCard key={video._id} video={video} progress={progressMap[video._id]} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
