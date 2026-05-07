"use client";

import AccountCard from "@/components/AccountCard";
import Notification from "@/components/Notification";
import Transections from "@/components/Transections";

export default function Home() {
  return (
    <section className="flex min-h-[calc(100vh-96px)] flex-col items-center py-10 sm:py-12 lg:py-14 pb-20 sm:pb-24 lg:pb-32">
      <Notification />
      <div className="grid w-full gap-6 lg:grid-cols-2 lg:items-stretch xl:gap-8">
        <Transections />
        <AccountCard />
      </div>
    </section>
  );
}
