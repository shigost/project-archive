import { ThemeProvider } from './ThemeContext';
import { PrototypeApp } from './PrototypeApp';

interface ThemedPrototypeAppProps {
  onClose: () => void;
}

export function ThemedPrototypeApp({ onClose }: ThemedPrototypeAppProps) {
  return (
    <ThemeProvider>
      <PrototypeApp onClose={onClose} />
    </ThemeProvider>
  );
}
