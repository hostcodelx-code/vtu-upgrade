import { Colors } from './theme';
import { NetworkOption } from '../types';

export const NETWORKS: NetworkOption[] = [
  { id: 'MTN', name: 'MTN', color: Colors.mtn, short: 'M' },
  { id: 'Airtel', name: 'Airtel', color: Colors.airtel, short: 'A' },
  { id: 'Glo', name: 'Glo', color: Colors.glo, short: 'G' },
  { id: '9mobile', name: '9mobile', color: Colors.mobile9, short: '9' },
];

export const DATA_PLANS: Record<string, { label: string; price: number }[]> = {
  MTN: [
    { label: '500MB - 30 days', price: 500 },
    { label: '1GB - 30 days', price: 800 },
    { label: '2GB - 30 days', price: 1500 },
    { label: '5GB - 30 days', price: 3000 },
    { label: '10GB - 30 days', price: 4500 },
  ],
  Airtel: [
    { label: '750MB - 14 days', price: 500 },
    { label: '1.5GB - 30 days', price: 1000 },
    { label: '3GB - 30 days', price: 1500 },
    { label: '10GB - 30 days', price: 4000 },
  ],
  Glo: [
    { label: '1GB - 30 days', price: 500 },
    { label: '2.5GB - 30 days', price: 1000 },
    { label: '5.8GB - 30 days', price: 2000 },
    { label: '10GB - 30 days', price: 3500 },
  ],
  '9mobile': [
    { label: '1GB - 30 days', price: 1000 },
    { label: '2.5GB - 30 days', price: 2000 },
    { label: '5GB - 30 days', price: 3500 },
  ],
};

export const CABLE_PROVIDERS = [
  { id: 'DStv', name: 'DStv', color: '#0A2C66' },
  { id: 'GOtv', name: 'GOtv', color: '#E8701A' },
  { id: 'Startimes', name: 'Startimes', color: '#C79A3D' },
];

export const CABLE_PLANS: Record<string, { label: string; price: number }[]> = {
  DStv: [
    { label: 'Padi', price: 4400 },
    { label: 'Yanga', price: 6000 },
    { label: 'Confam', price: 11000 },
    { label: 'Compact', price: 29000 },
  ],
  GOtv: [
    { label: 'Smallie', price: 1900 },
    { label: 'Jinja', price: 3900 },
    { label: 'Jolli', price: 5800 },
    { label: 'Max', price: 8500 },
  ],
  Startimes: [
    { label: 'Nova', price: 1900 },
    { label: 'Basic', price: 3300 },
    { label: 'Smart', price: 4800 },
    { label: 'Classic', price: 6500 },
  ],
};

export const DISCO_PROVIDERS = [
  { id: 'IKEDC', name: 'Ikeja Electric' },
  { id: 'EKEDC', name: 'Eko Electric' },
  { id: 'AEDC', name: 'Abuja Electric' },
  { id: 'KEDC', name: 'Kaduna Electric' },
];

export const EXAM_TYPES = [
  { id: 'WAEC', name: 'WAEC Result Checker', price: 3500 },
  { id: 'NECO', name: 'NECO Result Checker', price: 3200 },
  { id: 'JAMB', name: 'JAMB e-PIN', price: 5700 },
];
