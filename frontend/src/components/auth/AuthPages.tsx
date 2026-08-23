type SellerRegistrationPageProps = {
  pageState: any;
};

type SellerLoginPageProps = {
  pageState: any;
};

type BrokerLoginPageProps = {
  pageState: any;
};

type AdminLoginPageProps = {
  pageState: any;
};

const authShellClass =
  "min-h-screen w-full bg-[radial-gradient(circle_at_top,rgba(94,215,200,0.06),transparent_22%),linear-gradient(180deg,rgba(5,10,18,0.98),rgba(6,11,21,1))] px-4 py-6 text-slate-100";
const authSurfaceClass =
  "box-border w-full rounded-[20px] border border-[#203041] bg-[linear-gradient(180deg,rgba(12,20,35,0.98),rgba(9,14,26,0.98))] shadow-[0_24px_60px_rgba(0,0,0,0.45)]";
const fieldLabelClass = "text-[0.78rem] font-medium text-[#c7d3e5]";
const authInputClass =
  "h-10 w-full rounded-[10px] border border-[#203041] bg-[#0d1824] px-3 text-[0.84rem] text-[#f3f7ff] outline-none transition placeholder:text-[#6f8098] focus:border-[#5ed7c8]/45 focus:ring-2 focus:ring-[#5ed7c8]/10";
const inputClass = authInputClass;
const compactInputClass = authInputClass;
const primaryButtonClass =
  "h-10 rounded-[10px] bg-gradient-to-b from-[#ffd27e] to-[#f7bb54] px-4 text-[0.84rem] font-bold text-slate-950 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60";
const secondaryButtonClass =
  "h-10 rounded-[10px] border border-white/10 bg-white/5 px-4 text-[0.84rem] font-semibold text-slate-100 transition hover:bg-white/10";
const centeredAuthShellClass =
  "grid min-h-screen w-full place-items-center bg-[radial-gradient(circle_at_top,rgba(94,215,200,0.1),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(247,187,84,0.08),transparent_24%),linear-gradient(180deg,rgba(5,10,18,0.98),rgba(6,11,21,1))] px-4 py-6 text-slate-100";
const authPanelClass =
  "w-full max-w-[460px] rounded-[26px] border border-[rgba(94,215,200,0.16)] bg-[linear-gradient(180deg,rgba(12,20,35,0.98),rgba(9,14,26,0.98))] shadow-[0_24px_60px_rgba(0,0,0,0.45),0_0_0_1px_rgba(94,215,200,0.08)] box-border";
const footerToggleRowClass = "flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between";
const rememberMeClass =
  "inline-flex w-fit shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap text-[0.88rem] font-medium text-[#c7d3e5]";

