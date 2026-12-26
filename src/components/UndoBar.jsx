import { useDispatch, useSelector } from 'react-redux';
import { dismissUndo, selectLastDeleted, undoDelete } from '../store-app/todoSlice';
import Button from './Button';

const describe = (deleted) =>
  deleted.length === 1 ? `Deleted “${deleted[0].todo.text}”` : `Deleted ${deleted.length} tasks`;

/** Stays until used or dismissed: a timer would be unfair to slow readers. */
export default function UndoBar({ onClosed }) {
  const lastDeleted = useSelector(selectLastDeleted);
  const dispatch = useDispatch();

  const close = (action) => {
    dispatch(action);
    onClosed();
  };

  return (
    <div
      className={
        lastDeleted
          ? 'sticky bottom-3 mt-3 flex items-center gap-2 rounded-lg border border-field-border bg-item py-2 pl-4 pr-2 shadow-lg'
          : ''
      }
    >
      {/* Always mounted: screen readers only announce changes inside an existing live region. */}
      <p role="status" className="min-w-0 flex-1 truncate">
        {lastDeleted && describe(lastDeleted)}
      </p>
      {lastDeleted && (
        <>
          <Button variant="primary" onClick={() => close(undoDelete())}>
            Undo
          </Button>
          <Button onClick={() => close(dismissUndo())}>Dismiss</Button>
        </>
      )}
    </div>
  );
}
