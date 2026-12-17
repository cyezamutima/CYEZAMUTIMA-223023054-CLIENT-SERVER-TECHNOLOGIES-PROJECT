import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { useToast } from '../../context/ToastContext';
import { apiPost, apiPut } from '../../lib/api';
import { TASK_PRIORITIES, TASK_TYPES } from '../../lib/constants';
import { queryKeys } from '../../lib/queries';
import type { Planting, Task, TaskInput, TaskPriority, TaskStatus, TaskType } from '../../lib/types';
import { errorMessage, textOrNull, todayISO } from '../../lib/utils';
import { Field, Input, Select, Textarea } from '../ui/Field';

interface TaskFormProps {
  task?: Task | null;
  plantings: Planting[];
  onSuccess: () => void;
}

export const TaskForm = ({ task, plantings, onSuccess }: TaskFormProps) => {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState(task?.title ?? '');
  const [type, setType] = useState<TaskType>(task?.type ?? 'watering');
  const [dueDate, setDueDate] = useState(task?.dueDate ?? todayISO());
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'medium');
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? 'pending');
  const [plantingId, setPlantingId] = useState(task?.plantingId ?? '');
  const [notes, setNotes] = useState(task?.notes ?? '');

  const mutation = useMutation({
    mutationFn: (payload: TaskInput) =>
      task ? apiPut<Task>(`/tasks/${task.id}`, payload) : apiPost<Task>('/tasks', payload),
    onSuccess: () => {
      toast.success(task ? 'Task updated.' : 'Task added to your list.');
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
      void queryClient.invalidateQueries({ queryKey: ['calendar'] });
      onSuccess();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutation.mutate({
      title,
      type,
      dueDate,
      priority,
      status,
      plantingId: plantingId || null,
      notes: textOrNull(notes),
    });
  };

  return (
    <form id="task-form" onSubmit={handleSubmit} className="form-grid">
      <Field label="Task title" htmlFor="task-title" className="span-2" required>
        <Input
          id="task-title"
          placeholder="e.g. Water the tomato beds"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          minLength={2}
          required
        />
      </Field>

      <Field label="Task type" htmlFor="task-type" required>
        <Select id="task-type" value={type} onChange={(event) => setType(event.target.value as TaskType)} required>
          {TASK_TYPES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Linked planting" htmlFor="task-planting" hint="Optional — leave blank for a general task.">
        <Select
          id="task-planting"
          value={plantingId}
          onChange={(event) => setPlantingId(event.target.value)}
        >
          <option value="">General farm task</option>
          {plantings.map((planting) => (
            <option key={planting.id} value={planting.id}>
              {planting.cropName} · {planting.label ?? planting.farmName}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Due date" htmlFor="task-due" required>
        <Input
          id="task-due"
          type="date"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
          required
        />
      </Field>

      <Field label="Priority" htmlFor="task-priority" required>
        <Select
          id="task-priority"
          value={priority}
          onChange={(event) => setPriority(event.target.value as TaskPriority)}
          required
        >
          {TASK_PRIORITIES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Status" htmlFor="task-status" required>
        <Select id="task-status" value={status} onChange={(event) => setStatus(event.target.value as TaskStatus)} required>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="skipped">Skipped</option>
        </Select>
      </Field>

      <Field label="Notes" htmlFor="task-notes" className="span-2">
        <Textarea
          id="task-notes"
          placeholder="Any details that make this task easier to finish…"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
      </Field>
    </form>
  );
};