export function SellerRegistrationPage({ pageState }: SellerRegistrationPageProps) {
  const {
    sellerDraft,
    setSellerDraft,
    sellerFieldErrors,
    clearSellerFieldError,
    isPhoneCodeOpen,
    setIsPhoneCodeOpen,
    isCountryOpen,
    setIsCountryOpen,
    selectedPhoneCode,
    selectedCountry,
    flagIconUrl,
    countryCodeOptions,
    countryOptions,
    socialContacts,
    socialMediaOptions,
    updateSocialContact,
    removeSocialContact,
    addSocialContact,
    useCurrentLocation,
    isSendingOtp,
    isOtpPanelOpen,
    setIsOtpPanelOpen,
    debugOtp,
    otpStatus,
    otpCountdown,
    otpInput,
    setOtpInput,
    verifySellerOtp,
    resendSellerOtp,
    isVerifyingOtp,
    isCompletingRegistration,
    setToastMessage,
    emptySellerDraft,
    emptySocialContact,
    setSocialContacts,
    setDebugOtp,
    setOtpStatus,
    setOtpRequestId,
    setOtpCountdown,
    setSellerFieldErrors,
  } = pageState as any;

  return (
    <main className={`${authShellClass} grid place-items-center py-4 sm:py-5`}>
      <section className="mx-auto w-full max-w-[720px]">
        <form
          onSubmit={pageState.handleSellerSubmit}
          onClick={() => {
            setIsPhoneCodeOpen(false);
            setIsCountryOpen(false);
          }}
          className={`${authSurfaceClass} grid gap-4 rounded-[20px] p-4 sm:p-5`}
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] pb-3.5">
            <h1 className="text-[1.25rem] font-bold leading-tight tracking-[-0.03em] text-white sm:text-[1.4rem]">
              Seller registration
            </h1>
            <span className="shrink-0 rounded-full bg-[rgba(94,215,200,0.11)] px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#5ed7c8]">
              Seller portal
            </span>
          </div>

          <div className="grid grid-cols-1 gap-x-3 gap-y-2.5 md:grid-cols-2">
            <label className="grid gap-1">
              <span className={fieldLabelClass}>
                Full name <span className="text-[#f7bb54]">*</span>
              </span>
              <input
                className={compactInputClass}
                value={sellerDraft.fullName}
                onChange={(event) => setSellerDraft({ ...sellerDraft, fullName: event.target.value })}
                onFocus={() => clearSellerFieldError("fullName")}
                placeholder="Showroom owner name"
              />
              {sellerFieldErrors.fullName ? <span className="text-[0.78rem] text-[#ff8a88]">{sellerFieldErrors.fullName}</span> : null}
            </label>

            <label className="grid gap-1">
              <span className={fieldLabelClass}>
                Email <span className="text-[#f7bb54]">*</span>
              </span>
              <input
                className={compactInputClass}
                type="email"
                value={sellerDraft.email}
                onChange={(event) => setSellerDraft({ ...sellerDraft, email: event.target.value })}
                onFocus={() => clearSellerFieldError("email")}
                placeholder="owner@showroom.com"
              />
              {sellerFieldErrors.email ? <span className="text-[0.78rem] text-[#ff8a88]">{sellerFieldErrors.email}</span> : null}
            </label>

            <label className="grid gap-1 md:col-span-2">
              <span className={fieldLabelClass}>
                Phone number <span className="text-[#f7bb54]">*</span>
              </span>
              <div className="grid grid-cols-[108px_minmax(0,1fr)] gap-1.5 sm:grid-cols-[145px_minmax(0,1fr)] sm:gap-2">
                <div className="relative" onClick={(event) => event.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setIsPhoneCodeOpen((current: boolean) => !current)}
                    className="flex h-10 w-full items-center justify-between gap-3 rounded-[10px] border border-[#203041] bg-[#0d1824] px-3 text-left text-[0.84rem] text-[#f3f7ff] transition hover:border-[#30445b]"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="grid h-6 w-6 shrink-0 place-items-center overflow-hidden rounded-full bg-[#07111d] ring-1 ring-white/10">
                        <img src={flagIconUrl(selectedPhoneCode.flagCode)} alt="" className="h-full w-full object-cover" />
                      </span>
                      <span className="truncate">{selectedPhoneCode.code}</span>
                    </span>
                    <span
                      className="inline-block h-2.5 w-2.5 border-r-2 border-t-2 border-[#8b99b0] transition-transform"
                      style={{ transform: isPhoneCodeOpen ? "rotate(135deg)" : "rotate(45deg)" }}
                    />
                  </button>

                  {isPhoneCodeOpen ? (
                    <div className="absolute left-0 top-[calc(100%+6px)] z-20 max-h-60 w-[min(280px,calc(100vw-3rem))] overflow-auto rounded-[12px] border border-[#203041] bg-[#0b1724] p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.4)]">
                      {countryCodeOptions.map((option: any) => (
                        <button
                          key={`${option.country}-${option.code}`}
                          type="button"
                          onClick={() => {
                            setSellerDraft({ ...sellerDraft, countryCode: option.code });
                            setIsPhoneCodeOpen(false);
                          }}
                          className={`flex w-full items-center gap-2 rounded-[8px] px-2 py-2 text-left text-[0.85rem] text-[#f3f7ff] transition hover:bg-white/5 ${
                            option.code === sellerDraft.countryCode ? "bg-white/5" : ""
                          }`}
                        >
                          <span className="grid h-6 w-6 shrink-0 place-items-center overflow-hidden rounded-full bg-[#07111d] ring-1 ring-white/10">
                            <img src={flagIconUrl(option.flagCode)} alt="" className="h-full w-full object-cover" />
                          </span>
                          <span className="min-w-0 truncate">
                            {option.country} ({option.code})
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>

                <input
                  className={compactInputClass}
                  value={sellerDraft.phone}
                  onChange={(event) => setSellerDraft({ ...sellerDraft, phone: event.target.value })}
                  onFocus={() => clearSellerFieldError("phone")}
                  placeholder="50 123 4567"
                />
              </div>
              {sellerFieldErrors.phone ? <span className="text-[0.78rem] text-[#ff8a88]">{sellerFieldErrors.phone}</span> : null}
            </label>

            <label className="grid gap-1">
              <span className={fieldLabelClass}>
                Dealership name <span className="text-[#f7bb54]">*</span>
              </span>
              <input
                className={compactInputClass}
                value={sellerDraft.dealershipName}
                onChange={(event) => setSellerDraft({ ...sellerDraft, dealershipName: event.target.value })}
                onFocus={() => clearSellerFieldError("dealershipName")}
                placeholder="Desert Motors"
              />
              {sellerFieldErrors.dealershipName ? (
                <span className="text-[0.78rem] text-[#ff8a88]">{sellerFieldErrors.dealershipName}</span>
              ) : null}
            </label>

            <label className="grid gap-1">
              <span className={fieldLabelClass}>Business type <span className="text-[#f7bb54]">*</span></span>
              <select
                className={`${compactInputClass} pr-10`}
                value={sellerDraft.businessType}
                onChange={(event) => setSellerDraft({ ...sellerDraft, businessType: event.target.value })}
              >
                <option value="Showroom">Showroom</option>
                <option value="Dealer">Dealer</option>
                <option value="Private Seller">Private Seller</option>
              </select>
            </label>

            <label className="grid gap-1 md:col-span-2">
              <span className={fieldLabelClass}>
                Social media number <span className="text-[#f7bb54]">*</span>
              </span>
              <div className="grid gap-1.5">
                {socialContacts.map((contact: any, index: number) => (
                  <div
                    key={`${contact.platform}-${index}`}
                    className={`grid gap-1.5 sm:grid-cols-[155px_minmax(0,1fr)_auto] ${
                      socialContacts.length > 1
                        ? "grid-cols-[92px_minmax(0,1fr)_auto]"
                        : "grid-cols-[106px_minmax(0,1fr)]"
                    }`}
                  >
                    <select
                      className={`${compactInputClass} pr-8`}
                      value={contact.platform}
                      onChange={(event) => updateSocialContact(index, "platform", event.target.value)}
                    >
                      {socialMediaOptions.map((platform: string) => (
                        <option key={platform} value={platform}>
                          {platform}
                        </option>
                      ))}
                    </select>
                    <input
                      className={compactInputClass}
                      value={contact.number}
                      onChange={(event) => updateSocialContact(index, "number", event.target.value)}
                      placeholder="Social media number"
                    />
                    {socialContacts.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeSocialContact(index)}
                        aria-label={`Remove social contact ${index + 1}`}
                        className="h-10 rounded-[10px] border border-white/10 bg-white/5 px-2 text-[0.72rem] font-semibold text-slate-100 transition hover:bg-white/10 sm:px-3 sm:text-[0.8rem]"
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                ))}

                <button className="h-8 w-fit rounded-lg border border-white/10 bg-white/5 px-3 text-[0.75rem] font-semibold text-slate-100 transition hover:bg-white/10" type="button" onClick={addSocialContact}>
                  Add more
                </button>
              </div>
              {sellerFieldErrors.socialMedia ? (
                <span className="text-[0.78rem] text-[#ff8a88]">{sellerFieldErrors.socialMedia}</span>
              ) : null}
            </label>

            <label className="grid gap-1">
              <span className={fieldLabelClass}>Country <span className="text-[#f7bb54]">*</span></span>
              <div className="relative" onClick={(event) => event.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => setIsCountryOpen((current: boolean) => !current)}
                  className="flex h-10 w-full items-center justify-between gap-3 rounded-[10px] border border-[#203041] bg-[#0d1824] px-3 text-left text-[0.84rem] text-[#f3f7ff] transition hover:border-[#30445b]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="grid h-6 w-6 shrink-0 place-items-center overflow-hidden rounded-full bg-[#07111d] ring-1 ring-white/10">
                      <img src={flagIconUrl(selectedCountry.flagCode)} alt="" className="h-full w-full object-cover" />
                    </span>
                    <span className="min-w-0 truncate">{selectedCountry.name}</span>
                  </span>
                  <span
                    className="inline-block h-2.5 w-2.5 border-r-2 border-t-2 border-[#8b99b0] transition-transform"
                    style={{ transform: isCountryOpen ? "rotate(135deg)" : "rotate(45deg)" }}
                  />
                </button>

                {isCountryOpen ? (
                  <div className="absolute left-0 top-[calc(100%+6px)] z-20 max-h-60 w-full min-w-[240px] overflow-auto rounded-[12px] border border-[#203041] bg-[#0b1724] p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.4)]">
                    {countryOptions.map((option: any) => (
                      <button
                        key={option.name}
                        type="button"
                        onClick={() => {
                          const matchedCode = countryCodeOptions.find((entry: any) => entry.country === option.name);

                          setSellerDraft({
                            ...sellerDraft,
                            country: option.name,
                            countryCode: matchedCode?.code ?? sellerDraft.countryCode,
                          });
                          setIsCountryOpen(false);
                        }}
                        className={`flex w-full items-center gap-2 rounded-[8px] px-2 py-2 text-left text-[0.85rem] text-[#f3f7ff] transition hover:bg-white/5 ${
                          option.name === sellerDraft.country ? "bg-white/5" : ""
                        }`}
                      >
                        <span className="grid h-6 w-6 shrink-0 place-items-center overflow-hidden rounded-full bg-[#07111d] ring-1 ring-white/10">
                          <img src={flagIconUrl(option.flagCode)} alt="" className="h-full w-full object-cover" />
                        </span>
                        <span className="min-w-0 truncate">{option.name}</span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </label>

            <label className="grid gap-1">
              <span className={fieldLabelClass}>
                Address / Google Maps URL <span className="text-[#f7bb54]">*</span>
              </span>
              <div className="grid gap-1.5 sm:grid-cols-[minmax(0,1fr)_auto]">
                <input
                  className={compactInputClass}
                  value={sellerDraft.address}
                  onChange={(event) => setSellerDraft({ ...sellerDraft, address: event.target.value })}
                  onFocus={() => clearSellerFieldError("address")}
                  placeholder="Google Maps URL or full street address"
                />
                <button className="h-10 rounded-[10px] border border-white/10 bg-white/5 px-3 text-[0.75rem] font-semibold text-slate-100 transition hover:bg-white/10" type="button" onClick={useCurrentLocation}>
                  Use location
                </button>
              </div>
              {sellerFieldErrors.address ? <span className="text-[0.78rem] text-[#ff8a88]">{sellerFieldErrors.address}</span> : null}
            </label>

            <label className="grid gap-1">
              <span className={fieldLabelClass}>
                Password <span className="text-[#f7bb54]">*</span>
              </span>
              <input
                className={compactInputClass}
                type="password"
                value={sellerDraft.password}
                onChange={(event) => setSellerDraft({ ...sellerDraft, password: event.target.value })}
                onFocus={() => clearSellerFieldError("password")}
                placeholder="Create a password"
              />
              {sellerFieldErrors.password ? <span className="text-[0.78rem] text-[#ff8a88]">{sellerFieldErrors.password}</span> : null}
            </label>

            <label className="grid gap-1">
              <span className={fieldLabelClass}>
                Confirm password <span className="text-[#f7bb54]">*</span>
              </span>
              <input
                className={compactInputClass}
                type="password"
                value={sellerDraft.confirmPassword}
                onChange={(event) =>
                  setSellerDraft({
                    ...sellerDraft,
                    confirmPassword: event.target.value,
                  })
                }
                onFocus={() => clearSellerFieldError("confirmPassword")}
                placeholder="Repeat password"
              />
              {sellerFieldErrors.confirmPassword ? (
                <span className="text-[0.78rem] text-[#ff8a88]">{sellerFieldErrors.confirmPassword}</span>
              ) : null}
            </label>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-white/[0.07] pt-4 sm:flex-row sm:justify-end">
            <button className={`${secondaryButtonClass} h-10 sm:min-w-[110px]`} type="button"
              onClick={() => {
                setSellerDraft(emptySellerDraft);
                setSocialContacts([{ ...emptySocialContact }]);
                setToastMessage("Seller form reset.");
                setOtpInput("");
                setDebugOtp("");
                setOtpStatus("");
                setOtpRequestId(null);
                setIsOtpPanelOpen(false);
                setOtpCountdown(0);
                setSellerFieldErrors({});
              }}
            >
              Reset
            </button>
            <button className={`${primaryButtonClass} h-10 sm:min-w-[150px]`} type="submit" disabled={isSendingOtp}>
              {isSendingOtp ? "Sending OTP..." : "Send OTP"}
            </button>
          </div>
        </form>

        {isOtpPanelOpen ? (
          <div
            className="fixed inset-0 z-50 grid min-h-[100dvh] w-full place-items-center overflow-x-hidden overflow-y-auto bg-[rgba(3,8,16,0.74)] p-3 backdrop-blur-[10px]"
            role="presentation"
            onClick={() => setIsOtpPanelOpen(false)}
          >
            <section
              className={`${authSurfaceClass} max-w-[420px] rounded-[20px] p-4 sm:p-5`}
              role="dialog"
              aria-modal="true"
              aria-labelledby="otp-modal-title"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="grid gap-1">
                  <span className="inline-flex w-fit rounded-full bg-[rgba(94,215,200,0.12)] px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[#5ed7c8]">
                    Email OTP
                  </span>
                  <h3 id="otp-modal-title" className="text-[1.25rem] font-black leading-tight tracking-[-0.04em]">
                    Verify the seller email
                  </h3>
                  <p className="text-[0.85rem] leading-6 text-[#9fb0ce]">Enter the one-time code to continue.</p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOtpPanelOpen(false)}
                  aria-label="Close OTP modal"
                  className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-[1.4rem] leading-none text-slate-100 transition hover:bg-white/10"
                >
                  x
                </button>
              </div>

              <div className="mt-4 grid gap-2">
                {debugOtp ? (
                  <div className="rounded-[10px] border border-[#5ed7c8]/12 bg-[#5ed7c8]/8 px-3 py-2 text-[0.82rem] font-semibold text-[#5ed7c8]">
                    Dev OTP: {debugOtp}
                  </div>
                ) : null}
                {otpStatus ? (
                  <div className="rounded-[10px] border border-white/10 bg-white/5 px-3 py-2 text-[0.82rem] text-slate-100">
                    {otpStatus}
                  </div>
                ) : null}
                <p className="text-[0.85rem] leading-6 text-[#9fb0ce]">
                  Sent to <strong className="text-[#f3f7ff]">{sellerDraft.email || "your email"}</strong>
                  {otpCountdown > 0 ? ` - expires in ${otpCountdown}s` : " - expired"}
                </p>
              </div>

              <div className="mt-4 grid gap-4">
                <label className="grid gap-1.5">
                  <span className={fieldLabelClass}>
                    Enter OTP <span className="text-[#f7bb54]">*</span>
                  </span>
                  <input
                    className={compactInputClass}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={otpInput}
                    onChange={(event) => setOtpInput(event.target.value)}
                    placeholder="6-digit code"
                  />
                </label>

                <div className="flex flex-wrap gap-3">
                  <button
                    className={primaryButtonClass}
                    type="button"
                    onClick={verifySellerOtp}
                    disabled={isVerifyingOtp || isCompletingRegistration}
                  >
                    {isVerifyingOtp || isCompletingRegistration ? "Verifying..." : "Verify OTP"}
                  </button>
                  <button
                    className={secondaryButtonClass}
                    type="button"
                    onClick={resendSellerOtp}
                    disabled={otpCountdown > 0 || isSendingOtp || isVerifyingOtp || isCompletingRegistration}
                  >
                    {isSendingOtp ? "Sending..." : "Resend OTP"}
                  </button>
                </div>
              </div>
            </section>
          </div>
        ) : null}
      </section>
    </main>
  );
}

export function SellerLoginPage({ pageState }: SellerLoginPageProps) {
  const {
    navigate,
    loginDraft,
    setLoginDraft,
    handleSellerLogin,
    isLoggingIn,
    isForgotPasswordOpen,
    setIsForgotPasswordOpen,
    forgotPasswordDraft,
    setForgotPasswordDraft,
    forgotPasswordResetLink,
    setForgotPasswordResetLink,
    isSendingForgotPassword,
    handleForgotPassword,
    setToastMessage,
  } = pageState as any;

  return (
    <main className={centeredAuthShellClass}>
      <section className={`${authPanelClass} grid gap-4 p-4 sm:p-5`}>
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex w-fit rounded-full bg-[rgba(94,215,200,0.12)] px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-[#5ed7c8]">
            Seller login
          </span>
          <div className="flex items-center gap-2 text-[0.72rem] font-semibold">
            <button
              type="button"
              onClick={() => navigate("/broker-login")}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-slate-100 transition hover:bg-white/10"
            >
              Broker
            </button>
            <button
              type="button"
              onClick={() => navigate("/admin-login")}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-slate-100 transition hover:bg-white/10"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => navigate("/seller-registration")}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-slate-100 transition hover:bg-white/10"
            >
              Register
            </button>
          </div>
        </div>

        <div className="grid gap-2">
          <h1 className="text-[1.9rem] font-black leading-[0.95] tracking-[-0.05em] text-white sm:text-[2.15rem]">
            Seller login
          </h1>
          <p className="max-w-[28ch] text-[0.88rem] leading-6 text-[#9fb0ce]">
            Use your seller email and password.
          </p>
        </div>

        <form onSubmit={handleSellerLogin} className="grid gap-3">
          <label className="grid gap-1.5">
            <span className={fieldLabelClass}>
              Email <span className="text-[#f7bb54]">*</span>
            </span>
            <input
              className={compactInputClass}
              type="email"
              value={loginDraft.email}
              onChange={(event) => setLoginDraft((current: any) => ({ ...current, email: event.target.value }))}
              placeholder="seller@email.com"
            />
          </label>

          <label className="grid gap-1.5">
            <span className={fieldLabelClass}>
              Password <span className="text-[#f7bb54]">*</span>
            </span>
            <input
              className={compactInputClass}
              type="password"
              value={loginDraft.password}
              onChange={(event) => setLoginDraft((current: any) => ({ ...current, password: event.target.value }))}
              placeholder="Password"
            />
          </label>

          <div className={footerToggleRowClass}>
            <label className={rememberMeClass}>
              <input
                type="checkbox"
                className="m-0 h-3.5 w-3.5 shrink-0 cursor-pointer accent-[#5fd0ff]"
                checked={loginDraft.rememberMe}
                onChange={(event) =>
                  setLoginDraft((current: any) => ({
                    ...current,
                    rememberMe: event.target.checked,
                  }))
                }
              />
              <span className="leading-none">Remember me</span>
            </label>
            <button
              className="shrink-0 whitespace-nowrap text-[0.84rem] font-medium text-[#62cdf6] transition hover:text-white sm:ml-auto"
              type="button"
              onClick={() => {
                setForgotPasswordDraft({ email: loginDraft.email.trim() });
                setForgotPasswordResetLink("");
                setIsForgotPasswordOpen(true);
              }}
            >
              Forgot Password?
            </button>
          </div>

          <button className={primaryButtonClass} type="submit" disabled={isLoggingIn}>
            {isLoggingIn ? "Signing in..." : "Login"}
          </button>
        </form>
      </section>

      {isForgotPasswordOpen ? (
        <div className="fixed inset-0 z-50 grid min-h-[100dvh] w-[100vw] min-w-[100vw] place-items-center overflow-x-hidden overflow-y-auto bg-[rgba(3,8,16,0.74)] p-3 backdrop-blur-[10px]">
          <section
            className={`${authPanelClass} max-w-[420px] rounded-[24px] p-5`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="forgot-modal-title"
          >
              <div className="flex items-start justify-between gap-4">
                <div className="grid gap-1.5">
                  <span className="inline-flex w-fit rounded-full bg-[rgba(94,215,200,0.12)] px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-[#5ed7c8]">
                    Reset access
                  </span>
                  <h2 id="forgot-modal-title" className="text-[1.3rem] font-black leading-tight tracking-[-0.04em] text-white">
                    Forgot your password?
                  </h2>
                </div>
              <button
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-[1.4rem] leading-none text-slate-100 transition hover:bg-white/10"
                type="button"
                onClick={() => setIsForgotPasswordOpen(false)}
                aria-label="Close forgot password modal"
              >
                x
              </button>
            </div>

            <p className="mt-3 text-[0.9rem] leading-6 text-[#9fb0ce]">
              Enter your seller email and we will send a password reset link.
            </p>

            <form onSubmit={handleForgotPassword} className="mt-4 grid gap-4">
              <label className="grid gap-1.5">
                <span className={fieldLabelClass}>
                  Email <span className="text-[#f7bb54]">*</span>
                </span>
                <input
                  type="email"
                  value={forgotPasswordDraft.email}
                  onChange={(event) => setForgotPasswordDraft({ email: event.target.value })}
                  placeholder="seller@email.com"
                  className={inputClass}
                />
              </label>

              {forgotPasswordResetLink ? (
                <div className="grid gap-3 rounded-[16px] border border-[#5ed7c8]/12 bg-[#5ed7c8]/8 p-3">
                  <span className="text-[0.9rem] font-bold text-slate-100">Reset link</span>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                    <input
                      type="text"
                      value={forgotPasswordResetLink}
                      readOnly
                      className={inputClass}
                    />
                    <button
                      className={secondaryButtonClass}
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(forgotPasswordResetLink);
                        setToastMessage("Reset link copied.");
                      }}
                    >
                      Copy
                    </button>
                  </div>
                  <small className="text-[0.8rem] leading-5 text-[#9fb0ce]">
                    Use this link in development until email delivery is configured.
                  </small>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-3">
                <button className={`${primaryButtonClass} min-w-[152px]`} type="submit" disabled={isSendingForgotPassword}>
                  {isSendingForgotPassword ? "Sending..." : "Send reset link"}
                </button>
                <button className={secondaryButtonClass} type="button" onClick={() => setIsForgotPasswordOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}
    </main>
  );
}

export function BrokerLoginPage({ pageState }: BrokerLoginPageProps) {
  const {
    navigate,
    brokerLoginDraft,
    setBrokerLoginDraft,
    handleBrokerLogin,
    isBrokerLoggingIn,
  } = pageState as any;

  return (
    <main className={centeredAuthShellClass}>
      <section className={`${authPanelClass} grid gap-4 p-4 sm:p-5`}>
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex w-fit rounded-full bg-[rgba(94,215,200,0.12)] px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-[#5ed7c8]">
            Broker login
          </span>
          <div className="flex items-center gap-2 text-[0.72rem] font-semibold">
            <button
              type="button"
              onClick={() => navigate("/seller-login")}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-slate-100 transition hover:bg-white/10"
            >
              Seller
            </button>
            <button
              type="button"
              onClick={() => navigate("/admin-login")}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-slate-100 transition hover:bg-white/10"
            >
              Admin
            </button>
          </div>
        </div>

        <div className="grid gap-2">
          <h1 className="text-[1.9rem] font-black leading-[0.95] tracking-[-0.05em] text-white sm:text-[2.15rem]">
            Broker login
          </h1>
          <p className="max-w-[28ch] text-[0.88rem] leading-6 text-[#9fb0ce]">
            Use your broker email and password.
          </p>
        </div>

        <form onSubmit={handleBrokerLogin} className="grid gap-3">
          <label className="grid gap-1.5">
            <span className={fieldLabelClass}>
              Email <span className="text-[#f7bb54]">*</span>
            </span>
            <input
              className={compactInputClass}
              type="email"
              value={brokerLoginDraft.email}
              onChange={(event) => setBrokerLoginDraft((current: any) => ({ ...current, email: event.target.value }))}
              placeholder="broker@email.com"
            />
          </label>

          <label className="grid gap-1.5">
            <span className={fieldLabelClass}>
              Password <span className="text-[#f7bb54]">*</span>
            </span>
            <input
              className={compactInputClass}
              type="password"
              value={brokerLoginDraft.password}
              onChange={(event) => setBrokerLoginDraft((current: any) => ({ ...current, password: event.target.value }))}
              placeholder="Password"
            />
          </label>

          <label className={rememberMeClass}>
            <input
              type="checkbox"
              className="m-0 h-3.5 w-3.5 shrink-0 cursor-pointer accent-[#5fd0ff]"
              checked={brokerLoginDraft.rememberMe}
              onChange={(event) =>
                setBrokerLoginDraft((current: any) => ({
                  ...current,
                  rememberMe: event.target.checked,
                }))
              }
            />
            <span className="leading-none">Remember me</span>
          </label>

          <button className={primaryButtonClass} type="submit" disabled={isBrokerLoggingIn}>
            {isBrokerLoggingIn ? "Signing in..." : "Login"}
          </button>
        </form>
      </section>
    </main>
  );
}

export function AdminLoginPage({ pageState }: AdminLoginPageProps) {
  const { navigate, adminLoginDraft, setAdminLoginDraft, handleAdminLogin, isAdminLoggingIn } = pageState as any;

  return (
    <main className={centeredAuthShellClass}>
      <section className={`${authPanelClass} grid gap-4 p-4 sm:p-5`}>
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex w-fit rounded-full bg-[rgba(94,215,200,0.12)] px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-[#5ed7c8]">
            Super admin login
          </span>
          <div className="flex items-center gap-2 text-[0.72rem] font-semibold">
            <button
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-slate-100 transition hover:bg-white/10"
              type="button"
              onClick={() => navigate("/seller-login")}
            >
              Seller
            </button>
            <button
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-slate-100 transition hover:bg-white/10"
              type="button"
              onClick={() => navigate("/broker-login")}
            >
              Broker
            </button>
            <button
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-slate-100 transition hover:bg-white/10"
              type="button"
              onClick={() => navigate("/seller-registration")}
            >
              Register
            </button>
          </div>
        </div>

        <div className="grid gap-2">
          <h1 className="text-[1.9rem] font-black leading-[0.95] tracking-[-0.05em] text-white sm:text-[2.05rem]">
            Admin sign in
          </h1>
          <p className="max-w-[28ch] text-[0.85rem] leading-6 text-[#9fb0ce]">
            Sign in to review sellers, approvals, and platform settings.
          </p>
        </div>

        <form onSubmit={handleAdminLogin} className="grid gap-3">
          <label className="grid gap-1.5">
            <span className={fieldLabelClass}>
              Email <span className="text-[#f7bb54]">*</span>
            </span>
            <input
              type="email"
              value={adminLoginDraft.email}
              onChange={(event) => setAdminLoginDraft((current: any) => ({ ...current, email: event.target.value }))}
              placeholder="admin@email.com"
              className={compactInputClass}
            />
          </label>

          <label className="grid gap-1.5">
            <span className={fieldLabelClass}>
              Password <span className="text-[#f7bb54]">*</span>
            </span>
            <input
              type="password"
              value={adminLoginDraft.password}
              onChange={(event) =>
                setAdminLoginDraft((current: any) => ({
                  ...current,
                  password: event.target.value,
                }))
              }
              placeholder="Password"
              className={compactInputClass}
            />
          </label>

          <label className={rememberMeClass}>
            <input
              type="checkbox"
              checked={adminLoginDraft.rememberMe}
              onChange={(event) =>
                setAdminLoginDraft((current: any) => ({
                  ...current,
                  rememberMe: event.target.checked,
                }))
              }
              className="h-3.5 w-3.5 shrink-0 rounded border border-[#3c4f68] bg-[#0b1724] accent-[#5ed7c8]"
            />
            <span className="leading-none">Remember me</span>
          </label>

          <button
            className="h-10 rounded-xl bg-gradient-to-b from-[#ffd27e] to-[#f7bb54] text-[0.85rem] font-bold text-slate-950 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
            disabled={isAdminLoggingIn}
          >
            {isAdminLoggingIn ? "Signing in..." : "Enter admin console"}
          </button>
        </form>
      </section>
    </main>
  );
}
