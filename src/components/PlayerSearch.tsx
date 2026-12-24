'use client';

import { useState, useEffect, useRef, useCallback } from 'react'; // Import useCallback
import { useRouter } from 'next/navigation';
import Link from 'next/link';

type Player = {
  player_id: string;
  player_display_name: string;
  recent_team: string;
  position: string;
};

interface PlayerSearchProps {
  onPlayerSelect?: (player: Player) => void;
  placeholder?: string;
  compact?: boolean;
}

function formatPlayerMeta(player: Player) {
  return [player.position, player.recent_team].filter(Boolean).join(' • ');
}

export default function PlayerSearch({ onPlayerSelect, placeholder = "Search for a player...", compact = false }: PlayerSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Player[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Wrap searchPlayers in useCallback
  const searchPlayers = useCallback(async () => {
    if (query.length < 2) {
      setResults([]);
      setShowResults(false);
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      
      if (!response.ok) {
        throw new Error('Search failed');
      }
      
      const data = await response.json();
      setResults(data);
      setShowResults(true);
    } catch (error) {
      console.error('Error searching for players:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [query]); // Add query as a dependency for useCallback

  // Debounced search - Add searchPlayers to dependency array
  useEffect(() => {
    const timer = setTimeout(() => {
      searchPlayers(); // Call the memoized function
    }, 300);

    return () => clearTimeout(timer);
  }, [searchPlayers]); // Use searchPlayers here

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (results.length > 0) {
      if (onPlayerSelect) {
        // In comparison mode, select the first result
        onPlayerSelect(results[0]);
        setShowResults(false);
      } else {
        // In normal mode, navigate to player profile
        router.push(`/player/${results[0].player_id}`);
      }
    }
  }

  return (
    <div className={`relative min-h-0 w-full ${compact ? '' : 'mx-auto max-w-md'}`} ref={searchRef}>
      <form onSubmit={handleSearch} className="relative">
        <input
          type="text"
          className={`w-full border shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
            compact
              ? 'rounded-md border-gray-300 bg-white py-2 pl-3 pr-16 text-sm text-gray-900 placeholder:text-gray-500'
              : 'rounded-md p-3'
          }`}
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setShowResults(true)}
        />
        
        <button 
          type="submit"
          className={`absolute bg-blue-500 text-white rounded-md hover:bg-blue-600 ${
            compact ? 'right-1.5 top-1.5 px-2 py-1 text-xs' : 'right-2 top-2 p-1'
          }`}
        >
          Search
        </button>

        {isLoading && (
          <div className={`absolute ${compact ? 'right-14 top-2' : 'right-12 top-3'}`}>
            <svg className="animate-spin h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
        )}

        {showResults && results.length > 0 && (
          <div className="absolute z-50 w-full bg-white mt-1 border rounded-md shadow-lg max-h-72 overflow-y-auto text-gray-900">
            <ul>
              {results.map((player) => (
                <li key={player.player_id} className="border-b last:border-b-0">
                  {onPlayerSelect ? (
                    <button
                      className="block w-full text-left p-3 hover:bg-gray-100"
                      onClick={() => {
                        onPlayerSelect(player);
                        setShowResults(false);
                      }}
                    >
                      <div className="font-medium">{player.player_display_name}</div>
                      <div className="text-sm text-gray-500">
                        {formatPlayerMeta(player)}
                      </div>
                    </button>
                  ) : (
                    <Link 
                      href={`/player/${player.player_id}`}
                      className="block p-3 hover:bg-gray-100"
                      onClick={() => setShowResults(false)}
                    >
                      <div className="font-medium">{player.player_display_name}</div>
                      <div className="text-sm text-gray-500">
                        {formatPlayerMeta(player)}
                      </div>
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {showResults && query.length >= 2 && results.length === 0 && !isLoading && (
          <div className="absolute z-50 w-full bg-white mt-1 border rounded-md shadow-lg p-3 text-gray-900">
            No players found
          </div>
        )}
      </form>
    </div>
  );
}
