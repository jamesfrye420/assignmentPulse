export const CardSkeleton = () => (
  <div className="video-card">
    <div className="video-card__media">
      <div className="skeleton-block h-full w-full" />
    </div>
    <div className="video-card__body">
      <div className="skeleton-block h-5 w-3/4 rounded-lg" />
      <div className="skeleton-block h-3 w-1/2 rounded-lg" />
      <div className="skeleton-block h-7 w-24 rounded-full" />
    </div>
  </div>
);

export const StatSkeleton = () => (
  <div className="dashboard-kpi">
    <div>
      <div className="skeleton-block h-3 w-20 rounded-lg" />
      <div className="skeleton-block mt-3 h-8 w-14 rounded-lg" />
    </div>
    <div className="dashboard-kpi__icon">
      <div className="skeleton-block h-6 w-6 rounded-lg" />
    </div>
  </div>
);

export const TableRowSkeleton = () => (
  <tr>
    <td className="px-6 py-4">
      <div className="flex items-center gap-3">
        <div className="skeleton-block h-9 w-9 rounded-full" />
        <div className="skeleton-block h-4 w-24 rounded-lg" />
      </div>
    </td>
    <td className="px-6 py-4"><div className="skeleton-block h-4 w-32 rounded-lg" /></td>
    <td className="px-6 py-4"><div className="skeleton-block h-8 w-20 rounded-lg" /></td>
    <td className="px-6 py-4"><div className="skeleton-block h-4 w-20 rounded-lg" /></td>
    <td className="px-6 py-4"><div className="ml-auto h-8 w-8 rounded-lg skeleton-block" /></td>
  </tr>
);

export const VideoGridSkeleton = ({ count = 6 }) => (
  <div className="video-grid">
    {Array.from({ length: count }).map((_, i) => (
      <CardSkeleton key={i} />
    ))}
  </div>
);
