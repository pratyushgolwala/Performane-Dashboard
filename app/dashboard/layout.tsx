// Dashboard layout

import { ReactNode } from 'react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Performance Dashboard',
  description: 'High-performance real-time data visualization dashboard with 10,000+ data points at 60fps',
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return children;
}
