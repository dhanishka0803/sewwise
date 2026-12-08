import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { MeasurementVersion } from '../../types';
import Card from '../../components/ui/Card';
import LoadingState from '../../components/ui/LoadingState';
import EmptyState from '../../components/ui/EmptyState';
import { formatDate } from '../../utils';
import { Ruler, Info } from 'lucide-react';
import toast from 'react-hot-toast';

const PortalMeasurements: React.FC = () => {
  const [versions, setVersions] = useState<MeasurementVersion[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.get('/portal/measurements')
      .then((r) => { if (r.data.success) setVersions(r.data.data); })
      .catch(() => toast.error('Unable to load your measurement history. Please try again.'))
      .finally(() => setIsLoading(false));
  }, []);

  const latest = versions[versions.length - 1];

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h1 className="page-title">My Measurements</h1>
        <p className="text-sm text-ink-muted">{versions.length} version{versions.length !== 1 ? 's' : ''} recorded</p>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-line bg-surface p-3 text-xs text-ink-muted">
        <Info className="mt-0.5 w-4 h-4 flex-shrink-0 text-brand" />
        <span>Your measurements are maintained by your tailor. Contact them if you need any updates.</span>
      </div>

      {versions.length === 0 ? (
        <EmptyState icon={<Ruler className="w-6 h-6" />} title="No measurements on file" description="Your tailor will add your measurements after your first fitting." />
      ) : (
        <div className="space-y-4">
          {[...versions].reverse().map((v, i) => (
            <Card key={v.id} padding="md">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-ink">Version {v.versionNumber}</span>
                  {v.label && <span className="text-sm text-ink-muted">— {v.label}</span>}
                  {i === 0 && <span className="status-label status-ready">Latest</span>}
                </div>
                <span className="text-xs text-ink-subtle">{formatDate(v.createdAt)}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {v.measurements.map((m) => (
                  <div key={m.id} className="min-w-0 rounded-lg border border-line bg-surface p-2 text-center">
                    <p className="text-xs text-ink-subtle truncate">{m.name}</p>
                    <p className="text-sm font-bold text-ink">{m.value}"</p>
                  </div>
                ))}
              </div>
              {v.fitPreferences && (
                <div className="mt-3 p-2 rounded-lg bg-surface-muted text-xs text-ink">
                  <span className="font-medium">Fit preference:</span> {v.fitPreferences.fitType?.toLowerCase()}
                  {v.fitPreferences.notes && ` — ${v.fitPreferences.notes}`}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default PortalMeasurements;
