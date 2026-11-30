import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { GameCard } from './GameCard';

describe('GameCard', () => {
  it('renderiza el título, año, valoración y géneros del videojuego', () => {
    const game = {
      id: 1,
      slug: 'elden-ring',
      name: 'Elden Ring',
      released: '2022-02-25',
      rating: 4.5,
      metacritic: 96,
      background_image: 'https://media.rawg.io/media/games/elden.jpg',
      genres: [{ id: 4, name: 'Action' }, { id: 5, name: 'RPG' }],
      parent_platforms: [
        { platform: { id: 1, name: 'PC' } },
        { platform: { id: 2, name: 'PlayStation' } },
      ],
    };

    render(
      <MemoryRouter>
        <GameCard game={game} />
      </MemoryRouter>
    );

    expect(screen.getByText('Elden Ring')).toBeInTheDocument();
    expect(screen.getByText('Año: 2022')).toBeInTheDocument();
    expect(screen.getByText('96')).toBeInTheDocument();
    expect(screen.getByText('Action')).toBeInTheDocument();
    expect(screen.getByText('PC')).toBeInTheDocument();
    expect(screen.getByText('PlayStation')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Elden Ring' })).toHaveAttribute(
      'src',
      'https://media.rawg.io/media/games/elden.jpg'
    );
  });

  it('omite imágenes con protocolos inseguros', () => {
    const game = {
      id: 2,
      slug: 'test-game',
      name: 'Test Game',
      background_image: 'javascript:alert(1)',
    };

    render(
      <MemoryRouter>
        <GameCard game={game} />
      </MemoryRouter>
    );

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('Sin portada')).toBeInTheDocument();
  });
});
