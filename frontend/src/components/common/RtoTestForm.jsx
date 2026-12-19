import { useState, useEffect } from 'react';
import { AlertCircle } from 'lucide-react';
import { getLlStatus } from '../../services/rules';
import Input from './Input';
import Select from './Select';
import Button from './Button';

export default function RtoTestForm({
  learner,
  licence,
  vehicles = [],
  defaultVehicleId,
  onSubmit,
  onCancel,
  loading = false,
}) {
  const [testType, setTestType] = useState(licence?.ll_issue_date ? 'dl' : 'll');
  const [testDate, setTestDate] = useState(new Date().toISOString().slice(0, 10));
  const [rtoOffice, setRtoOffice] = useState('Sangamwadi RTO, Pune');
  const [vehicleId, setVehicleId] = useState(defaultVehicleId || vehicles[0]?.id || '');

  useEffect(() => {
    if (defaultVehicleId && !vehicleId) {
      setVehicleId(defaultVehicleId);
    }
  }, [defaultVehicleId, vehicleId]);

  const llStatus = getLlStatus(licence, testDate);
  const isDlBlocked = testType === 'dl' && !llStatus.canBookDlTest;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (isDlBlocked) return;
        onSubmit({
          learner_id: learner.id,
          test_type: testType,
          test_date: testDate,
          rto_office: rtoOffice,
          vehicle_id: testType === 'dl' ? Number(vehicleId) : null,
        });
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Test Type"
          value={testType}
          onChange={(e) => setTestType(e.target.value)}
          options={[
            { value: 'll', label: "Learner's Licence (LL) Test" },
            { value: 'dl', label: 'Permanent Driving Licence (DL) Test' },
          ]}
        />
        <Input
          label="Test Date"
          type="date"
          required
          value={testDate}
          onChange={(e) => setTestDate(e.target.value)}
        />
      </div>

      {isDlBlocked && (
        <div className="flex items-start gap-2 rounded-md border-[2.5px] border-ink bg-danger/15 p-3 text-xs font-bold text-danger">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{llStatus.blockReason}</span>
        </div>
      )}

      <Select
        label="Pune RTO Office"
        value={rtoOffice}
        onChange={(e) => setRtoOffice(e.target.value)}
        options={[
          { value: 'Sangamwadi RTO, Pune', label: 'Sangamwadi RTO, Pune (MH12)' },
          { value: 'Alandi Road RTO, Pune', label: 'Alandi Road RTO, Pune (MH12)' },
          { value: 'Pimpri-Chinchwad RTO', label: 'Pimpri-Chinchwad RTO (MH14)' },
        ]}
      />

      {testType === 'dl' && (
        <Select
          label="Test-Day Vehicle (defaults to most used)"
          value={vehicleId}
          onChange={(e) => setVehicleId(Number(e.target.value))}
          options={vehicles
            .filter((v) => v.status === 'available')
            .map((v) => ({
              value: v.id,
              label: `${v.vehicle_number} — ${v.model}${Number(v.id) === Number(defaultVehicleId) ? ' (Most used)' : ''}`,
            }))}
        />
      )}

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && <Button variant="secondary" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" variant="primary" disabled={isDlBlocked} loading={loading}>
          Book RTO Test
        </Button>
      </div>
    </form>
  );
}
