import { useDispatch, useSelector } from 'react-redux';
import { selectTheme, themeToggled } from '../store-app/viewSlice';
import Button from './Button';

export default function ThemeToggle() {
  const theme = useSelector(selectTheme);
  const dispatch = useDispatch();

  return (
    <Button onClick={() => dispatch(themeToggled())}>
      {theme === 'dark' ? 'Light theme' : 'Dark theme'}
    </Button>
  );
}
