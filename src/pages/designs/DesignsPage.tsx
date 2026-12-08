import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { Design, Customer } from '../../types';
import { Plus, Search, Image, Trash2, Download, Eye } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import Select from '../../components/ui/Select';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import EmptyState from '../../components/ui/EmptyState';
import LoadingState from '../../components/ui/LoadingState';
import AuthenticatedImage from '../../components/ui/AuthenticatedImage';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils';
import { GARMENT_CATEGORIES } from '../../utils';

const DesignsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const preCustomerId = searchParams.get('customerId');

  const [designs, setDesigns] = useState<Design[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [previewDesign, setPreviewDesign] = useState<Design | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Add design form state
  const [formData, setFormData] = useState({ customerId: preCustomerId || '', name: '', category: '', notes: '' });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [dRes, cRes] = await Promise.all([
        api.get('/designs', { params: { search: search || undefined, category: categoryFilter || undefined, customerId: preCustomerId || undefined } }),
        api.get('/customers', { params: { limit: 100 } }),
      ]);
      if (dRes.data.success) setDesigns(dRes.data.data);
      if (cRes.data.success) setCustomers(cRes.data.data);
    } catch { toast.error('Failed to load designs'); }
    finally { setIsLoading(false); }
  }, [search, categoryFilter, preCustomerId]);

  useEffect(() => {
    const t = setTimeout(fetchData, 300);
    return () => clearTimeout(t);
  }, [fetchData]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) { toast.error('Only JPG, PNG, WEBP allowed'); return; }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    if (!formData.customerId || !formData.name || !formData.category) {
      toast.error('Please fill all required fields');
      return;
    }
    setIsSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(formData).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('image', imageFile);
      await api.post('/designs', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Design added');
      setShowAdd(false);
      setFormData({ customerId: preCustomerId || '', name: '', category: '', notes: '' });
      setImageFile(null);
      setImagePreview('');
      fetchData();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed to save'); }
    finally { setIsSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/designs/${deleteId}`);
      toast.success('Design deleted');
      setDeleteId(null);
      fetchData();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed to delete'); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-xl font-bold text-ink">Design Library</h1>
          <p className="text-sm text-ink-muted">{designs.length} designs</p>
        </div>
        <Button onClick={() => setShowAdd(true)} icon={<Plus className="w-4 h-4" />}>Upload Design</Button>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="flex-1 min-w-48">
          <Input placeholder="Search designs..." icon={<Search className="w-4 h-4" />} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="form-select w-40" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="">All categories</option>
          {GARMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {isLoading ? <LoadingState /> : designs.length === 0 ? (
        <EmptyState
          icon={<Image className="w-6 h-6" />}
          title={search || categoryFilter ? 'No matching designs' : 'No design references on file'}
          description={search || categoryFilter ? 'Try another garment name or category.' : "Save a customer's reference photos and style notes here."}
          action={!search && !categoryFilter ? { label: 'Upload Design', onClick: () => setShowAdd(true) } : undefined}
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {designs.map((d) => (
            <Card key={d.id} padding="none" className="overflow-hidden">
              <div className="relative group h-40 bg-surface-raised cursor-pointer" onClick={() => setPreviewDesign(d)}>
                {d.imageUrl ? (
                  <AuthenticatedImage
                    src={d.imageUrl}
                    alt={d.name}
                    className="w-full h-full object-cover"
                    fallback={<div className="flex items-center justify-center h-full"><Image className="w-10 h-10 text-ink-subtle" /></div>}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full"><Image className="w-10 h-10 text-ink-subtle" /></div>
                )}
                <div className="absolute inset-0 bg-aubergine/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button className="p-2 rounded-full bg-surface/20 hover:bg-surface/30 text-blush" onClick={(e) => { e.stopPropagation(); setPreviewDesign(d); }}><Eye className="w-4 h-4" /></button>
                  <button className="p-2 rounded-full bg-surface/20 hover:bg-risk/80 text-blush" onClick={(e) => { e.stopPropagation(); setDeleteId(d.id); }}><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="p-3">
                <p className="text-sm font-medium text-ink truncate">{d.name}</p>
                <p className="text-xs text-ink-subtle">{d.category}</p>
                <p className="text-xs text-ink-subtle mt-0.5">{d.customer?.name}</p>
                <p className="text-xs text-ink-subtle mt-1">{formatDate(d.createdAt)}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add design modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Upload Design" size="md"
        footer={<>
          <Button variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Button>
          <Button onClick={handleSubmit} loading={isSubmitting}>Upload</Button>
        </>}>
        <div className="space-y-4">
          <div>
            <label className="form-label">Customer <span className="text-risk">*</span></label>
            <select className="form-select" value={formData.customerId} onChange={(e) => setFormData((p) => ({ ...p, customerId: e.target.value }))}>
              <option value="">Select customer</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <Input label="Design Name" placeholder="e.g. Red Silk Blouse" required value={formData.name} onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))} />
          <div>
            <label className="form-label">Category <span className="text-risk">*</span></label>
            <select className="form-select" value={formData.category} onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}>
              <option value="">Select category</option>
              {GARMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Image</label>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} className="block w-full text-sm text-ink-muted file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-surface-muted file:text-rose hover:file:bg-blush" />
            {imagePreview && <img src={imagePreview} alt="Preview" className="mt-3 h-40 rounded-xl object-cover" />}
          </div>
          <div>
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" rows={2} placeholder="Any design notes..." value={formData.notes} onChange={(e) => setFormData((p) => ({ ...p, notes: e.target.value }))} />
          </div>
        </div>
      </Modal>

      {/* Preview modal */}
      {previewDesign && (
        <Modal isOpen={!!previewDesign} onClose={() => setPreviewDesign(null)} title={previewDesign.name} size="lg">
          <div className="space-y-4">
            {previewDesign.imageUrl ? (
              <AuthenticatedImage
                src={previewDesign.imageUrl}
                alt={previewDesign.name}
                className="w-full max-h-96 object-contain rounded-xl"
                fallback={<div className="h-48 bg-surface-raised rounded-xl flex items-center justify-center"><Image className="w-12 h-12 text-ink-subtle" /></div>}
              />
            ) : (
              <div className="h-48 bg-surface-raised rounded-xl flex items-center justify-center"><Image className="w-12 h-12 text-ink-subtle" /></div>
            )}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-xs text-ink-subtle">Customer</p><p className="font-medium">{previewDesign.customer?.name}</p></div>
              <div><p className="text-xs text-ink-subtle">Category</p><p className="font-medium">{previewDesign.category}</p></div>
              <div><p className="text-xs text-ink-subtle">Uploaded</p><p className="font-medium">{formatDate(previewDesign.createdAt)}</p></div>
            </div>
            {previewDesign.notes && <p className="text-sm text-ink-light italic">"{previewDesign.notes}"</p>}
          </div>
        </Modal>
      )}

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Design" message="Are you sure you want to delete this design?" confirmLabel="Delete" />
    </div>
  );
};

export default DesignsPage;
