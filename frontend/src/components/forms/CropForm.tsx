import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { useToast } from '../../context/ToastContext';
import { apiPost, apiPut } from '../../lib/api';
import type { Crop, CropInput } from '../../lib/types';
import { errorMessage, numberOrNull, textOrNull } from '../../lib/utils';
import { Field, Input, Textarea } from '../ui/Field';

interface CropFormProps {
  crop?: Crop | null;
  categories: string[];
  seasons: string[];
  onSuccess: () => void;
}

export const CropForm = ({ crop, categories, seasons, onSuccess }: CropFormProps) => {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [name, setName] = useState(crop?.name ?? '');
  const [variety, setVariety] = useState(crop?.variety ?? '');
  const [category, setCategory] = useState(crop?.category ?? '');
  const [season, setSeason] = useState(crop?.season ?? '');
  const [daysToMaturity, setDaysToMaturity] = useState(
    crop ? String(crop.daysToMaturity) : '',
  );
  const [plantingMethod, setPlantingMethod] = useState(crop?.plantingMethod ?? '');
  const [spacing, setSpacing] = useState(crop?.spacing ?? '');
  const [sunRequirement, setSunRequirement] = useState(crop?.sunRequirement ?? '');
  const [waterRequirement, setWaterRequirement] = useState(crop?.waterRequirement ?? '');
  const [description, setDescription] = useState(crop?.description ?? '');
  const [imageUrl, setImageUrl] = useState(crop?.imageUrl ?? '');

  const mutation = useMutation({
    mutationFn: (payload: CropInput) =>
      crop ? apiPut<Crop>(`/crops/${crop.id}`, payload) : apiPost<Crop>('/crops', payload),
    onSuccess: () => {
      toast.success(crop ? 'Crop updated.' : 'Crop added to the library.');
      void queryClient.invalidateQueries({ queryKey: ['crops'] });
      void queryClient.invalidateQueries({ queryKey: ['plantings'] });
      onSuccess();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const days = numberOrNull(daysToMaturity);
    if (days === null || days < 1 || !Number.isInteger(days)) {
      toast.error('Days to maturity must be a whole number of at least 1.');
      return;
    }
    mutation.mutate({
      name,
      variety: textOrNull(variety),
      category,
      season: textOrNull(season),
      daysToMaturity: days,
      plantingMethod: textOrNull(plantingMethod),
      spacing: textOrNull(spacing),
      sunRequirement: textOrNull(sunRequirement),
      waterRequirement: textOrNull(waterRequirement),
      description: textOrNull(description),
      imageUrl: textOrNull(imageUrl),
    });
  };

  return (
    <form id="crop-form" onSubmit={handleSubmit} className="form-grid">
      <Field label="Crop name" htmlFor="crop-name" required>
        <Input id="crop-name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} required />
      </Field>
      <Field label="Variety" htmlFor="crop-variety">
        <Input
          id="crop-variety"
          placeholder="e.g. Cherokee Purple"
          value={variety}
          onChange={(event) => setVariety(event.target.value)}
        />
      </Field>
      <Field label="Category" htmlFor="crop-category" required>
        <Input
          id="crop-category"
          list="crop-categories"
          placeholder="e.g. Vegetable"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          minLength={2}
          required
        />
        <datalist id="crop-categories">
          {categories.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
      </Field>
      <Field label="Season" htmlFor="crop-season">
        <Input
          id="crop-season"
          list="crop-seasons"
          placeholder="e.g. Long rains"
          value={season}
          onChange={(event) => setSeason(event.target.value)}
        />
        <datalist id="crop-seasons">
          {seasons.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
      </Field>
      <Field
        label="Days to maturity"
        htmlFor="crop-days"
        hint="Used to estimate harvest dates automatically."
        required
      >
        <Input
          id="crop-days"
          type="number"
          min="1"
          step="1"
          value={daysToMaturity}
          onChange={(event) => setDaysToMaturity(event.target.value)}
          required
        />
      </Field>
      <Field label="Planting method" htmlFor="crop-method">
        <Input
          id="crop-method"
          placeholder="e.g. Direct sow / transplant"
          value={plantingMethod}
          onChange={(event) => setPlantingMethod(event.target.value)}
        />
      </Field>
      <Field label="Spacing" htmlFor="crop-spacing">
        <Input
          id="crop-spacing"
          placeholder="e.g. 30 cm × 45 cm"
          value={spacing}
          onChange={(event) => setSpacing(event.target.value)}
        />
      </Field>
      <Field label="Sun requirement" htmlFor="crop-sun">
        <Input
          id="crop-sun"
          placeholder="e.g. Full sun"
          value={sunRequirement}
          onChange={(event) => setSunRequirement(event.target.value)}
        />
      </Field>
      <Field label="Water requirement" htmlFor="crop-water">
        <Input
          id="crop-water"
          placeholder="e.g. Moderate, keep soil moist"
          value={waterRequirement}
          onChange={(event) => setWaterRequirement(event.target.value)}
        />
      </Field>
      <Field label="Image URL" htmlFor="crop-image">
        <Input
          id="crop-image"
          type="url"
          placeholder="https://…"
          value={imageUrl}
          onChange={(event) => setImageUrl(event.target.value)}
        />
      </Field>
      <Field label="Description" htmlFor="crop-description" className="span-2">
        <Textarea
          id="crop-description"
          placeholder="Growing notes, common pests, storage tips…"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </Field>
    </form>
  );
};
