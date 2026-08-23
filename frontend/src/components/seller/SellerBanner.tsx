import defaultSellerBanner from "../../assets/seller-banner-default.svg";

type SellerBannerProps = {
  bannerUrl?: string | null;
  showroomName: string;
};

export function SellerBanner({ bannerUrl, showroomName }: SellerBannerProps) {
  return (
    <section className="relative h-[80px] w-full min-w-0 overflow-hidden rounded-[10px] border border-[#203041] bg-[#0b1724] sm:h-[88px] lg:h-[96px]">
      <img
        src={bannerUrl?.trim() || defaultSellerBanner}
        alt={`${showroomName} showroom banner`}
        className="h-full w-full object-cover object-center"
        onError={(event) => {
          if (event.currentTarget.src !== defaultSellerBanner) {
            event.currentTarget.src = defaultSellerBanner;
          }
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(4,12,21,0.78)_0%,rgba(4,12,21,0.36)_42%,transparent_72%)]" />
      <div className="absolute inset-y-0 left-0 flex min-w-0 items-center px-4 sm:px-5 lg:px-6">
        <div className="min-w-0 border-l-[3px] border-[#25b9d7] pl-3 sm:pl-4">
          <h1 className="max-w-[70vw] truncate text-[1rem] font-extrabold tracking-[-0.025em] text-white sm:text-[1.2rem] lg:text-[1.35rem]">
            {showroomName}
          </h1>
          <p className="mt-1 text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-[#9fb0ce] sm:text-[0.62rem]">
            Seller showroom
          </p>
        </div>
      </div>
    </section>
  );
}
