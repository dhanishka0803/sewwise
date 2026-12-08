import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { Alteration, Customer, MeasurementVersion, Design } from '../../types';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import AuthenticatedImage from '../../components/ui/AuthenticatedImage';
import MeasurementVersionForm from '../../components/measurements/MeasurementVersionForm';
import toast from 'react-hot-toast';
import { Check, ChevronRight, ChevronLeft, User, Ruler, Image, Package, CreditCard, Calendar, ShoppingBag } from 'lucide-react';
import { GARMENT_CATEGORIES, formatCurrency, formatDate, getInitials } from '../../utils';

const STEPS = [
  { id: 1, label: 'Customer', icon: <User className="w-4 h-4" /> },
  { id: 2, label: 'Garment', icon: <ShoppingBag className="w-4 h-4" /> },
  { id: 3, label: 'Measurements', icon: <Ruler className="w-4 h-4" /> },
  { id: 4, label: 'Design', icon: <Image className="w-4 h-4" /> },
  { id: 5, label: 'Fabric', icon: <Package className="w-4 h-4" /> },
  { id: 6, label: 'Pricing', icon: <CreditCard className="w-4 h-4" /> },
  { id: 7, label: 'Delivery', icon: <Calendar className="w-4 h-4" /> },
  { id: 8, label: 'Confirm', icon: <Check className="w-4 h-4" /> },
];

interface StaffOption {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
}

const NewOrderPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preCustomerId = searchParams.get('customerId');

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step data
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedMeasurement, setSelectedMeasurement] = useState<MeasurementVersion | null>(null);
  const [selectedDesign, setSelectedDesign] = useState<Design | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [measurements, setMeasurements] = useState<MeasurementVersion[]>([]);
  const [designs, setDesigns] = useState<Design[]>([]);
  const [previousAlterations, setPreviousAlterations] = useState<Alteration[]>([]);
  const [showSelectedMeasurementDetails, setShowSelectedMeasurementDetails] = useState(false);
  const [showMeasurementForm, setShowMeasurementForm] = useState(false);
  const customerLoadRequest = useRef(0);

  // Form fields
  const [garmentType, setGarmentType] = useState('');
  const [garmentCategory, setGarmentCategory] = useState('');
  const [fabric, setFabric] = useState('');
  const [fabricColor, setFabricColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [totalAmount, setTotalAmount] = useState<number | ''>('');
  const [advancePaid, setAdvancePaid] = useState<number | ''>('');
  const [priority, setPriority] = useState('MEDIUM');
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState('');
  const [notes, setNotes] = useState('');
  const [staffList, setStaffList] = useState<StaffOption[]>([]);
  const [assignedStaffId, setAssignedStaffId] = useState('');
  const [isLoadingStaff, setIsLoadingStaff] = useState(true);
  const [staffLoadError, setStaffLoadError] = useState<string | null>(null);

  const [customerSearch, setCustomerSearch] = useState('');

  useEffect(() => {
    fetchCustomers();
    fetchStaff();
  }, []);

  useEffect(() => {
    if (preCustomerId) {
      fetchCustomerById(preCustomerId);
    }
  }, [preCustomerId]);

  useEffect(() => {
    if (customerSearch.length > 1) {
      const t = setTimeout(() => fetchCustomers(customerSearch), 300);
      return () => clearTimeout(t);
    }
  }, [customerSearch]);

  const fetchCustomers = async (search?: string) => {
    try {
      const res = await api.get('/customers', { params: { search, limit: 20 } });
      if (res.data.success) setCustomers(res.data.data);
    } catch {}
  };

  const fetchCustomerById = async (id: string) => {
    try {
      const res = await api.get(`/customers/${id}`);
      if (res.data.success) selectCustomer(res.data.data);
    } catch {}
  };

  const fetchStaff = async () => {
    setIsLoadingStaff(true);
    setStaffLoadError(null);
    try {
      const res = await api.get('/staff');
      if (!res.data.success || !Array.isArray(res.data.data)) {
        throw new Error('Registered staff could not be loaded.');
      }
      setStaffList(res.data.data);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Registered staff could not be loaded.';
      setStaffLoadError(message);
      toast.error(message);
    } finally {
      setIsLoadingStaff(false);
    }
  };

  const selectCustomer = async (customer: Customer) => {
    const requestId = ++customerLoadRequest.current;
    setShowMeasurementForm(false);
    setSelectedCustomer(customer);
    setSelectedMeasurement(null);
    setSelectedDesign(null);
    setShowSelectedMeasurementDetails(false);
    setMeasurements([]);
    setDesigns([]);
    setPreviousAlterations([]);
    try {
      const [mRes, dRes, aRes] = await Promise.all([
        api.get(`/customers/${customer.id}/measurements`),
        api.get(`/designs?customerId=${customer.id}`),
        api.get(`/alterations?customerId=${customer.id}`),
      ]);
      if (requestId !== customerLoadRequest.current) return;
      if (mRes.data.success) {
        const versions: MeasurementVersion[] = mRes.data.data;
        const latest = versions.reduce<MeasurementVersion | undefined>(
          (current, version) => !current || version.versionNumber > current.versionNumber ? version : current,
          undefined,
        );
        setMeasurements(versions);
        setSelectedMeasurement(latest || null);
      }
      if (dRes.data.success) setDesigns(dRes.data.data);
      if (aRes.data.success) setPreviousAlterations(aRes.data.data);
    } catch {
      if (requestId === customerLoadRequest.current) {
        toast.error("Failed to load this customer's fitting history");
      }
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const balance = Number(totalAmount) - Number(advancePaid || 0);
      const res = await api.post('/orders', {
        customerId: selectedCustomer?.id,
        garmentType,
        garmentCategory,
        designId: selectedDesign?.id || null,
        measurementVersionId: selectedMeasurement?.id || null,
        fabric: fabric || null,
        fabricColor: fabricColor || null,
        quantity,
        totalAmount: Number(totalAmount),
        advancePaid: Number(advancePaid || 0),
        balanceAmount: balance,
        priority,
        expectedDeliveryDate,
        assignedStaffId: assignedStaffId || null,
        notes: notes || null,
      });
      if (res.data.success) {
        toast.success('Order created successfully!');
        navigate(`/orders/${res.data.data.id}`);
      }
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to create order');
    } finally { setIsSubmitting(false); }
  };

  const canNext = () => {
    if (step === 1) return !!selectedCustomer;
    if (step === 2) return !!garmentType && !!garmentCategory;
    if (step === 6) return !!totalAmount && Number(totalAmount) > 0;
    if (step === 7) return !!expectedDeliveryDate;
    return true;
  };

  const balance = Number(totalAmount || 0) - Number(advancePaid || 0);
  const latestMeasurement = measurements.reduce<MeasurementVersion | undefined>(
    (current, version) => !current || version.versionNumber > current.versionNumber ? version : current,
    undefined,
  );
  const measurementFormRequestId = customerLoadRequest.current;
  const renderMeasurementGuidance = () => {
    if (!selectedCustomer) return null;

    return (
      <div className="space-y-3">
        <Card padding="md">
          <h3 className="mb-2 text-sm font-semibold text-ink">Previous fitting notes</h3>
          {previousAlterations.length > 0 ? (
            <div className="space-y-1.5">
              {previousAlterations.map((alteration) => {
                const difference = alteration.newValue - alteration.oldValue;
                const unit = alteration.unit === 'inches' ? 'in' : alteration.unit;
                return (
                  <p key={alteration.id} className="text-sm text-ink-muted">
                    <span className="font-medium text-ink">
                      {alteration.measurementName} {difference > 0 ? '+' : ''}{difference.toFixed(1)} {unit}
                    </span>
                    {alteration.reason ? ` (${alteration.reason})` : ` (${alteration.oldValue} to ${alteration.newValue} ${unit})`}
                  </p>
                );
              })}
              <p className="pt-1 text-xs text-muted">Review before confirming measurements.</p>
            </div>
          ) : (
            <p className="text-sm text-muted">No alterations yet for this customer.</p>
          )}
        </Card>

        <Card padding="md">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-ink">Latest measurement version</h3>
              {latestMeasurement ? (
                <>
                  <p className="mt-1 text-sm text-ink-muted">
                    Version {latestMeasurement.versionNumber}
                    {latestMeasurement.label ? ` — ${latestMeasurement.label}` : ''}
                    {' · '}{formatDate(latestMeasurement.createdAt)}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {latestMeasurement.measurements.slice(0, 5).map((measurement) => (
                      <span key={measurement.id} className="rounded-lg border border-line bg-bg px-2 py-1 text-xs text-ink-muted">
                        {measurement.name}: {measurement.value} {measurement.unit === 'inches' ? 'in' : measurement.unit}
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <p className="mt-1 text-sm text-muted">No measurement versions are saved for this customer.</p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={!latestMeasurement}
                aria-expanded={showSelectedMeasurementDetails && selectedMeasurement?.id === latestMeasurement?.id}
                onClick={() => {
                  if (!latestMeasurement) return;
                  setSelectedMeasurement(latestMeasurement);
                  setShowSelectedMeasurementDetails(true);
                }}
              >
                Use latest measurements
              </Button>
              <Button type="button" size="sm" onClick={() => setShowMeasurementForm(true)}>
                Take new measurements
              </Button>
            </div>
          </div>
        </Card>

        {showSelectedMeasurementDetails && selectedMeasurement && (
          <Card padding="md">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  Measurements in version {selectedMeasurement.versionNumber}
                  {selectedMeasurement.label ? ` — ${selectedMeasurement.label}` : ''}
                </h3>
                <p className="mt-1 text-xs text-ink-muted">
                  {formatDate(selectedMeasurement.createdAt)} · {selectedMeasurement.measurements.length} measurements
                </p>
              </div>
              <Button type="button" variant="secondary" size="sm" onClick={() => setShowSelectedMeasurementDetails(false)}>
                Hide details
              </Button>
            </div>
            {selectedMeasurement.measurements.length > 0 ? (
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {selectedMeasurement.measurements.map((measurement) => (
                  <div key={measurement.id} className="rounded-lg border border-line bg-bg p-2">
                    <p className="text-xs text-ink-muted">{measurement.name}</p>
                    <p className="mt-0.5 text-sm font-medium text-ink">
                      {measurement.value} {measurement.unit === 'inches' ? 'in' : measurement.unit}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-ink-muted">This version has no saved measurements.</p>
            )}
            {selectedMeasurement.fitPreferences && (
              <div className="mt-3 rounded-lg border border-line bg-bg p-3 text-sm">
                <p className="font-medium text-ink">Fit preference: {selectedMeasurement.fitPreferences.fitType}</p>
                {selectedMeasurement.fitPreferences.notes && (
                  <p className="mt-1 text-xs text-ink-muted">{selectedMeasurement.fitPreferences.notes}</p>
                )}
              </div>
            )}
          </Card>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/orders')} className="p-2 rounded-lg hover:bg-surface-raised text-ink-muted">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="page-title">Create new order</h1>
      </div>

      {/* Progress indicator */}
      <div className="hidden sm:flex items-center gap-1">
        {STEPS.map((s, i) => (
          <React.Fragment key={s.id}>
            <div className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${
              step === s.id ? 'bg-ink text-blush' :
              step > s.id ? 'bg-blush text-success' : 'text-ink-subtle'
            }`}>
              {step > s.id ? <Check className="w-3 h-3" /> : s.icon}
              <span className="hidden md:inline">{s.label}</span>
            </div>
            {i < STEPS.length - 1 && <div className={`flex-1 h-px ${step > s.id ? 'bg-success' : 'bg-surface-raised'}`} />}
          </React.Fragment>
        ))}
      </div>
      <div className="sm:hidden">
        <p className="text-xs text-ink-muted">Step {step} of {STEPS.length}</p>
        <p className="text-sm font-semibold text-ink">{STEPS[step - 1].label}</p>
        <div className="h-1.5 bg-surface-raised rounded-full mt-2">
          <div className="h-full bg-ink rounded-full transition-all" style={{ width: `${(step / STEPS.length) * 100}%` }} />
        </div>
      </div>

      <Card padding="lg">
        {/* Step 1: Customer */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold">Select Customer</h2>
            <Input placeholder="Search customer..." value={customerSearch} onChange={(e) => setCustomerSearch(e.target.value)} />
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {customers.map((c) => (
                <button key={c.id} onClick={() => selectCustomer(c)} className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${selectedCustomer?.id === c.id ? 'border-rose bg-surface-muted' : 'border-surface-border hover:border-pink-soft'}`}>
                  <div className="w-8 h-8 rounded-full bg-surface-muted border border-pink-soft flex items-center justify-center text-xs font-bold text-rose flex-shrink-0">{getInitials(c.name)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{c.name}</p>
                    <p className="text-xs text-ink-muted">{c.phone} · {c._count?.orders ?? 0} orders</p>
                  </div>
                  {selectedCustomer?.id === c.id && <Check className="w-4 h-4 text-rose flex-shrink-0" />}
                </button>
              ))}
            </div>
            {renderMeasurementGuidance()}
          </div>
        )}

        {/* Step 2: Garment */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold">Garment Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Category <span className="text-risk">*</span></label>
                <select className="form-select" value={garmentCategory} onChange={(e) => setGarmentCategory(e.target.value)}>
                  <option value="">Select category</option>
                  {GARMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <Input label="Garment Name" placeholder="e.g. Designer Blouse" required value={garmentType} onChange={(e) => setGarmentType(e.target.value)} />
              <div>
                <label className="form-label">Priority</label>
                <select className="form-select" value={priority} onChange={(e) => setPriority(e.target.value)}>
                  {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Assign registered staff</label>
                <select
                  className="form-select"
                  value={assignedStaffId}
                  onChange={(e) => setAssignedStaffId(e.target.value)}
                  disabled={isLoadingStaff || !!staffLoadError}
                >
                  <option value="">
                    {isLoadingStaff ? 'Loading staff…' : staffLoadError ? 'Staff list unavailable' : 'Not assigned'}
                  </option>
                  {staffList.map((staff) => (
                    <option key={staff.id} value={staff.id}>
                      {staff.name}{staff.phone ? ` · ${staff.phone}` : staff.email ? ` · ${staff.email}` : ''}
                    </option>
                  ))}
                </select>
                {staffLoadError && (
                  <button type="button" className="mt-1 text-xs text-brand underline" onClick={() => void fetchStaff()}>
                    Try loading staff again
                  </button>
                )}
                {!isLoadingStaff && !staffLoadError && staffList.length === 0 && (
                  <p className="mt-1 text-xs text-ink-muted">No active staff members are registered for this shop.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Measurements */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold">Select Measurements</h2>
            {renderMeasurementGuidance()}
            {measurements.length === 0 ? (
              <p className="text-sm text-ink-muted">No measurements are saved for this customer. You can continue without attaching a measurement version.</p>
            ) : (
              <>
                <p className="text-sm text-ink-light">Select which measurement version to use for this order:</p>
                <div className="space-y-2">
                  {measurements.map((mv) => (
                  <button key={mv.id} onClick={() => { setSelectedMeasurement(mv); setShowSelectedMeasurementDetails(true); }} className={`w-full text-left p-3 rounded-xl border transition-all ${selectedMeasurement?.id === mv.id ? 'border-rose bg-surface-muted' : 'border-surface-border hover:border-surface-border'}`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-sm">Version {mv.versionNumber}{mv.label ? ` — ${mv.label}` : ''}</p>
                          <p className="text-xs text-ink-subtle">{formatDate(mv.createdAt)} · {mv.measurements.length} measurements</p>
                        </div>
                        {selectedMeasurement?.id === mv.id && <Check className="w-4 h-4 text-rose" />}
                      </div>
                      <div className="flex gap-2 mt-2 flex-wrap">
                        {mv.measurements.slice(0, 5).map((m) => (
                          <span key={m.id} className="text-xs bg-surface border border-surface-border px-2 py-0.5 rounded-lg">{m.name}: {m.value}"</span>
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Step 4: Design */}
        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold">Select Design Reference</h2>
            <p className="text-sm text-ink-muted">Optional — select an existing design or skip.</p>
            {designs.length === 0 ? (
              <p className="text-sm italic text-ink-subtle">No design references are saved for this customer.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <button onClick={() => setSelectedDesign(null)} className={`p-3 rounded-xl border text-sm text-center transition-all ${!selectedDesign ? 'border-rose bg-surface-muted text-rose' : 'border-surface-border text-ink-subtle hover:border-surface-border'}`}>
                  No design
                </button>
                {designs.map((d) => (
                  <button key={d.id} onClick={() => setSelectedDesign(d)} className={`rounded-xl border overflow-hidden transition-all ${selectedDesign?.id === d.id ? 'border-rose ring-2 ring-pink-soft' : 'border-surface-border hover:border-pink-soft'}`}>
                    <div className="h-24 bg-surface-raised">
                      {d.imageUrl ? (
                        <AuthenticatedImage
                          src={d.imageUrl}
                          className="w-full h-full object-cover"
                          alt={d.name}
                          fallback={<div className="h-full flex items-center justify-center"><Image className="w-8 h-8 text-ink-subtle" /></div>}
                        />
                      ) : <div className="h-full flex items-center justify-center"><Image className="w-8 h-8 text-ink-subtle" /></div>}
                    </div>
                    <p className="text-xs p-2 text-center text-ink truncate">{d.name}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 5: Fabric */}
        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold">Fabric Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Fabric Type" placeholder="e.g. Cotton, Silk, Georgette" value={fabric} onChange={(e) => setFabric(e.target.value)} />
              <Input label="Color" placeholder="e.g. Natural, aubergine" value={fabricColor} onChange={(e) => setFabricColor(e.target.value)} />
              <Input label="Quantity" type="number" min="1" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
            </div>
          </div>
        )}

        {/* Step 6: Pricing */}
        {step === 6 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold">Pricing</h2>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Total Amount (₹)" type="number" min="0" placeholder="2400" required value={totalAmount} onChange={(e) => setTotalAmount(Number(e.target.value) || '')} />
              <Input label="Advance Paid (₹)" type="number" min="0" placeholder="1000" value={advancePaid} onChange={(e) => setAdvancePaid(Number(e.target.value) || '')} />
            </div>
            {totalAmount !== '' && (
              <div className="p-4 rounded-xl bg-surface-raised border border-surface-border">
                <div className="flex justify-between text-sm">
                  <span className="text-ink-light">Total Amount</span>
                  <span className="font-semibold">{formatCurrency(Number(totalAmount))}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-ink-light">Advance Paid</span>
                  <span className="font-semibold text-success">− {formatCurrency(Number(advancePaid || 0))}</span>
                </div>
                <div className="flex justify-between text-sm mt-2 pt-2 border-t border-surface-border">
                  <span className="font-semibold text-ink">Balance</span>
                  <span className={`font-bold text-lg ${balance > 0 ? 'text-risk' : 'text-success'}`}>{formatCurrency(balance)}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 7: Delivery */}
        {step === 7 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold">Delivery Date & Notes</h2>
            <Input label="Expected Delivery Date" type="date" required value={expectedDeliveryDate} onChange={(e) => setExpectedDeliveryDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
            <div>
              <label className="form-label">Order Notes</label>
              <textarea className="form-textarea" rows={3} placeholder="Any special instructions, design notes..." value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>
        )}

        {/* Step 8: Confirmation */}
        {step === 8 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold">Confirm Order</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                { label: 'Customer', value: selectedCustomer?.name },
                { label: 'Garment', value: `${garmentCategory} — ${garmentType}` },
                { label: 'Measurements', value: selectedMeasurement ? `Version ${selectedMeasurement.versionNumber}` : 'None' },
                { label: 'Design', value: selectedDesign?.name || 'None' },
                { label: 'Fabric', value: `${fabric || '–'} ${fabricColor ? `(${fabricColor})` : ''}` },
                { label: 'Quantity', value: quantity },
                { label: 'Total Amount', value: formatCurrency(Number(totalAmount)) },
                { label: 'Advance Paid', value: formatCurrency(Number(advancePaid || 0)) },
                { label: 'Balance', value: formatCurrency(balance) },
                { label: 'Priority', value: priority },
                { label: 'Delivery Date', value: expectedDeliveryDate ? formatDate(expectedDeliveryDate) : '–' },
              ].map((item) => (
                <div key={item.label} className="bg-surface-raised rounded-xl p-3">
                  <p className="text-xs text-ink-subtle">{item.label}</p>
                  <p className="font-medium text-ink mt-0.5">{item.value || '–'}</p>
                </div>
              ))}
            </div>
            {notes && (
              <div className="p-3 rounded-xl bg-surface-muted border border-secondary-300 text-sm">
                <p className="text-xs text-ink-subtle mb-1">Notes</p>
                <p className="text-ink">{notes}</p>
              </div>
            )}
          </div>
        )}
      </Card>

      <Modal
        isOpen={showMeasurementForm}
        onClose={() => setShowMeasurementForm(false)}
        title="Take New Measurements"
        size="xl"
      >
        {selectedCustomer && (
          <MeasurementVersionForm
            customerId={selectedCustomer.id}
            nextVersion={(latestMeasurement?.versionNumber ?? 0) + 1}
            previousVersion={latestMeasurement}
            onSaved={(version) => {
              if (measurementFormRequestId !== customerLoadRequest.current) return;
              setMeasurements((current) => [...current, version].sort((a, b) => a.versionNumber - b.versionNumber));
              setSelectedMeasurement(version);
              setShowMeasurementForm(false);
            }}
            onCancel={() => setShowMeasurementForm(false)}
          />
        )}
      </Modal>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="secondary" onClick={() => step > 1 ? setStep(step - 1) : navigate('/orders')} icon={<ChevronLeft className="w-4 h-4" />}>
          {step === 1 ? 'Cancel' : 'Back'}
        </Button>
        {step < 8 ? (
          <Button onClick={() => setStep(step + 1)} disabled={!canNext()} iconRight={<ChevronRight className="w-4 h-4" />}>
            Next
          </Button>
        ) : (
          <Button onClick={handleSubmit} loading={isSubmitting} icon={<Check className="w-4 h-4" />}>
            Create Order
          </Button>
        )}
      </div>
    </div>
  );
};

export default NewOrderPage;
