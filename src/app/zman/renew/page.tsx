import type { Metadata } from 'next';
import ZmanRenewForm from '@/components/zman/ZmanRenewForm';

export const metadata: Metadata = {
  title: 'Renew Your ZMAN Subscription',
  robots: { index: false, follow: false },
};

export default function RenewPage() {
  return <ZmanRenewForm />;
}
