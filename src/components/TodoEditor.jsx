import { useId, useState } from 'react';
import Button from './Button';

export default function TodoEditor({ text, onSave, onCancel }) {
  const [draft, setDraft] = useState(text);
  const errorId = useId();
  const isBlank = !draft.trim();

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!isBlank) onSave(draft);
  };

  return (
    <form
      className="flex flex-wrap justify-end gap-2"
      onSubmit={handleSubmit}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onCancel();
      }}
    >
      <input
        type="text"
        // Opening the editor is the user's own action, so focus belongs here.
        autoFocus
        autoComplete="off"
        aria-label={`Edit task: ${text}`}
        aria-invalid={isBlank}
        aria-describedby={isBlank ? errorId : undefined}
        className="min-h-11 min-w-0 flex-1 basis-40 rounded border border-field-border bg-field px-3"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
      />
      <div className="flex gap-2">
        <Button type="submit" variant="primary">
          Save
        </Button>
        <Button onClick={onCancel}>Cancel</Button>
      </div>
      {isBlank && (
        <p id={errorId} role="alert" className="w-full text-sm text-danger-text">
          A task needs some text. To remove it, cancel and use Delete.
        </p>
      )}
    </form>
  );
}
