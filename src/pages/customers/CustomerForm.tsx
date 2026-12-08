import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../../services/api';
import { Customer } from '../../types';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import toast from 'react-hot-toast';

const schema = z.object({
  name: z.string().trim().min(2, 'Name is required'),
  phone: z.string().trim().min(10, 'Enter a valid phone number'),
  email: z.string().email('Enter valid email').optional().or(z.literal('')),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional().or(z.literal('')),
  dateOfBirth: z.string().optional(),
  address: z.string().optional(),
  preferredContact: z.string().optional(),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  customer?: Customer | null;
  onSaved: () => void;
  onCancel: () => void;
}

const CustomerForm: React.FC<Props> = ({ customer, onSaved, onCancel }) => {
  const isEdit = !!customer;
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      gender: '',
      dateOfBirth: '',
      address: '',
      preferredContact: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (customer) {
      reset({
        name: customer.name,
        phone: customer.phone,
        email: customer.email || '',
        gender: customer.gender,
        dateOfBirth: customer.dateOfBirth ? customer.dateOfBirth.split('T')[0] : '',
        address: customer.address || '',
        preferredContact: customer.preferredContact || '',
        notes: customer.notes || '',
      });
    }
  }, [customer, reset]);

  const onSubmit = async (data: FormData) => {
    try {
      if (isEdit) {
        await api.put(`/customers/${customer!.id}`, data);
        toast.success('Customer updated');
      } else {
        await api.post('/customers', data);
        toast.success('Customer created');
      }
      onSaved();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to save customer');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Full Name" placeholder="Priya Sharma" error={errors.name?.message} required {...register('name')} />
        <Input label="Phone" placeholder="+91 98765 43210" error={errors.phone?.message} required {...register('phone')} />
        <Input label="Email" type="email" placeholder="priya@example.com" error={errors.email?.message} {...register('email')} />
        <Select
          label="Gender"
          options={[{ value: 'FEMALE', label: 'Female' }, { value: 'MALE', label: 'Male' }, { value: 'OTHER', label: 'Other' }]}
          placeholder="Select gender"
          {...register('gender')}
        />
        <Input label="Date of Birth" type="date" error={errors.dateOfBirth?.message} {...register('dateOfBirth')} />
        <Select
          label="Preferred Contact"
          options={[{ value: 'phone', label: 'Phone' }, { value: 'whatsapp', label: 'WhatsApp' }, { value: 'email', label: 'Email' }]}
          placeholder="Select method"
          {...register('preferredContact')}
        />
      </div>
      <div>
        <label className="form-label">Address</label>
        <textarea className="form-textarea" rows={2} placeholder="Street, City, State" {...register('address')} />
      </div>
      <div>
        <label className="form-label">Notes</label>
        <textarea className="form-textarea" rows={2} placeholder="Any special notes about this customer..." {...register('notes')} />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{isEdit ? 'Update Customer' : 'Add Customer'}</Button>
      </div>
    </form>
  );
};

export default CustomerForm;
