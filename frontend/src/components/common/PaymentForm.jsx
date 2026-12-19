import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { paymentSchema } from '../../services/validators';
import { PAYMENT_METHODS, PAYMENT_TYPES } from '../../services/constants';
import { formatINR, toPaise } from '../../services/format';
import Input from './Input';
import Select from './Select';
import Button from './Button';

export default function PaymentForm({ learners = [], defaultLearnerId, onSubmit, onCancel, loading = false }) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      learner_id: defaultLearnerId || learners[0]?.id || '',
      amount_rupees: '',
      payment_method: 'UPI',
      payment_type: 'course_fee',
      payment_date: new Date().toISOString().slice(0, 10),
      reference_no: '',
    },
  });

  const learnerId = watch('learner_id');
  const method = watch('payment_method');
  const selectedLearner = learners.find((l) => Number(l.id) === Number(learnerId));

  const submitForm = (vals) => {
    onSubmit({
      learner_id: Number(vals.learner_id),
      amount: toPaise(vals.amount_rupees),
      payment_method: vals.payment_method,
      payment_type: vals.payment_type,
      payment_date: vals.payment_date,
      reference_no: vals.reference_no,
    });
  };

  return (
    <form onSubmit={handleSubmit(submitForm)} className="space-y-4">
      <Select
        label="Learner"
        required
        error={errors.learner_id?.message}
        options={learners.map((l) => ({
          value: l.id,
          label: `${l.name} (${l.phone})`,
        }))}
        {...register('learner_id')}
      />

      {selectedLearner && (
        <div className="rounded-md border-2 border-ink bg-primary/25 px-3.5 py-2 text-xs font-bold flex items-center justify-between">
          <span>Outstanding Balance Hint:</span>
          <span className="font-mono text-sm">
            {formatINR(selectedLearner.balance || 0)}
          </span>
        </div>
      )}

      <div>
        <span className="block text-sm font-bold mb-1.5">Payment Method</span>
        <div className="grid grid-cols-3 gap-2">
          {PAYMENT_METHODS.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setValue('payment_method', m.key)}
              className={`min-h-[44px] rounded-full border text-sm font-semibold cursor-pointer transition-all ${
                method === m.key
                  ? 'bg-primary border-primary text-white shadow-[0_6px_14px_-4px_rgba(15,118,110,0.3)]'
                  : 'bg-white border-ink/15 text-ink'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Amount (₹)"
          type="number"
          step="1"
          placeholder="e.g. 5000"
          required
          error={errors.amount_rupees?.message}
          {...register('amount_rupees')}
        />
        <Select
          label="Payment Type"
          options={PAYMENT_TYPES.map((t) => ({ value: t.key, label: t.label }))}
          {...register('payment_type')}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Date" type="date" required error={errors.payment_date?.message} {...register('payment_date')} />
        <Input label="Reference / Txn No." placeholder="UPI-4091..." {...register('reference_no')} />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && <Button variant="secondary" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" variant="accent" loading={loading}>
          Record Payment
        </Button>
      </div>
    </form>
  );
}
