import type { Metadata } from 'next';
import 'leaflet/dist/leaflet.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Vet Finder | Find a vet in Metro Manila',
  description: 'Find veterinary clinics across Metro Manila by city, pet type, and service.',
  icons: { icon: '/icon.svg' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-PH"><body>{children}</body></html>;
}
