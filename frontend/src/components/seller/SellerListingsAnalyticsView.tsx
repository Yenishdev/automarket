import { BarChart3, Plus } from "lucide-react";
import { Card } from "./SellerDashboardPrimitives";
import { SellerListingAnalytics } from "./SellerListingAnalytics";

export function SellerListingsAnalyticsView({ apiToken, onAddVehicle }: { apiToken: string; onAddVehicle: () => void }) {
  return (
    <section className="grid min-w-0 gap-3">
      <Card className="min-w-0 p-3.5 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#2f80ff]/15 text-[#66a3ff]">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#2f80ff]">Listings</p>
              <h1 className="mt-0.5 text-lg font-extrabold text-[#f1f5f9]">Inventory analytics</h1>
              <p className="mt-0.5 text-[0.72rem] text-[#748195]">Live performance for every vehicle added by this seller.</p>
            </div>
          </div>
          <button type="button" onClick={onAddVehicle} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2f80ff] px-4 text-[0.78rem] font-bold text-white transition hover:bg-[#2873e8]">
            <Plus className="h-4 w-4" /> Add Vehicle
          </button>
        </div>
      </Card>
      <SellerListingAnalytics apiToken={apiToken} />
    </section>
  );
}

