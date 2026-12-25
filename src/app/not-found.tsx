import NotFoundRecovery from '@/components/NotFoundRecovery';

export default function NotFound() {
  return (
    <NotFoundRecovery
      title="Page not found"
      message="The requested URL is not a valid page on NFL Stats Radar. Search for a player or return home to keep browsing."
    />
  );
}
