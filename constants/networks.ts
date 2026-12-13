export interface Network {
  id: string;
  name: string;
  color: string;
  bgColor: string;
  prefix: string[];
}

export const NETWORKS: Network[] = [
  {
    id: 'MTN',
    name: 'MTN',
    color: '#1A1A1A',
    bgColor: '#FFCC00',
    prefix: ['0803', '0806', '0703', '0706', '0813', '0816', '0810', '0814', '0903', '0906', '07025', '07026'],
  },
  {
    id: 'Airtel',
    name: 'Airtel',
    color: '#FFFFFF',
    bgColor: '#E40520',
    prefix: ['0802', '0808', '0708', '0812', '0701', '0902', '07028'],
  },
  {
    id: 'Glo',
    name: 'Glo',
    color: '#FFFFFF',
    bgColor: '#007A3D',
    prefix: ['0805', '0807', '0705', '0815', '0811', '0905', '07029'],
  },
  {
    id: '9mobile',
    name: '9mobile',
    color: '#FFFFFF',
    bgColor: '#009147',
    prefix: ['0809', '0818', '0817', '0909', '0908'],
  },
];

export function detectNetwork(phone: string): Network | null {
  const cleaned = phone.replace(/\D/g, '');
  const normalized = cleaned.startsWith('234') ? '0' + cleaned.slice(3) : cleaned;
  return NETWORKS.find(n => n.prefix.some(p => normalized.startsWith(p))) ?? null;
}
