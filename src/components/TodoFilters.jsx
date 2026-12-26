import { useDispatch, useSelector } from 'react-redux';
import { filterChanged, FILTERS, selectFilter } from '../store-app/viewSlice';
import Button from './Button';

export default function TodoFilters() {
  const filter = useSelector(selectFilter);
  const dispatch = useDispatch();

  return (
    <div role="group" aria-label="Filter tasks" className="mt-6 flex flex-wrap justify-center gap-2">
      {FILTERS.map((name) => (
        <Button
          key={name}
          variant={filter === name ? 'primary' : 'quiet'}
          aria-pressed={filter === name}
          className="capitalize"
          onClick={() => dispatch(filterChanged(name))}
        >
          {name}
        </Button>
      ))}
    </div>
  );
}
