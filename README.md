# Vet Finder

Vet Finder helps pet owners search a starter directory of veterinary clinics in Metro Manila. It uses Next.js, TypeScript, and Leaflet.

## Run locally

Use Node.js 24 and run the following from this folder:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [http://localhost:3000](http://localhost:3000). For a production build, run `npm.cmd run build`, then `npm.cmd start`.

## Directory data

The eight starter listings and their clinic website links live in [app/clinics.ts](app/clinics.ts). Update that file to correct a listing or add coverage. The app evaluates published routine schedules in Philippine time. Emergency services are listed separately and should be confirmed by calling the branch. Map pins and straight-line distances are approximate.

The map uses OpenStreetMap tiles and needs a network connection. Favorites are stored in the current browser. Location is used in the current session to sort results by approximate distance. Appointment requests use a clinic's own form where linked. Accounts, listing claims, a clinic dashboard, and in-app booking would need a shared backend.
