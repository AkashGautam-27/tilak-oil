"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function DeliveryRootRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace("/delivery/dashboard"); }, [router]);
  return null;
}
