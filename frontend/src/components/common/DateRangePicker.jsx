import Input from './Input';

export default function DateRangePicker({ from, to, onChange, className = '' }) {
  return (
    <div className={`flex flex-wrap items-end gap-3 ${className}`}>
      <Input
        type="date"
        label="From"
        value={from || ''}
        onChange={(e) => onChange({ from: e.target.value, to })}
        wrapperClass="min-w-[150px]"
      />
      <Input
        type="date"
        label="To"
        value={to || ''}
        onChange={(e) => onChange({ from, to: e.target.value })}
        wrapperClass="min-w-[150px]"
      />
    </div>
  );
}
