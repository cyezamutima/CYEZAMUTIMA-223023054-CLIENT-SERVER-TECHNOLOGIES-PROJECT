import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { apiPost, apiPut } from '../../lib/api';
import { PLANTING_STATUSES } from '../../lib/constants';
import { queryKeys } from '../../lib/queries';
import type { Crop, Farm, Planting, PlantingInput, PlantingStatus } from '../../lib/types';
import {
  addDaysISO,
  errorMessage,
  numberOrNull,
  textOrNull,
  todayISO,
} from '../../lib/utils';
import { useToast } from '../../context/ToastContext';
import { Field, Input, Select, Textarea } from '../ui/Field';

interface PlantingFormProps {
  planting?: Planting | null;
  farms: Farm[];
  crops: Crop[];
  onSuccess: () => void;
}

export const PlantingForm = ({ planting, farms, crops, onSuccess }: PlantingFormProps) => {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [farmId, setFarmId] = useState(planting?.farmId ?? farms[0]?.id ?? '');
  const [cropId, setCropId] = useState(planting?.cropId ?? crops[0]?.id ?? '');
  const [label, setLabel] = useState(planting?.label ?? '');
  const [areaHectares, setAreaHectares] = useState(
    planting?.areaHectares != null ? String(planting.areaHectares) : '',
  );
  const [plantingDate, setPlantingDate] = useState(planting?.plantingDate ?? todayISO());
  const [expectedHarvestDate, setExpectedHarvestDate] = useState(
    planting?.expectedHarvestDate ?? '',
  );
  const [quantity, setQuantity] = useState(
    planting?.quantity != null ? String(planting.quantity) : '',
  );
  const [status, setStatus] = useState<PlantingStatus>(planting?.status ?? 'planned');
  const [notes, setNotes] = useState(planting?.notes ?? '');

  const selectedCrop = crops.find((crop) => crop.id === cropId);
  const autoHarvestDate =
    !expectedHarvestDate && selectedCrop ? addDaysISO(plantingDate, selectedCrop.daysToMaturity) : null;

  const mutation = useMutation({
    mutationFn: (payload: PlantingInput) =>
      planting
        ? apiPut<Planting>(`/plantings/${planting.id}`, payload)
        : apiPost<Planting>('/plantings', payload),
    onSuccess: (_result, payload) => {
      toast.success(planting ? 'Planting updated.' : 'Crop planned. Your calendar is up to date!');
      void queryClient.invalidateQueries({ queryKey: queryKeys.plantings() });
      void queryClient.invalidateQueries({ queryKey: ['plantings'] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      void queryClient.invalidateQueries({ queryKey: ['calendar'] });
      if (payload.expectedHarvestDate === null) {
        void queryClient.invalidateQueries({ queryKey: ['calendar'] });
      }
      onSuccess();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!farmId || !cropId) {
      toast.error('Add a farm and a crop to the library first.');
      return;
    }
    mutation.mutate({
      farmId,
      cropId,
      plantingDate,
      label: textOrNull(label),
      areaHectares: numberOrNull(areaHectares),
      expectedHarvestDate: textOrNull(expectedHarvestDate),
      quantity: numberOrNull(quantity),
      status,
      notes: textOrNull(notes),
    });
  };

  return (
    <form id="planting-form" onSubmit={handleSubmit} className="form-grid">
      <Field label="Farm" htmlFor="planting-farm" required>
        <Select id="planting-farm" value={farmId} onChange={(event) => setFarmId(event.target.value)} required>
          <option value="">Choose a farm</option>
          {farms.map((farm) => (
            <option key={farm.id} value={farm.id}>
              {farm.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Crop" htmlFor="planting-crop" required>
        <Select
          id="planting-crop"
          value={cropId}
          onChange={(event) => {
            setCropId(event.target.value);
            setExpectedHarvestDate('');
          }}
          required
        >
          <option value="">Choose a crop</option>
          {crops.map((crop) => (
            <option key={crop.id} value={crop.id}>
              {crop.name}
              {crop.variety ? ` · ${crop.variety}` : ''}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Label" htmlFor="planting-label" hint="Optional name for this bed or block.">
        <Input
          id="planting-label"
          placeholder="e.g. North plot, row 2"
          value={label}
          onChange={(event) => setLabel(event.target.value)}
        />
      </Field>

      <Field label="Status" htmlFor="planting-status" required>
        <Select
          id="planting-status"
          value={status}
          onChange={(event) => setStatus(event.target.value as PlantingStatus)}
          required
        >
          {PLANTING_STATUSES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Planting date" htmlFor="planting-date" required>
        <Input
          id="planting-date"
          type="date"
          value={plantingDate}
          onChange={(event) => setPlantingDate(event.target.value)}
          required
        />
      </Field>

      <Field
        label="Expected harvest"
        htmlFor="planting-harvest"
        hint={autoHarvestDate ? `Auto: ${autoHarvestDate} based on crop maturity` : 'Leave blank to auto-calculate.'}
      >
        <Input
          id="planting-harvest"
          type="date"
          value={expectedHarvestDate}
          onChange={(event) => setExpectedHarvestDate(event.target.value)}
        />
      </Field>

      <Field label="Area (hectares)" htmlFor="planting-area">
        <Input
          id="planting-area"
          type="number"
          min="0"
          step="0.01"
          placeholder="e.g. 0.25"
          value={areaHectares}
          onChange={(event) => setAreaHectares(event.target.value)}
        />
      </Field>

      <Field label="Quantity planted" htmlFor="planting-quantity">
        <Input
          id="planting-quantity"
          type="number"
          min="0"
          step="1"
          placeholder="Seeds, seedlings or kg"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
        />
      </Field>

      <Field label="Notes" htmlFor="planting-notes" className="span-2">
        <Textarea
          id="planting-notes"
          placeholder="Anything worth remembering about this planting…"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
      </Field>
    </form>
  );
};
