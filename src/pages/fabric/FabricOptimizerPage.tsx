import React, { useState } from 'react';
import { Plus, Trash2, Grid3X3, TrendingUp, AlertTriangle } from 'lucide-react';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { FabricPiece } from '../../types';
import { calculateFabricUtilization } from '../../utils';

const DEFAULT_PIECES: FabricPiece[] = [
  { name: 'Front', length: 60, width: 45, quantity: 1 },
  { name: 'Back', length: 55, width: 45, quantity: 1 },
  { name: 'Sleeve', length: 40, width: 20, quantity: 2 },
];

const FabricOptimizerPage: React.FC = () => {
  const [fabricLength, setFabricLength] = useState<number | ''>(250);
  const [fabricWidth, setFabricWidth] = useState<number | ''>(110);
  const [unit, setUnit] = useState('cm');
  const [pieces, setPieces] = useState<FabricPiece[]>(DEFAULT_PIECES);
  const [result, setResult] = useState<ReturnType<typeof calculateFabricUtilization> | null>(null);
  const [calculated, setCalculated] = useState(false);

  const addPiece = () => {
    setPieces((prev) => [...prev, { name: '', length: 0, width: 0, quantity: 1 }]);
  };

  const removePiece = (idx: number) => {
    setPieces((prev) => prev.filter((_, i) => i !== idx));
  };

  const updatePiece = (idx: number, field: keyof FabricPiece, value: string | number) => {
    setPieces((prev) => prev.map((p, i) => i === idx ? { ...p, [field]: value } : p));
  };

  const calculate = () => {
    if (!fabricLength || !fabricWidth) return;
    const validPieces = pieces.filter((p) => p.name && p.length > 0 && p.width > 0 && p.quantity > 0);
    if (validPieces.length === 0) return;
    const res = calculateFabricUtilization(Number(fabricLength), Number(fabricWidth), validPieces);
    setResult(res);
    setCalculated(true);
  };

  const reset = () => {
    setPieces(DEFAULT_PIECES);
    setFabricLength(250);
    setFabricWidth(110);
    setResult(null);
    setCalculated(false);
  };

  const utilColor = result
    ? result.utilizationPercent >= 85 ? 'text-rose'
      : result.utilizationPercent >= 70 ? 'text-rose'
      : 'text-mauve'
    : '';

  const utilBg = result
    ? result.utilizationPercent >= 85 ? 'bg-rose'
      : result.utilizationPercent >= 70 ? 'bg-rose'
      : 'bg-mauve'
    : 'bg-surface-raised';

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div className="page-header">
        <div>
          <h1 className="text-xl font-bold text-ink">Fabric Waste Optimizer</h1>
          <p className="text-sm text-ink-muted">Estimate fabric utilization before cutting to minimize waste</p>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="p-3 rounded-xl bg-blush border border-pink-soft text-xs text-rose flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
        <span>This is an estimation tool for planning purposes. Results include a 10% seam allowance buffer. Actual fabric requirements may vary based on pattern matching, grainlines, and cutting skill.</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <div className="space-y-5">
          <Card padding="md">
            <CardHeader title="Fabric Dimensions" />
            <div className="grid grid-cols-3 gap-3">
              <Input label={`Length (${unit})`} type="number" min="1" value={fabricLength} onChange={(e) => setFabricLength(Number(e.target.value) || '')} />
              <Input label={`Width (${unit})`} type="number" min="1" value={fabricWidth} onChange={(e) => setFabricWidth(Number(e.target.value) || '')} />
              <div>
                <label className="form-label">Unit</label>
                <select className="form-select" value={unit} onChange={(e) => setUnit(e.target.value)}>
                  <option value="cm">cm</option>
                  <option value="inches">inches</option>
                </select>
              </div>
            </div>
            {fabricLength && fabricWidth && (
              <p className="text-xs text-ink-muted mt-2">
                Total fabric area: <strong>{(Number(fabricLength) * Number(fabricWidth)).toLocaleString()} {unit}²</strong>
              </p>
            )}
          </Card>

          <Card padding="md">
            <CardHeader
              title="Garment Pieces"
              action={
                <Button size="sm" variant="secondary" onClick={addPiece} icon={<Plus className="w-3.5 h-3.5" />}>
                  Add Piece
                </Button>
              }
            />
            <div className="space-y-3">
              <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-ink-muted px-1">
                <span className="col-span-4">Piece Name</span>
                <span className="col-span-3">Length</span>
                <span className="col-span-3">Width</span>
                <span className="col-span-1">Qty</span>
                <span className="col-span-1"></span>
              </div>
              {pieces.map((piece, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <div className="col-span-4">
                    <input
                      className="form-input text-sm"
                      placeholder="e.g. Front"
                      value={piece.name}
                      onChange={(e) => updatePiece(idx, 'name', e.target.value)}
                    />
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number" min="0" step="0.5"
                      className="form-input text-sm"
                      value={piece.length || ''}
                      onChange={(e) => updatePiece(idx, 'length', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number" min="0" step="0.5"
                      className="form-input text-sm"
                      value={piece.width || ''}
                      onChange={(e) => updatePiece(idx, 'width', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div className="col-span-1">
                    <input
                      type="number" min="1"
                      className="form-input text-sm"
                      value={piece.quantity}
                      onChange={(e) => updatePiece(idx, 'quantity', parseInt(e.target.value) || 1)}
                    />
                  </div>
                  <div className="col-span-1 flex justify-center">
                    <button onClick={() => removePiece(idx)} className="p-1 rounded hover:bg-blush text-ink-subtle hover:text-risk">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="flex gap-3">
            <Button onClick={calculate} className="flex-1" icon={<Grid3X3 className="w-4 h-4" />}>
              Calculate Utilization
            </Button>
            <Button variant="secondary" onClick={reset}>Reset</Button>
          </div>
        </div>

        {/* Results Panel */}
        <div className="space-y-4">
          {!calculated ? (
            <Card padding="md" className="text-center py-12">
              <Grid3X3 className="w-12 h-12 text-pink-soft mx-auto mb-4" />
              <p className="text-ink-subtle text-sm">Enter fabric dimensions and garment pieces, then click Calculate to see utilization estimates.</p>
            </Card>
          ) : result ? (
            <>
              {/* Utilization meter */}
              <Card padding="md">
                <h3 className="section-title mb-4">Utilization Results</h3>
                <div className="text-center mb-4">
                  <p className={`text-5xl font-bold ${utilColor}`}>{result.utilizationPercent.toFixed(1)}%</p>
                  <p className="text-sm text-ink-muted mt-1">Estimated Fabric Utilization</p>
                </div>
                <div className="w-full h-4 bg-surface-raised rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${utilBg}`}
                    style={{ width: `${result.utilizationPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-ink-subtle mt-1">
                  <span>0%</span>
                  <span>100%</span>
                </div>
              </Card>

              {/* Breakdown */}
              <Card padding="md">
                <h3 className="section-title mb-4">Area Breakdown</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Total Fabric Area', value: `${result.totalArea.toLocaleString()} ${unit}²`, color: 'bg-surface-raised' },
                    { label: 'Estimated Required (incl. seams)', value: `${result.requiredArea.toFixed(0)} ${unit}²`, color: 'bg-rose' },
                    { label: 'Estimated Waste', value: `${result.wasteArea.toFixed(0)} ${unit}²`, color: 'bg-gold' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between p-3 rounded-xl bg-surface-raised">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${item.color}`} />
                        <span className="text-sm text-ink-light">{item.label}</span>
                      </div>
                      <span className="font-semibold text-ink">{item.value}</span>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Recommendation */}
              <Card padding="md">
                <div className={`p-4 rounded-xl ${
                  result.utilizationPercent >= 85 ? 'bg-blush border border-pink-soft' :
                  result.utilizationPercent >= 70 ? 'bg-blush border border-pink-soft' :
                  'bg-blush border border-pink-soft'
                }`}>
                  <p className={`font-semibold text-sm ${
                    result.utilizationPercent >= 85 ? 'text-success' :
                    result.utilizationPercent >= 70 ? 'text-warning' : 'text-risk'
                  }`}>
                    {result.utilizationPercent >= 85
                      ? 'Good utilization — efficient fabric use'
                      : result.utilizationPercent >= 70
                      ? 'Average utilization — consider rearranging pieces'
                      : 'Low utilization — significant fabric waste expected'}
                  </p>
                  <p className={`text-xs mt-1 ${
                    result.utilizationPercent >= 85 ? 'text-success' :
                    result.utilizationPercent >= 70 ? 'text-warning' : 'text-risk'
                  }`}>
                    {result.utilizationPercent >= 85
                      ? `Estimated waste is ${result.wasteArea.toFixed(0)} ${unit}² which is acceptable.`
                      : result.utilizationPercent >= 70
                      ? `Try rotating or nesting some pieces to reduce the ${result.wasteArea.toFixed(0)} ${unit}² waste.`
                      : `Consider using a narrower fabric or rearranging pieces to reduce ${result.wasteArea.toFixed(0)} ${unit}² waste.`}
                  </p>
                </div>
              </Card>

              {/* Piece summary */}
              <Card padding="md">
                <h3 className="section-title mb-3">Piece Summary</h3>
                <div className="space-y-1.5">
                  {pieces.filter((p) => p.name && p.length > 0 && p.width > 0).map((p, i) => (
                    <div key={i} className="flex justify-between text-sm items-center p-2 rounded-lg bg-surface-raised">
                      <span className="text-ink-light">{p.name} × {p.quantity}</span>
                      <span className="font-medium text-ink">{(p.length * p.width * p.quantity).toLocaleString()} {unit}²</span>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default FabricOptimizerPage;
