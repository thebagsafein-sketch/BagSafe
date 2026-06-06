import { BookingWizard } from "@/components/booking/wizard";
import { Nav } from "@/components/sections/nav";

export const metadata = { title: "Book a pickup — BagSafe" };

export default function BookPage() {
  return (
    <main className="min-h-screen bg-paper">
      <Nav />
      <div className="pt-28 pb-20 mx-auto max-w-6xl px-6">
        <BookingWizard />
      </div>
    </main>
  );
}
