import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import BlurHighlight from '../animations/BlurHighlight';
import CipherReveal from '../animations/CipherReveal';
import VaporType from '../animations/VaporType';
import SpeedingText from '../animations/SpeedingText';
import ShatterType from '../animations/ShatterType';
import NotFoundPage from '../pages/public/NotFoundPage';
import { resolveAssetUrl } from '../components/common/ImageUploadField';

function ThemeProbe() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button type="button" onClick={toggleTheme}>
      theme:{theme}
    </button>
  );
}

describe('Animations & Theme System', () => {
  it('renders BlurHighlight with highlighted phrases', () => {
    render(<BlurHighlight text="Building full-stack AI tools with React." highlights={['full-stack AI tools']} />);
    expect(screen.getByText('full-stack AI tools')).toBeInTheDocument();
  });

  it('renders CipherReveal, VaporType, SpeedingText, and ShatterType cleanly', () => {
    render(
      <div>
        <CipherReveal text="Engineering Heading" />
        <VaporType text="M Govind Mukhiya" />
        <SpeedingText value={42} suffix="+" />
        <ShatterType text="Subheading Title" />
      </div>
    );
    expect(screen.getByLabelText('Engineering Heading')).toBeInTheDocument();
    expect(screen.getByLabelText('M Govind Mukhiya')).toBeInTheDocument();
    expect(screen.getByLabelText('Subheading Title')).toBeInTheDocument();
  });

  it('toggles between dark and light themes and updates document class', () => {
    render(
      <ThemeProvider defaultMode="dark">
        <ThemeProbe />
      </ThemeProvider>
    );
    const btn = screen.getByRole('button');
    expect(btn).toHaveTextContent('theme:dark');
    fireEvent.click(btn);
    expect(btn).toHaveTextContent('theme:light');
    expect(document.documentElement.classList.contains('light')).toBe(true);
  });

  it('renders NotFoundPage with home link', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>
    );
    expect(screen.getByText(/Return Home/i)).toBeInTheDocument();
  });

  it('safely resolves string and legacy object image URLs', () => {
    expect(resolveAssetUrl({ url: '', publicId: '' })).toBe('');
    expect(resolveAssetUrl({ url: 'https://example.com/a.png' })).toBe('https://example.com/a.png');
    expect(resolveAssetUrl('/uploads/pic.png')).toMatch(/\/uploads\/pic\.png$/);
  });
});
