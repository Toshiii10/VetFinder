export type Coordinates = [latitude: number, longitude: number];
export type Pet = 'Dogs' | 'Cats' | 'Birds' | 'Exotic pets';
export type Service = 'Checkups' | 'Vaccinations' | 'Surgery' | 'Diagnostics' | 'Grooming';
type Schedule = { days: number[]; opens: number; closes: number };

export type Clinic = {
  id: string;
  name: string;
  city: string;
  area: string;
  address: string;
  point: Coordinates;
  phone: string;
  source: string;
  type: 'Animal hospital' | 'Veterinary clinic';
  pets: Pet[];
  services: Service[];
  schedule?: Schedule[];
  hours: string;
  allDay?: boolean;
  emergency?: boolean;
  booking?: string;
};

const daily = [0, 1, 2, 3, 4, 5, 6];
const weekdaysAndSaturday = [1, 2, 3, 4, 5, 6];
const petlink = 'https://www.petlinkvetph.com/clinic-locations';
const smallPets: Pet[] = ['Dogs', 'Cats'];

export const clinics: Clinic[] = [
  {
    id: 'vip-quezon-city', name: 'Vets In Practice – Quezon City', city: 'Quezon City',
    area: 'Blue Ridge', address: '220 C5 Katipunan Ave., Project 4, Blue Ridge',
    point: [14.6191, 121.0722], phone: '+639178911320',
    source: 'https://vetsinpractice.ph/vip-qc/', type: 'Animal hospital',
    pets: smallPets, services: ['Surgery', 'Diagnostics', 'Grooming'],
    schedule: [{ days: daily, opens: 9, closes: 19 }],
    hours: 'Daily, 9:00 AM–7:00 PM per branch page', emergency: true,
  },
  {
    id: 'makati-dog-and-cat', name: 'Makati Dog & Cat Hospital', city: 'Makati',
    area: 'Poblacion', address: '5426 General Luna St. corner Algier St., Poblacion',
    point: [14.56319, 121.03387], phone: '+639088967113',
    source: 'https://carlospetcare.com/', type: 'Animal hospital',
    pets: smallPets, services: ['Checkups'],
    schedule: [{ days: weekdaysAndSaturday, opens: 7, closes: 17 }, { days: [0], opens: 8, closes: 12 }],
    hours: 'Mon–Sat, 7:00 AM–5:00 PM · Sun, 8:00 AM–12:00 PM',
    booking: 'https://forms.gle/RyvcGdtiYkNYxpi49',
  },
  {
    id: 'vip-the-fort', name: 'Vets In Practice – The Fort', city: 'Taguig',
    area: 'McKinley West', address: 'Unit 1B, Lower Ground, One West Campus, McKinley West',
    point: [14.5353, 121.0446], phone: '+639177036594',
    source: 'https://vetsinpractice.ph/vip-the-fort/', type: 'Animal hospital',
    pets: ['Dogs', 'Cats', 'Exotic pets'], services: ['Surgery', 'Diagnostics', 'Grooming'],
    schedule: [{ days: daily, opens: 9, closes: 19 }],
    hours: 'Daily, 9:00 AM–7:00 PM per branch page', emergency: true,
  },
  {
    id: 'petlink-caloocan', name: 'Petlink – 10th Avenue', city: 'Caloocan',
    area: 'Grace Park', address: '173 West Macario Asistio Sr. Ave., Brgy. 67',
    point: [14.652, 120.976], phone: '+639054711129',
    source: petlink, type: 'Veterinary clinic',
    pets: smallPets, services: ['Checkups', 'Vaccinations'],
    hours: '24 hours daily', allDay: true,
  },
  {
    id: 'vip-mandaluyong', name: 'Vets In Practice – Mandaluyong', city: 'Mandaluyong',
    area: 'Maysilo Circle', address: '63 Maysilo Circle corner Boni Ave.',
    point: [14.57808, 121.0329], phone: '+639175515898',
    source: 'https://vetsinpractice.ph/vip-mandaluyong/', type: 'Animal hospital',
    pets: ['Dogs', 'Cats', 'Birds', 'Exotic pets'], services: ['Surgery', 'Diagnostics', 'Grooming'],
    hours: 'Call to confirm routine hours', emergency: true,
  },
  {
    id: 'animal-care-specialists', name: 'Animal Care Specialists', city: 'Pasig',
    area: 'Tiendesitas, Ugong', address: 'Pet Village, Tiendesitas, Frontera Verde, Ortigas Ave. corner C5',
    point: [14.5908, 121.0801], phone: '+639175441617',
    source: 'https://vetsinpractice.ph/acs/', type: 'Veterinary clinic',
    pets: smallPets, services: ['Checkups', 'Vaccinations', 'Surgery', 'Diagnostics'],
    schedule: [{ days: daily, opens: 10, closes: 19 }],
    hours: 'Daily, 10:00 AM–7:00 PM per branch page',
  },
  {
    id: 'modomo-vet', name: 'Modomo Veterinary Practice', city: 'Makati',
    area: 'Santa Cruz', address: '4353 Kalayaan Ave., Brgy. Santa Cruz',
    point: [14.57001, 121.01554], phone: '+639178444248',
    source: 'https://modomovet.com/contact', type: 'Veterinary clinic',
    pets: smallPets, services: ['Checkups', 'Vaccinations', 'Grooming'],
    schedule: [{ days: weekdaysAndSaturday, opens: 9, closes: 18 }],
    hours: 'Mon–Sat, 9:00 AM–6:00 PM',
  },
  {
    id: 'petlink-malabon', name: 'Petlink – Acacia', city: 'Malabon',
    area: 'Acacia', address: '6-D-2 Ma. Clara St. corner Gov. Pascual Ave., Acacia',
    point: [14.679, 120.973], phone: '+639663274034',
    source: petlink, type: 'Veterinary clinic',
    pets: smallPets, services: ['Checkups', 'Vaccinations'],
    hours: '24 hours daily', allDay: true,
  },
];

export const cities = [...new Set(clinics.map((clinic) => clinic.city))].sort();
export const pets: Pet[] = ['Dogs', 'Cats', 'Birds', 'Exotic pets'];
export const services: Service[] = ['Checkups', 'Vaccinations', 'Surgery', 'Diagnostics', 'Grooming'];

const manilaClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Manila', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
});

export function isOpen(clinic: Clinic, instant: Date | null): boolean | undefined {
  if (clinic.allDay) return true;
  if (!clinic.schedule || !instant) return undefined;

  const parts = manilaClock.formatToParts(instant);
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    .indexOf(parts.find((part) => part.type === 'weekday')!.value);
  const hour = Number(parts.find((part) => part.type === 'hour')!.value);
  const minute = Number(parts.find((part) => part.type === 'minute')!.value);
  const time = hour + minute / 60;
  return clinic.schedule.some(({ days, opens, closes }) => days.includes(day) && time >= opens && time < closes);
}

export function distanceKm(origin: Coordinates, point: Coordinates) {
  const radians = Math.PI / 180;
  const dLat = (point[0] - origin[0]) * radians;
  const dLon = (point[1] - origin[1]) * radians;
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(origin[0] * radians) * Math.cos(point[0] * radians) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function directions(clinic: Clinic) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${clinic.name}, ${clinic.address}, ${clinic.city}, Metro Manila, Philippines`,
  )}`;
}
