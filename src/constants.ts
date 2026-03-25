import { Agent, Lead, Alert, Activity, Metric } from './types';

export const MOCK_METRICS: Metric[] = [
  { label: 'Total Calls (Fleet)', value: '12,482', change: 12.4, trend: 'up' },
  { label: 'Avg. Handle Time', value: '4m 32s', change: -5.2, trend: 'down', color: '#ec5b13' },
  { label: 'Conversion Rate', value: '18.5%', change: 2.4, trend: 'up' },
];

export const MOCK_AGENTS: Agent[] = [
  {
    id: 'TO-2023-0041',
    name: 'Sarah Jenkins',
    role: 'Senior Agent',
    department: 'Customer Support',
    status: 'online',
    performance: 4.9,
    calls: 45,
    csat: 98.2,
    aht: '4m 12s',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAGqLlWktZ8kMrfryDEhzWA_Nfr5P3RlOTOcfdXGcIxJgmz6L_DYpgWYp4xv9yUB4sJHzPF8cgTSXMVcAi_6hcrUjg0vN63UYxN1-5hiOf-prvL2ODqPPSfCIV1lLY2PpRBts4b-3LBPYWzvh0Akq80kCtlSyJaP7eTEmWpNeubBR_i_JDXlKfIJ7fWa6ilqXn1mou2UY5QjvCyiaNrrt_hgHaBmFAeHyGtHJ12QMGbn__snudIF7sqIrsFXAkdmQ5g-QUjBf9Kb54'
  },
  {
    id: 'TO-2023-0082',
    name: 'Michael Khumalo',
    role: 'SDR Specialist',
    department: 'Lead Generation',
    status: 'training',
    performance: 3.8,
    calls: 31,
    csat: 85.5,
    aht: '5m 12s',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBlBaz5oftoJyHEiv_rs3DiMPBn7pK8x-Q3U4gIqnYRapJ2JHVqxqFUV6jrf7kSGzsby7J2q1GpDrN13Kk-Nb8O_UGSbH8EcNPY_yV_PEAMALrXlssTrRjn9pwHo7dV4ts4qsaLb7hhAgl3JwuRGwYfPHZRqT4yeNCStqzLvY3nIeW5a8oMCoDeE9qMCpvtHmKoi8pYmTo2YAqBcFz58M4IIEiNppg7vZ5E1SA-bJkmKaGGKSeFjATjuDk8WRbGTVe3Urytv7YHdrs'
  },
  {
    id: 'TO-2023-0015',
    name: 'Elena Van der Merwe',
    role: 'Data Processor',
    department: 'Back-Office',
    status: 'offline',
    performance: 4.5,
    calls: 28,
    csat: 92.0,
    aht: '3m 55s',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDaQdbLP0oYdIdYNUpo37CPh7DR91dJCwCD-r8dyOgXaT3cxNslKOMcTxGWGx76Xzxji-mGftADJaSnD1MyUiJlTTRcPwuvoJkoc10NUI6AcB4VR8Sf_vHvl8I4moAC8De766QChLSAzaTzTbdwx8FPbcf5_ncx0SduQq3s7c6GLm7wXg9AhMALsxy_GnXrbfAlP1ZZxO20QZPKURGsyPSWClq4PrujSq3H8Mj963oZ0yTe6jpksF5-YGBTN5UpTS1GOYtihtmRI28'
  },
  {
    id: 'TO-2023-0099',
    name: 'Marcus Thorne',
    role: 'Gold Agent',
    department: 'Fleet 04',
    status: 'busy',
    performance: 4.7,
    calls: 52,
    csat: 96.5,
    aht: '4m 05s',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBuJThbeNe_wtFHOktvc2vqfPpC_7tQkGopfs6YnLqSW7gVf-IgKZ_NspW5wVDf9hTBFS2bi0tsFA9cuGE--ewVfNVQ2K74DZI3_yy1k9f8mG0yrwXjgoM7XNc3e1hZAyamQ5jSpCaD_J4SKcU3fsDMNvRSsS6u1NQymgvo9KlZNixDKbqInf3y1JIhKG4l15c-ulZZ3CIbJbrV_x_yBMBINI9XgAiAbGU0nOc4bQT31mzOWMKlTuwgJccw4v790R8cwLJFVkJJyD0'
  }
];

export const MOCK_LEADS: Lead[] = [
  {
    id: 'BPO-99281-JS',
    name: 'Jonathan Sterling',
    company: 'Cloud Systems Inc.',
    location: 'London, United Kingdom',
    value: '$12,400',
    score: 92,
    priority: 'high',
    campaign: 'UK Enterprise Solutions',
    email: 'j.sterling@enterprise-global.com',
    phone: '+27 21 456 7890'
  },
  {
    id: 'BPO-99282-AS',
    name: 'Alexander Sterling',
    company: 'Cloud Systems Inc.',
    location: 'San Francisco, CA',
    value: '$12,400',
    score: 95,
    priority: 'high',
    campaign: 'US Enterprise Solutions',
    email: 'a.sterling@enterprise-global.com',
    phone: '+1 415 555 0123'
  }
];

export const MOCK_ALERTS: Alert[] = [
  {
    id: '1',
    type: 'critical',
    title: 'System Latency Spike',
    description: 'Region: US-East-1. Delayed call routing detected.',
    time: '5 mins ago'
  },
  {
    id: '2',
    type: 'warning',
    title: 'High Abandonment Rate',
    description: 'Fleet 4: 15% increase in last 30 mins.',
    time: '12 mins ago'
  },
  {
    id: '3',
    type: 'info',
    title: 'Shift Change Imminent',
    description: '340 agents signing off in 15 minutes.',
    time: '20 mins ago'
  }
];

export const MOCK_ACTIVITIES: Activity[] = [
  {
    id: '1',
    type: 'conversion',
    title: 'Success Conversion',
    subtitle: 'M. Jordan • Platinum Tier',
    time: '2 mins ago'
  },
  {
    id: '2',
    type: 'no-answer',
    title: 'No Answer',
    subtitle: 'J. Doe • Follow-up scheduled',
    time: '14 mins ago'
  },
  {
    id: '3',
    type: 'chat',
    title: 'Chat Support Link',
    subtitle: 'Sent technical docs to S. Jobs',
    time: '28 mins ago'
  }
];

export const PERFORMANCE_DATA = [
  { time: '08:00', volume: 30, success: 25 },
  { time: '09:00', volume: 45, success: 40 },
  { time: '10:00', volume: 65, success: 55 },
  { time: '11:00', volume: 85, success: 80 },
  { time: '12:00', volume: 100, success: 95 },
  { time: '13:00', volume: 75, success: 70 },
  { time: '14:00', volume: 55, success: 50 },
  { time: '15:00', volume: 40, success: 35 },
  { time: '16:00', volume: 20, success: 15 },
];
