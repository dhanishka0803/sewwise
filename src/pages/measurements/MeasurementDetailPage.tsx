import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { Customer, MeasurementVersion, Alteration } from '../../types';
import LoadingState from '../../components/ui/LoadingState';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import MeasurementVersionForm from '../../components/measurements/MeasurementVersionForm';
import toast from 'react-hot-toast';
import { ArrowLeft, Plus, Ruler, Scissors, Info } from 'lucide-react';
import { formatDate, MEASUREMENT_CATEGORIES, getInitials } from '../../utils';

const MeasurementDetailPage: React.FC = () => {
  const { customerId } = useParams<{ customerId: string }>();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [versions, setVersions] = useState<MeasurementVersion[]>([]);
  const [alterations, setAlterations] = useState<Alteration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddVersion, setShowAddVersion] = useState(false);
  const [compareV1, setCompareV1] = useState<string>('');
  const [compareV2, setCompareV2] = useState<string>('');

  useEffect(() => { if (customerId) fetchAll(); }, [customerId]);

  const fetchAll = async () => {
    setIsLoading(true);
    try {
      const [cRes, mRes, aRes] = await Promise.all([
        api.get(`/customers/${customerId}`),
        api.get(`/customers/${customerId}/measurements`),
        api.get(`/alterations?customerId=${customerId}`),
      ]);
      if (cRes.data.success) setCustomer(cRes.data.data);
      if (mRes.data.success) {
        setVersions(mRes.data.data);
        if (mRes.data.data.length >= 2) {
          setCompareV1(mRes.data.data[mRes.data.data.length - 2]?.id);
          setCompareV2(mRes.data.data[mRes.data.data.length - 1]?.id);
        }
      }
      if (aRes.data.success) setAlterations(aRes.data.data);
    } catch { toast.error('Failed to load measurements'); }
    finally { setIsLoading(false); }
  };

  if (isLoading) return <LoadingState />;
  if (!customer) return null;

  const latestVersion = versions[versions.length - 1];
  const v1Data = versions.find((v) => v.id === compareV1);
  const v2Data = versions.find((v) => v.id === compareV2);

  // Previous alteration insights
  const measurementAlterations = alterations.reduce<Record<string, Alteration[]>>((acc, a) => {
    if (!acc[a.measurementName]) acc[a.measurementName] = [];
    acc[a.measurementName].push(a);
    return acc;
  }, {});
  const measurementRowsByKey = new Map<string, { category: string; name: string }>();
  versions.forEach((version) => version.measurements.forEach((measurement) => {
    const key = `${measurement.category}::${measurement.name.toLowerCase()}`;
    measurementRowsByKey.set(key, { category: measurement.category, name: measurement.name });
  }));
  const categoryOrder = Object.keys(MEASUREMENT_CATEGORIES);
  const measurementRows = [...measurementRowsByKey.entries()]
    .map(([key, measurement]) => ({ key, ...measurement }))
    .sort((a, b) =>
      categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category) ||
      a.name.localeCompare(b.name)
    );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <Link to="/measurements" className="flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink mb-4 w-fit">
          <ArrowLeft className="w-4 h-4" /> Back to Measurements
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-surface-muted border border-pink-soft flex items-center justify-center text-lg font-bold text-rose">
              {getInitials(customer.name)}
            </div>
            <div>
              <h1 className="text-xl font-bold text-ink">{customer.name}'s Measurement Passport</h1>
              <p className="text-sm text-ink-muted">{versions.length} version{versions.length !== 1 ? 's' : ''} recorded</p>
            </div>
          </div>
          <Button onClick={() => setShowAddVersion(true)} icon={<Plus className="w-4 h-4" />}>
            New Version
          </Button>
        </div>
      </div>

      <Tabs defaultTab="passport">
        <TabList>
          <Tab id="passport">Measurement Passport</Tab>
          <Tab id="history">History</Tab>
          <Tab id="compare">Compare Versions</Tab>
          <Tab id="alterations" count={alterations.length}>Alteration History</Tab>
        </TabList>

        <div className="mt-4">
          <TabPanel id="passport">
            {!latestVersion ? (
              <Card padding="md">
                <div className="text-center py-8 text-ink-subtle">
                  <Ruler className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p className="font-medium">No measurements on file</p>
                  <p className="mt-1 text-sm">Add the customer's measurements to start their fitting record.</p>
                  <Button onClick={() => setShowAddVersion(true)} className="mt-4" size="sm">Add Measurements</Button>
                </div>
              </Card>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="status-label status-ready">Latest — Version {latestVersion.versionNumber}</span>
                    <span className="text-xs text-ink-subtle">Updated {formatDate(latestVersion.createdAt)}</span>
                  </div>
                </div>

                {/* Fit preference insight */}
                {alterations.length > 0 && (
                  <div className="p-3 rounded-xl bg-surface-muted border border-pink-soft flex items-start gap-2">
                    <Info className="w-4 h-4 text-rose mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-rose">Previous Fitting Adjustments</p>
                      <div className="space-y-0.5 mt-1">
                        {Object.entries(measurementAlterations).slice(0, 3).map(([name, alts]) => {
                          const last = alts[alts.length - 1];
                          const diff = last.newValue - last.oldValue;
                          return (
                            <p key={name} className="text-xs text-rose">
                              {name}: {diff > 0 ? '+' : ''}{diff.toFixed(1)}" (from last order) – Consider checking this measurement.
                            </p>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                <Card padding="md">
                  <h3 className="section-title mb-3">Measurement history</h3>
                  <div className="table-wrapper">
                    <table className="data-table min-w-max">
                      <thead>
                        <tr className="border-b border-line text-left">
                          <th className="sticky left-0 bg-surface px-3 py-2 font-medium text-muted">Measurement</th>
                          {versions.map((version) => (
                            <th key={version.id} className="min-w-32 px-3 py-2 text-center font-medium text-muted">
                              <span className="block text-ink">
                                {version.label || new Date(version.createdAt).toLocaleDateString('en-IN', { month: 'short' })}
                              </span>
                              <span className="block text-xs">Version {version.versionNumber}</span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {measurementRows.map((row) => (
                          <tr key={row.key} className="border-b border-line last:border-0">
                            <th scope="row" className="sticky left-0 bg-surface px-3 py-3 text-left font-medium text-ink">
                              <span className="block">{row.name}</span>
                              <span className="block text-xs font-normal text-muted">{row.category}</span>
                            </th>
                            {versions.map((version, index) => {
                              const measurement = version.measurements.find((item) =>
                                `${item.category}::${item.name.toLowerCase()}` === row.key
                              );
                              const previous = index > 0
                                ? versions[index - 1].measurements.find((item) =>
                                  `${item.category}::${item.name.toLowerCase()}` === row.key
                                )
                                : undefined;
                              const difference = measurement && previous && measurement.unit === previous.unit
                                ? measurement.value - previous.value
                                : 0;
                              const changed = difference !== 0;
                              const unit = measurement?.unit === 'inches' ? 'in' : measurement?.unit;

                              return (
                                <td key={version.id} className="px-3 py-2 text-center">
                                  {measurement ? (
                                    <div
                                      className={`inline-flex flex-col rounded-lg px-2 py-1 ${changed ? 'font-medium' : 'text-ink'}`}
                                      style={changed ? { backgroundColor: 'rgb(232 220 230 / 0.55)', color: 'var(--aubergine)' } : undefined}
                                    >
                                      <span className="font-medium">{measurement.value} {unit}</span>
                                      {changed && (
                                        <span className="text-xs">
                                          {difference > 0 ? '+' : ''}{difference.toFixed(1)} {unit}
                                        </span>
                                      )}
                                    </div>
                                  ) : <span className="text-muted">—</span>}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-3 text-xs text-muted">Changed values are highlighted and compared with the previous version.</p>
                </Card>

                {latestVersion.fitPreferences && (
                  <Card padding="md">
                    <h3 className="section-title mb-3">Fit Preferences</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                      <div className="bg-surface-raised rounded-xl p-3">
                        <p className="text-xs text-ink-muted">Fit Type</p>
                        <p className="font-medium text-ink capitalize">{latestVersion.fitPreferences.fitType?.toLowerCase()}</p>
                      </div>
                      {latestVersion.fitPreferences.sleevePreference && (
                        <div className="bg-surface-raised rounded-xl p-3">
                          <p className="text-xs text-ink-muted">Sleeve</p>
                          <p className="font-medium text-ink">{latestVersion.fitPreferences.sleevePreference}</p>
                        </div>
                      )}
                      {latestVersion.fitPreferences.notes && (
                        <div className="bg-surface-raised rounded-xl p-3 col-span-2">
                          <p className="text-xs text-ink-muted">Notes</p>
                          <p className="font-medium text-ink">{latestVersion.fitPreferences.notes}</p>
                        </div>
                      )}
                    </div>
                  </Card>
                )}
              </div>
            )}
          </TabPanel>

          <TabPanel id="history">
            {versions.length === 0 ? (
              <div className="py-8 text-center text-sm text-ink-subtle">No measurement versions have been saved for this customer.</div>
            ) : (
              <div className="space-y-4">
                {[...versions].reverse().map((v, i) => (
                  <Card key={v.id} padding="md">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-ink">Version {v.versionNumber}</span>
                        {v.label && <span className="text-sm text-ink-muted">— {v.label}</span>}
                        {i === 0 && <span className="status-label status-ready">Latest</span>}
                      </div>
                      <span className="text-xs text-ink-subtle">{formatDate(v.createdAt)}</span>
                    </div>
                    {v.notes && <p className="text-xs text-ink-muted mb-3 italic">"{v.notes}"</p>}
                    <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-2">
                      {v.measurements.map((m) => (
                        <div key={m.id} className="bg-surface-raised rounded-lg p-2 text-center">
                          <p className="text-xs text-ink-subtle truncate">{m.name}</p>
                          <p className="text-sm font-bold text-ink">{m.value}"</p>
                        </div>
                      ))}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabPanel>

          <TabPanel id="compare">
            {versions.length < 2 ? (
              <div className="text-center py-8 text-ink-subtle text-sm">Need at least 2 versions to compare.</div>
            ) : (
              <div className="space-y-4">
                <div className="flex gap-4 flex-wrap">
                  <div>
                    <label className="form-label">Version A</label>
                    <select className="form-select w-40" value={compareV1} onChange={(e) => setCompareV1(e.target.value)}>
                      {versions.map((v) => (
                        <option key={v.id} value={v.id}>Version {v.versionNumber} — {formatDate(v.createdAt)}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="form-label">Version B</label>
                    <select className="form-select w-40" value={compareV2} onChange={(e) => setCompareV2(e.target.value)}>
                      {versions.map((v) => (
                        <option key={v.id} value={v.id}>Version {v.versionNumber} — {formatDate(v.createdAt)}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {v1Data && v2Data && (
                  <Card padding="md">
                    <div className="grid grid-cols-3 gap-2 text-xs font-semibold text-ink-muted pb-2 border-b border-surface-border mb-2">
                      <span>Measurement</span>
                      <span className="text-center">V{v1Data.versionNumber} ({formatDate(v1Data.createdAt)})</span>
                      <span className="text-center">V{v2Data.versionNumber} ({formatDate(v2Data.createdAt)})</span>
                    </div>
                    {v1Data.measurements.map((m1) => {
                      const m2 = v2Data.measurements.find((m) => m.name === m1.name);
                      if (!m2) return null;
                      const diff = m2.value - m1.value;
                      return (
                        <div key={m1.id} className="grid grid-cols-3 gap-2 py-2 border-b border-pink-soft text-sm">
                          <span className="text-ink-light">{m1.name}</span>
                          <span className="text-center font-medium">{m1.value}"</span>
                          <span className="text-center font-medium flex items-center justify-center gap-1">
                            {m2.value}"
                            {diff !== 0 && (
                              <span className={`text-xs ${diff > 0 ? 'text-success' : 'text-risk'}`}>
                                ({diff > 0 ? '+' : ''}{diff.toFixed(1)}")
                              </span>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </Card>
                )}
              </div>
            )}
          </TabPanel>

          <TabPanel id="alterations">
            {alterations.length === 0 ? (
              <div className="py-8 text-center text-sm text-ink-subtle">No alterations yet for this customer.</div>
            ) : (
              <div className="space-y-3">
                {alterations.map((a) => (
                  <div key={a.id} className="flex items-start gap-3 p-3 rounded-xl bg-surface-raised border border-surface-border">
                    <div className="w-8 h-8 rounded-full bg-pink-soft flex items-center justify-center flex-shrink-0">
                      <Scissors className="w-4 h-4 text-rose" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <p className="text-sm font-medium text-ink">{a.measurementName} — {a.garment}</p>
                        <span className="text-xs text-ink-subtle">{formatDate(a.date)}</span>
                      </div>
                      <p className="text-sm text-ink-light">
                        <span className="line-through text-risk">{a.oldValue}"</span>
                        {' → '}
                        <span className="text-success font-medium">{a.newValue}"</span>
                        <span className="ml-1 text-ink-subtle">({a.newValue > a.oldValue ? '+' : ''}{(a.newValue - a.oldValue).toFixed(1)}")</span>
                      </p>
                      {a.reason && <p className="text-xs text-ink-muted mt-0.5">Reason: {a.reason}</p>}
                      {a.notes && <p className="text-xs text-ink-subtle mt-0.5 italic">{a.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabPanel>
        </div>
      </Tabs>

      <Modal isOpen={showAddVersion} onClose={() => setShowAddVersion(false)} title="Add New Measurement Version" size="xl">
        <MeasurementVersionForm
          customerId={customerId!}
          nextVersion={versions.length + 1}
          previousVersion={latestVersion}
          onSaved={() => { setShowAddVersion(false); fetchAll(); }}
          onCancel={() => setShowAddVersion(false)}
        />
      </Modal>
    </div>
  );
};

export default MeasurementDetailPage;
