import { connection } from 'next/server';
import { LookupPage } from '../features/consultations/lookup-page';

export default async function Home() {
  await connection();
  return <LookupPage lookupConfigured={Boolean(process.env.SERVICE_URL?.trim())} />;
}
