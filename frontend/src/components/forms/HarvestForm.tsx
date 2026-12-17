import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { useToast } from '../../context/ToastContext';
import { apiPost, apiPut } from '../../lib/api';
import { QUALITY_LABELS } from '../../lib/constants';
import { queryKeys } from '../../lib/queries';
import type { Harvest, HarvestInput, Planting } from '../../lib/types';
import { errorMessage, numberOrNull, textOrNull, todayISO } from '../../lib/utils';
import { Field, Input, Select, Textarea } from '../ui/Field';

interface HarvestFormProps {
  harvest?: Harvest | null;
  plantings: Planting[];
  onSuccess: () => void;
}

export const HarvestForm = ({ harvest, plantings, onSuccess }: HarvestFormProps) => {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [plantingId, setPlantingId] = useState(harvest?.plantingId ?? plantings[0]?.id ?? '');
  const [harvestDate, setHarvestDate] = useState(harvest?.harvestDate ?? todayISO());
  const [quantity, setQuantity] = useState(harvest ? String(harvest.quantity) : '');
  const [unit, setUnit] = useState(harvest?.unit ?? 'kg');
  const [quality, setQuality] = useState<HarvestInput['quality']>(harvest?.quality ?? 'A');
  const [notes, setNotes] = useState(harvest?.notes ?? '');

  const mutation = useMutation({
    mutationFn: (payload: HarvestInput) =>
      harvest
        ? apiPut<Harvest>(`/harvests/${harvest.id}`, payload)
        : apiPost<Harvest>('/harvests', payload),
    onSuccess: () => {
      toast.success(harvest ? 'Harvest record updated.' : 'Harvest recorded. Well done!');
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      void queryClient.invalidateQueries({ queryKey: ['harvests'] });
      void queryClient.invalidateQueries({ queryKey: ['calendar'] });
      onSuccess();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedQuantity = numberOrNull(quantity);
    if (!plantingId) {
      toast.error('Add a planting before recording a harvest.');
      return;
    }
    if (parsedQuantity === null || parsedQuantity <= 0) {
      toast.error('Enter a quantity greater than zero.');
      return;
    }
    mutation.mutate({
      plantingId,
      harvestDate,
      quantity: parsedQuantity,
      unit,
      quality,
      notes: textOrNull(notes),
    });
  };

  return (
    <form id="harvest-form" onSubmit={handleSubmit} className="form-grid">
      <Field label="Planting" htmlFor="harvest-planting" className="span-2" required>
        <Select
          id="harvest-planting"
          value={plantingId}
          onChange={(event) => setPlantingId(event.target.value)}
          required
        >
          <option value="">Choose a planting</option>
          {plantings.map((planting) => (
            <option key={planting.id} value={planting.id}>
              {planting.cropName} · {planting.farmName}
              {planting.label ? ` · ${planting.label}` : ''}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Harvest date" htmlFor="harvest-date" required>
        <Input
          id="harvest-date"
          type="date"
          value={harvestDate}
          onChange={(event) => setHarvestDate(event.target.value)}
          required
        />
      </Field>

      <Field label="Quality grade" htmlFor="harvest-quality" required>
        <Select
          id="harvest-quality"
          value={quality}
          onChange={(event) => setQuality(event.target.value as HarvestInput['quality'])}
          required
        >
          {Object.entries(QUALITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Quantity" htmlFor="harvest-quantity" required>
        <Input
          id="harvest-quantity"
          type="number"
          min="0.01"
          step="0.01"
          placeholder="e.g. 24.5"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          required
        />
      </Field>

      <Field label="Unit" htmlFor="harvest-unit" required>
        <Input
          id="harvest-unit"
          placeholder="kg, crates, bunches…"
          value={unit}
          onChange={(event) => setUnit(event.target.value)}
          maxLength={20}
          required
        />
      </Field>

      <Field label="Notes" htmlFor="harvest-notes" className="span-2">
        <Textarea
          id="harvest-notes"
          placeholder="Market, quality notes, anything to remember…"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
      </Field>
    </form>
  );
};
