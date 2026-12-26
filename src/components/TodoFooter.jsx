import { useDispatch, useSelector } from 'react-redux';
import { clearCompleted, selectHasCompleted, selectRemainingCount } from '../store-app/todoSlice';
import Button from './Button';

export default function TodoFooter({ onCleared }) {
  const remaining = useSelector(selectRemainingCount);
  const hasCompleted = useSelector(selectHasCompleted);
  const dispatch = useDispatch();

  return (
    <div className="mt-4 flex min-h-11 flex-wrap items-center justify-between gap-2">
      <p role="status" className="text-muted">
        {remaining} {remaining === 1 ? 'task' : 'tasks'} left
      </p>
      {hasCompleted && (
        <Button
          variant="danger"
          onClick={() => {
            dispatch(clearCompleted());
            onCleared();
          }}
        >
          Clear completed
        </Button>
      )}
    </div>
  );
}
