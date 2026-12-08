import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import { InventoryItem } from '../../types';
import { Plus, Search, Package, AlertTriangle, Edit2, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import LoadingState from '../../components/ui/LoadingState';
import EmptyState from '../../components/ui/EmptyState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import toast from 'react-hot-toast';
import { formatDate, formatCurrency } from '../../utils';

const CATEGORIES = ['Fabric', 'Thread', 'Buttons', 'Zippers', 'Lining', 'Accessories', 'Other'];

const InventoryPage: React.FC = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [showLowStock, setShowLowStock] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<InventoryItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [stockModal, setStockModal] = useState<{ item: InventoryItem; type: 'IN' | 'OUT' } | null>(null);

  const fetchItems = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/inventory', { params: { search: search || undefined, category: category || undefined, lowStock: showLowStock || undefined } });
      if (res.data.success) setItems(res.data.data);
    } catch { toast.error('Failed to load inventory'); }
    finally { setIsLoading(false); }
  }, [search, category, showLowStock]);

  useEffect(() => {
    const t = setTimeout(fetchItems, 300);
    return () => clearTimeout(t);
  }, [fetchItems]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/inventory/${deleteId}`);
      toast.success('Item deleted');
      setDeleteId(null);
      fetchItems();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed'); }
  };

  const handleStockUpdate = async (type: 'IN' | 'OUT', quantity: number, notes: string) => {
    if (!stockModal) return;
    try {
      await api.post(`/inventory/${stockModal.item.id}/transaction`, { type, quantity, notes });
      toast.success(`Stock ${type === 'IN' ? 'added' : 'removed'}`);
      setStockModal(null);
      fetchItems();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed'); }
  };

  const lowStockCount = items.filter((i) => i.isLowStock).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-xl font-bold text-ink">Inventory</h1>
          <p className="text-sm text-ink-muted">{items.length} items tracked{lowStockCount > 0 && ` · ${lowStockCount} low stock`}</p>
        </div>
        <Button onClick={() => { setEditItem(null); setShowForm(true); }} icon={<Plus className="w-4 h-4" />}>Add Item</Button>
      </div>

      {lowStockCount > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-blush border border-pink-soft">
          <AlertTriangle className="w-5 h-5 text-risk flex-shrink-0" />
          <p className="text-sm text-risk">
            <strong>{lowStockCount} item{lowStockCount !== 1 ? 's are' : ' is'} below minimum stock level.</strong> Review and restock soon.
          </p>
          <button onClick={() => setShowLowStock(!showLowStock)} className="ml-auto text-xs text-risk font-medium underline">
            {showLowStock ? 'Show all' : 'Show low stock'}
          </button>
        </div>
      )}

      <div className="flex gap-3 flex-wrap">
        <div className="flex-1 min-w-48">
          <Input placeholder="Search items..." icon={<Search className="w-4 h-4" />} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="form-select w-40" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {isLoading ? <LoadingState /> : items.length === 0 ? (
        <EmptyState icon={<Package className="w-6 h-6" />} title="No inventory items" description="Track fabrics, threads, buttons, and other materials." action={{ label: 'Add Item', onClick: () => setShowForm(true) }} />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block table-wrapper">
            <table className="data-table">
              <thead><tr>
                <th>Item</th><th>Category</th><th>Quantity</th>
                <th>Min. Stock</th><th>Unit Cost</th><th>Status</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <p className="font-medium text-ink">{item.name}</p>
                      {item.supplier && <p className="text-xs text-ink-subtle">{item.supplier}</p>}
                    </td>
                    <td>{item.category}</td>
                    <td>
                      <span className={`font-semibold ${item.isLowStock ? 'text-risk' : 'text-ink'}`}>
                        {item.quantity} {item.unit}
                      </span>
                    </td>
                    <td>{item.minimumStock} {item.unit}</td>
                    <td>{item.costPerUnit ? formatCurrency(item.costPerUnit) : '–'}</td>
                    <td>
                      {item.isLowStock ? (
                        <span className="status-label risk-high">Low Stock</span>
                      ) : (
                        <span className="status-label status-ready">In Stock</span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button onClick={() => setStockModal({ item, type: 'IN' })} className="p-1.5 rounded-lg hover:bg-blush text-ink-muted hover:text-success" title="Add stock"><ArrowUp className="w-4 h-4" /></button>
                        <button onClick={() => setStockModal({ item, type: 'OUT' })} className="p-1.5 rounded-lg hover:bg-blush text-ink-muted hover:text-risk" title="Remove stock"><ArrowDown className="w-4 h-4" /></button>
                        <button onClick={() => { setEditItem(item); setShowForm(true); }} className="p-1.5 rounded-lg hover:bg-surface-raised text-ink-muted hover:text-rose"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded-lg hover:bg-blush text-ink-muted hover:text-risk"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {items.map((item) => (
              <Card key={item.id} padding="md">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-ink">{item.name}</p>
                    <p className="text-xs text-ink-muted">{item.category}{item.supplier ? ` · ${item.supplier}` : ''}</p>
                  </div>
                  <span className={`status-label ${item.isLowStock ? 'risk-high' : 'status-ready'}`}>
                    {item.isLowStock ? 'Low Stock' : 'In Stock'}
                  </span>
                </div>
                <div className="flex justify-between mt-3">
                  <div>
                    <p className="text-xs text-ink-subtle">Current Stock</p>
                    <p className={`font-bold ${item.isLowStock ? 'text-risk' : 'text-ink'}`}>{item.quantity} {item.unit}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setStockModal({ item, type: 'IN' })} className="btn-secondary btn btn-sm"><ArrowUp className="w-3.5 h-3.5" /></button>
                    <button onClick={() => setStockModal({ item, type: 'OUT' })} className="btn-secondary btn btn-sm"><ArrowDown className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Add/Edit modal */}
      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setEditItem(null); }} title={editItem ? 'Edit Item' : 'Add Inventory Item'} size="md">
        <InventoryForm item={editItem} onSaved={() => { setShowForm(false); setEditItem(null); fetchItems(); }} onCancel={() => { setShowForm(false); setEditItem(null); }} />
      </Modal>

      {/* Stock update modal */}
      {stockModal && (
        <Modal isOpen={!!stockModal} onClose={() => setStockModal(null)} title={`${stockModal.type === 'IN' ? 'Add' : 'Remove'} Stock — ${stockModal.item.name}`} size="sm">
          <StockUpdateForm type={stockModal.type} onSubmit={handleStockUpdate} onCancel={() => setStockModal(null)} />
        </Modal>
      )}

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Item" message="Are you sure you want to delete this inventory item?" confirmLabel="Delete" />
    </div>
  );
};

const InventoryForm: React.FC<{ item: InventoryItem | null; onSaved: () => void; onCancel: () => void }> = ({ item, onSaved, onCancel }) => {
  const [form, setForm] = useState({
    name: item?.name || '',
    category: item?.category || '',
    quantity: item?.quantity || 0,
    unit: item?.unit || 'meters',
    minimumStock: item?.minimumStock || 5,
    costPerUnit: item?.costPerUnit || '',
    supplier: item?.supplier || '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!form.name || !form.category) { toast.error('Name and category required'); return; }
    setIsSubmitting(true);
    try {
      if (item) {
        await api.put(`/inventory/${item.id}`, form);
        toast.success('Item updated');
      } else {
        await api.post('/inventory', form);
        toast.success('Item added');
      }
      onSaved();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed'); }
    finally { setIsSubmitting(false); }
  };

  return (
    <div className="space-y-4">
      <Input label="Item Name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
      <div>
        <label className="form-label">Category <span className="text-risk">*</span></label>
        <select className="form-select" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}>
          <option value="">Select category</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Quantity" type="number" min="0" value={form.quantity} onChange={(e) => setForm((p) => ({ ...p, quantity: Number(e.target.value) }))} />
        <div>
          <label className="form-label">Unit</label>
          <select className="form-select" value={form.unit} onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))}>
            {['meters', 'yards', 'kg', 'grams', 'pieces', 'rolls', 'spools'].map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
        <Input label="Minimum Stock" type="number" min="0" value={form.minimumStock} onChange={(e) => setForm((p) => ({ ...p, minimumStock: Number(e.target.value) }))} />
        <Input label="Cost per Unit (₹)" type="number" min="0" value={form.costPerUnit} onChange={(e) => setForm((p) => ({ ...p, costPerUnit: e.target.value }))} />
      </div>
      <Input label="Supplier" placeholder="Supplier name" value={form.supplier} onChange={(e) => setForm((p) => ({ ...p, supplier: e.target.value }))} />
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleSubmit} loading={isSubmitting}>{item ? 'Update' : 'Add'}</Button>
      </div>
    </div>
  );
};

const StockUpdateForm: React.FC<{ type: 'IN' | 'OUT'; onSubmit: (type: 'IN' | 'OUT', qty: number, notes: string) => void; onCancel: () => void }> = ({ type, onSubmit, onCancel }) => {
  const [qty, setQty] = useState<number | ''>(1);
  const [notes, setNotes] = useState('');
  return (
    <div className="space-y-4">
      <Input label={`Quantity to ${type === 'IN' ? 'Add' : 'Remove'}`} type="number" min="1" value={qty} onChange={(e) => setQty(Number(e.target.value) || '')} required />
      <div>
        <label className="form-label">Notes</label>
        <input className="form-input" placeholder="Optional reason..." value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button variant={type === 'OUT' ? 'danger' : 'primary'} onClick={() => onSubmit(type, Number(qty), notes)} disabled={!qty || Number(qty) < 1}>
          {type === 'IN' ? 'Add Stock' : 'Remove Stock'}
        </Button>
      </div>
    </div>
  );
};

export default InventoryPage;
