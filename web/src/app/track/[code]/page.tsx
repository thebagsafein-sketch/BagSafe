import { Nav } from "@/components/sections/nav";
import { TrackingView } from "@/components/tracking/view";

export const metadata = { title: "Track your bag — BagSafe" };

export default async function TrackPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return (
    <main className="min-h-screen bg-paper">
      <Nav />
      <div className="pt-28 pb-20 mx-auto max-w-7xl px-6">
        <TrackingView code={code} />
      </div>
    </main>
  );
}
