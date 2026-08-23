import { ArrowLeft, Camera, CarFront, CircleDollarSign } from "lucide-react";
import { Card } from "./SellerDashboardPrimitives";

export function SellerAddVehicleView({ onBack }: { onBack: () => void }) {
  return (
    <section className="grid min-w-0 gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[1.15rem] font-bold text-white">Add Vehicle</h2>
          <p className="mt-1 text-[0.76rem] text-[#8fa0b7]">Create a new vehicle listing for platform review.</p>
        </div>
        <button type="button" onClick={onBack} className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#203041] bg-[#101c29] px-3 text-[0.76rem] font-semibold text-[#c7d3e5] hover:bg-[#172433]">
          <ArrowLeft className="h-4 w-4" />
          Back to overview
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {[
          { title: "Vehicle details", text: "Make, model, year, mileage and specifications", icon: CarFront, tone: "text-[#66a3ff] bg-[#2f80ff]/10" },
          { title: "Price & status", text: "Selling price and listing availability", icon: CircleDollarSign, tone: "text-[#f5b942] bg-[#f5b942]/10" },
          { title: "Photos", text: "Exterior, interior and supporting images", icon: Camera, tone: "text-[#59d46f] bg-[#59d46f]/10" },
        ].map((section) => (
          <Card key={section.title} className="min-h-[150px]">
            <span className={`grid h-10 w-10 place-items-center rounded-lg ${section.tone}`}>
              <section.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-[0.9rem] font-bold text-white">{section.title}</h3>
            <p className="mt-1.5 text-[0.75rem] leading-5 text-[#8fa0b7]">{section.text}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
