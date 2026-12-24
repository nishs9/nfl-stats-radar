import { NextRequest, NextResponse } from 'next/server';

type SearchPlayer = {
  player_id: string;
  player_display_name: string;
  recent_team: string;
  position?: string;
};

function withPosition(player: SearchPlayer) {
  const position = typeof player.position === 'string' ? player.position.trim() : '';
  return {
    player_id: player.player_id,
    player_display_name: player.player_display_name,
    recent_team: player.recent_team,
    position,
  };
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q');

  if (!query) {
    return NextResponse.json({ error: 'Query parameter is required' }, { status: 400 });
  }

  try {
    const dataApiBaseUrl = process.env.DATA_API_BASE_URL;
    const dataApiAccessKey = process.env.DATA_API_ACCESS_KEY

    if (!dataApiBaseUrl || !dataApiAccessKey) {
      console.error("Data API configuration is missing!");
      return NextResponse.json(
        {error: "Data API not configured!"}, 
        {status: 500}
      );
    }

    const dataApiEndpoint = new URL(
      `/api/search/${encodeURIComponent(query)}`,
      dataApiBaseUrl,
    );

    console.log(dataApiEndpoint);

    const response = await fetch(dataApiEndpoint, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5_000),
      headers: { Authorization: `Bearer ${dataApiAccessKey}` }
    })

    const responseBody = await response.text();

    if (!response.ok) {
      return new NextResponse(responseBody, {
        status: response.status,
        headers: {
          'Content-Type': response.headers.get('content-type') ?? 'application-json',
        },
      });
    }

    try {
      const payload = JSON.parse(responseBody);
      if (Array.isArray(payload)) {
        return NextResponse.json(payload.map(withPosition), { status: response.status });
      }
    } catch {
      // Fall through and return the original body if it is not JSON search results.
    }
  
    return new NextResponse(responseBody, {
      status: response.status,
      headers: {
        'Content-Type': response.headers.get('content-type') ?? 'application-json',
      },
    });
  } catch (error) {
    console.error('Data API search request failed:', error);
    return NextResponse.json(
      { error: 'Data service is unavailable' },
      { status: 502 },
    );
  }
}
