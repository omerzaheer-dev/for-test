"use client";
import React, { useEffect, useState } from "react";
import { useAccount } from "@/context/Account";

function Notification({}) {
  const [notification, setNotification] = useState(null);
  const {
    error,
    setError,
    switchingNetworkTo,
    currentAccount,
    currentNetwork,
    connectionConfirmedAt,
    activityNotification,
    setActivityNotification,
  } = useAccount();

  // Handle switching network notification
  useEffect(() => {
    if (switchingNetworkTo) {
      setNotification({
        id: "switching-network",
        message: `Switching to ${switchingNetworkTo}...`,
        type: "switching",
      });
      return;
    }
    setNotification((prev) =>
      prev?.id === "switching-network" ? null : prev,
    );
  }, [switchingNetworkTo]);

  useEffect(() => {
    if (
      switchingNetworkTo ||
      !connectionConfirmedAt ||
      !currentAccount ||
      !currentNetwork
    )
      return;

    setNotification({
      id: "switch-success",
      message: `Successfully switched to ${currentNetwork}`,
      type: "success",
    });

    const timeout = setTimeout(() => {
      setNotification((prev) => (prev?.id === "switch-success" ? null : prev));
    }, 3000);

    return () => clearTimeout(timeout);
  }, [switchingNetworkTo, connectionConfirmedAt, currentAccount, currentNetwork]);

  // Handle error from Account context
  useEffect(() => {
    if (error) {
      setNotification({
        id: "active-error",
        message: error,
        type: "error",
      });

      // Auto-dismiss error after 5 seconds
      const timeout = setTimeout(() => {
        setNotification((prev) => (prev?.id === "active-error" ? null : prev));
        setError("");
      }, 5000);

      return () => clearTimeout(timeout);
    }
  }, [error, setError]);

  useEffect(() => {
    if (!activityNotification) return;
    setNotification({
      id: "activity-notification",
      message: activityNotification,
      type: "success",
    });

    const timeout = setTimeout(() => {
      setNotification((prev) =>
        prev?.id === "activity-notification" ? null : prev,
      );
      setActivityNotification("");
    }, 3500);

    return () => clearTimeout(timeout);
  }, [activityNotification, setActivityNotification]);

  if (!notification) return null;

  const classesByType = {
    switching:
      "border-amber-300/30 bg-amber-400/10 text-amber-100 shadow-[0_0_24px_rgba(217,119,6,0.18)]",
    error:
      "border-red-300/30 bg-red-400/10 text-red-100 shadow-[0_0_24px_rgba(239,68,68,0.18)]",
    success:
      "border-emerald-300/30 bg-emerald-400/10 text-emerald-100 shadow-[0_0_24px_rgba(16,185,129,0.18)]",
  };

  const dotByType = {
    switching: "bg-amber-300",
    error: "bg-red-300",
    success: "bg-emerald-300",
  };

  const alertClass = classesByType[notification.type] ?? classesByType.success;
  const dotClass = dotByType[notification.type] ?? dotByType.success;

  return (
    <div className="mb-6 w-full max-w-6xl space-y-2 px-4">
      <div
        key={notification.id}
        className={`rounded-2xl border px-4 py-3 text-sm font-semibold animate-pulse ${alertClass}`}
      >
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${dotClass}`} />
          {notification.message}
        </div>
      </div>
    </div>
  );
}

export default Notification;
