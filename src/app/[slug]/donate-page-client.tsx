"use client";

import { useState, useEffect } from "react";
import { StreamerHero, StatsStrip, SupportersFeed, FAQList, TrustBand } from "./components";
import { DonateForm } from "./donate-form";
import { getAbsoluteUrl } from "@/lib/utils";

export function DonatePageClient({
  profile,
  donations,
  stats,
  devMock,
}: {
  profile: {
    slug: string;
    displayName: string;
    minAmount: number;
    currency: string;
    promptPayId: string | null;
    avatarUrl?: string | null;
    coverUrl?: string | null;
    bgUrl?: string | null;
    bgColor?: string | null;
  };
  donations: Array<{
    donorName: string;
    amount: number;
    message: string;
    createdAt: Date;
  }>;
  stats: {
    raised: number;
    supporters: number;
    avgTip: number;
  };
  devMock: boolean;
}) {
  const [isMounted, setIsMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    setIsMobile(window.innerWidth < 1024);
    const check = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const formPanel = profile.promptPayId ? (
    <DonateForm
      slug={profile.slug}
      minAmount={profile.minAmount}
      currency={profile.currency}
      devMock={devMock}
      displayName={profile.displayName}
    />
  ) : (
    <div className="card text-center p-6">
      <p style={{ color: "var(--warn)", fontWeight: 600 }}>
        This streamer hasn’t finished setting up donations yet.
      </p>
    </div>
  );

  const activeLayout = !isMounted ? "desktop" : isMobile ? "mobile" : "desktop";

  const absoluteBg = getAbsoluteUrl(profile.bgUrl);
  const bgStyle = {
    backgroundColor: profile.bgColor || "var(--bg)",
    ...(absoluteBg ? {
      backgroundImage: `url("${absoluteBg}")`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundAttachment: "fixed",
    } : {}),
  } as React.CSSProperties;

  return (
    <div className="w-full min-h-screen" style={bgStyle}>
      {activeLayout === "mobile" ? (
        <div className="dp dp-mobile" style={{ background: "transparent" }}>
          <StreamerHero 
            displayName={profile.displayName} 
            slug={profile.slug} 
            avatarUrl={profile.avatarUrl} 
            coverUrl={profile.coverUrl} 
          />
          <StatsStrip raised={stats.raised} supporters={stats.supporters} avgTip={stats.avgTip} />
          <div style={{ height: 6 }} />
          {formPanel}
          <div style={{ height: 18 }} />
          <div style={{ margin: "0 16px" }}>
            <SupportersFeed donations={donations} />
          </div>
          <div style={{ height: 14 }} />
          <div style={{ margin: "0 16px" }}>
            <FAQList />
          </div>
          <TrustBand />
        </div>
      ) : (
        <div className="dp dp-desktop" style={{ background: "transparent" }}>
          <div className="left-col">
            <StreamerHero 
              displayName={profile.displayName} 
              slug={profile.slug} 
              avatarUrl={profile.avatarUrl} 
              coverUrl={profile.coverUrl} 
            />
            <StatsStrip raised={stats.raised} supporters={stats.supporters} avgTip={stats.avgTip} />
            <SupportersFeed donations={donations} />
            <FAQList />
          </div>
          <div className="right-col">
            {formPanel}
            <TrustBand />
          </div>
        </div>
      )}
    </div>
  );
}
