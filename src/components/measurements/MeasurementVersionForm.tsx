import React, { useState } from 'react';
import api from '../../services/api';
import { MeasurementValue, MeasurementVersion } from '../../types';
import Button from '../ui/Button';
import { MEASUREMENT_CATEGORIES } from '../../utils';
import toast from 'react-hot-toast';

interface MeasurementVersionFormProps {
  customerId: string;
  nextVersion: number;
  previousVersion?: MeasurementVersion;
  onSaved: (version: MeasurementVersion) => void;
  onCancel: () => void;
}

const MeasurementVersionForm: React.FC<MeasurementVersionFormProps> = ({
  customerId,
  nextVersion,
  previousVersion,
  onSaved,
  onCancel,
}) => {
  const [measurements, setMeasurements] = useState<MeasurementValue[]>(() => {
    if (previousVersion) return previousVersion.measurements.map((measurement) => ({ ...measurement, id: '' }));
    const defaults: MeasurementValue[] = [];
    Object.entries(MEASUREMENT_CATEGORIES).forEach(([category, names]) => {
      names.forEach((name) => {
        defaults.push({ id: '', measurementVersionId: '', category, name, value: 0, unit: 'inches' });
      });
    });
    return defaults;
  });
  const [label, setLabel] = useState('');
  const [notes, setNotes] = useState('');
  const [fitType, setFitType] = useState<'LOOSE' | 'REGULAR' | 'SLIM' | 'CUSTOM'>('REGULAR');
  const [fitNotes, setFitNotes] = useState(previousVersion?.fitPreferences?.notes || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateMeasurement = (name: string, value: number) => {
    setMeasurements((previous) => previous.map((measurement) =>
      measurement.name === name ? { ...measurement, value } : measurement
    ));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await api.post(`/customers/${customerId}/measurements`, {
        label,
        notes,
        measurements: measurements.filter((measurement) => measurement.value > 0),
        fitPreferences: { fitType, notes: fitNotes },
      });
      toast.success('Measurement version created');
      onSaved(response.data.data);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to save');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {previousVersion && (
        <div className="rounded-xl border border-line bg-bg p-3 text-xs text-ink-muted">
          <strong>Note:</strong> Previous version ({previousVersion.label || `Version ${previousVersion.versionNumber}`}) measurements have been pre-filled. Modify only values that have changed.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="form-label">Version Label (optional)</label>
          <input className="form-input" placeholder="e.g. August 2026 / Post pregnancy" value={label} onChange={(event) => setLabel(event.target.value)} />
        </div>
        <div>
          <label className="form-label">Notes</label>
          <input className="form-input" placeholder="Any relevant note" value={notes} onChange={(event) => setNotes(event.target.value)} />
        </div>
      </div>

      {Object.entries(MEASUREMENT_CATEGORIES).map(([category, names]) => (
        <div key={category}>
          <h3 className="mb-2 text-sm font-semibold text-ink">{category}</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {names.map((name) => {
              const measurement = measurements.find((item) => item.name === name);
              return (
                <div key={name}>
                  <label className="form-label text-xs">{name} <span className="text-ink-subtle">(in)</span></label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    className="form-input"
                    value={measurement?.value || ''}
                    onChange={(event) => updateMeasurement(name, parseFloat(event.target.value) || 0)}
                    placeholder="0"
                  />
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <div>
        <h3 className="mb-2 text-sm font-semibold text-ink">Fit Preferences</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="form-label">Fit Type</label>
            <select className="form-select" value={fitType} onChange={(event) => setFitType(event.target.value as typeof fitType)}>
              {['LOOSE', 'REGULAR', 'SLIM', 'CUSTOM'].map((value) => (
                <option key={value} value={value}>{value.charAt(0) + value.slice(1).toLowerCase()}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Fit Notes</label>
            <input className="form-input" placeholder="e.g. Slightly loose on shoulders" value={fitNotes} onChange={(event) => setFitNotes(event.target.value)} />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-line pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleSubmit} loading={isSubmitting}>Save Version {nextVersion}</Button>
      </div>
    </div>
  );
};

export default MeasurementVersionForm;
