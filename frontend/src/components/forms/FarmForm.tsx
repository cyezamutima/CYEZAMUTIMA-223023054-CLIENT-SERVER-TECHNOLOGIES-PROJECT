import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { useToast } from '../../context/ToastContext';
import { apiPost, apiPut } from '../../lib/api';
import { queryKeys } from '../../lib/queries';
import type { Farm, FarmInput } from '../../lib/types';
import { errorMessage, numberOrNull, textOrNull } from '../../lib/utils';
import { Field, Input, Textarea } from '../ui/Field';

interface FarmFormProps {
  farm?: Farm | null;
  onSuccess: () => void;
}

export const FarmForm = ({ farm, onSuccess }: FarmFormProps) => {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [name, setName] = useState(farm?.name ?? '');
  const [location, setLocation] = useState(farm?.location ?? '');
  const [sizeHectares, setSizeHectares] = useState(
    farm?.sizeHectares != null ? String(farm.sizeHectares) : '',
  );
  const [soilType, setSoilType] = useState(farm?.soilType ?? '');
  const [climateZone, setClimateZone] = useState(farm?.climateZone ?? '');
  const [notes, setNotes] = useState(farm?.notes ?? '');

  const mutation = useMutation({
    mutationFn: (payload: FarmInput) =>
      farm ? apiPut<Farm>(`/farms/${farm.id}`, payload) : apiPost<Farm>('/farms', payload),
    onSuccess: () => {
      toast.success(farm ? 'Farm updated.' : 'Farm added to your workspace.');
      void queryClient.invalidateQueries({ queryKey: queryKeys.farms });
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      void queryClient.invalidateQueries({ queryKey: ['plantings'] });
      onSuccess();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutation.mutate({
      name,
      location: textOrNull(location),
      sizeHectares: numberOrNull(sizeHectares),
      soilType: textOrNull(soilType),
      climateZone: textOrNull(climateZone),
      notes: textOrNull(notes),
    });
  };

  return (
    <form id="farm-form" onSubmit={handleSubmit} className="form-grid">
      <Field label="Farm name" htmlFor="farm-name" required>
        <Input
          id="farm-name"
          placeholder="e.g. Lower Shamba"
          value={name}
          onChange={(event) => setName(event.target.value)}
          minLength={2}
          required
        />
      </Field>

      <Field label="Location" htmlFor="farm-location">
        <Input
          id="farm-location"
          placeholder="e.g. Kiambu, Kenya"
          value={location}
          onChange={(event) => setLocation(event.target.value)}
        />
      </Field>

      <Field label="Size (hectares)" htmlFor="farm-size">
        <Input
          id="farm-size"
          type="number"
          min="0"
          step="0.01"
          placeholder="e.g. 1.5"
          value={sizeHectares}
          onChange={(event) => setSizeHectares(event.target.value)}
        />
      </Field>

      <Field label="Soil type" htmlFor="farm-soil">
        <Input
          id="farm-soil"
          placeholder="e.g. Red volcanic loam"
          value={soilType}
          onChange={(event) => setSoilType(event.target.value)}
        />
      </Field>

      <Field label="Climate zone" htmlFor="farm-climate" className="span-2">
        <Input
          id="farm-climate"
          placeholder="e.g. Highland, 1,800 m elevation"
          value={climateZone}
          onChange={(event) => setClimateZone(event.target.value)}
        />
      </Field>

      <Field label="Notes" htmlFor="farm-notes" className="span-2">
        <Textarea
          id="farm-notes"
          placeholder="Water source, access, shade, neighbouring plots…"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
      </Field>
    </form>
  );
};
