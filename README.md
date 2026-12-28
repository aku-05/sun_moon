# Sun & Moon

Choose a city and see its sky: sunrise, sunset, the length of the day, the moon
phase and the next full moon. The picture changes between day, sunset and night,
and you can move the slider to see any time of the day.

## Tools

- Client: React, TypeScript, Vite
- Server: C#, ASP.NET Core
- Tests: xUnit, Vitest, GitHub Actions

## How to run

You need the .NET 10 SDK and Node.js 22 or newer.

1. Server: `cd server`, then `dotnet run`
2. Client: `cd client`, then `npm install` and `npm run dev`
3. Open http://localhost:5173/sun_moon/

## Testing

- Server: `dotnet test server-tests`
- Client: `cd client`, then `npm test`

## API

- `GET /api/sky?latitude=42.98&longitude=-81.23&timeZone=America/Toronto`
- `GET /api/sky/calendar?year=2027&month=1&timeZone=America/Toronto`

## How it works

The server calculates everything itself. Sunrise and sunset are less than one
minute away from the PyEphem library in the tests, and new and full moons are less
than 10 minutes away. The phase of the moon is real, but its place in the sky is
only for the picture.

## Credits

- City search: Open-Meteo and GeoNames (CC BY 4.0)
- Formulas: Astronomical Algorithms by Jean Meeus
- Fonts: DM Sans and Playfair Display (SIL Open Font License)
