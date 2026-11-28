"use client";

import * as React from "react";
import { apiFetch } from "@/lib/api-client";
import type {
  GetCartResponseData,
  MeResponseData,
  UserDTO,
} from "@/types/api";

export interface CustomerToast {
  id: number;
  type: "success" | "error" | "info";
  message: string;
  actionLabel?: string;
  actionHref?: string;
}

interface CustomerContextValue {
  user: UserDTO | null;
  cartQty: number;
  toast: CustomerToast | null;
  setUser: (user: UserDTO | null) => void;
  setCartQty: (qty: number) => void;
  refreshCart: () => Promise<void>;
  refreshSession: () => Promise<UserDTO | null>;
  showToast: (toast: Omit<CustomerToast, "id">) => void;
  dismissToast: () => void;
}

const CustomerContext = React.createContext<CustomerContextValue | null>(null);

export function CustomerProvider({
  initialUser,
  initialCartQty,
  children,
}: {
  initialUser: UserDTO | null;
  initialCartQty: number;
  children: React.ReactNode;
}) {
  const [user, setUser] = React.useState<UserDTO | null>(initialUser);
  const [cartQty, setCartQty] = React.useState<number>(initialCartQty);
  const [toast, setToast] = React.useState<CustomerToast | null>(null);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismissToast = React.useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = React.useCallback(
    (nextToast: Omit<CustomerToast, "id">) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      setToast({ ...nextToast, id: Date.now() });
      timerRef.current = setTimeout(() => {
        setToast(null);
        timerRef.current = null;
      }, 3500);
    },
    []
  );

  React.useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const refreshCart = React.useCallback(async () => {
    const res = await apiFetch<GetCartResponseData>("/api/cart", {
      cache: "no-store",
    });
    if (res.success) {
      setCartQty(res.data.totalQty);
    } else if (
      res.error.code === "UNAUTHORIZED" ||
      res.error.code === "FORBIDDEN"
    ) {
      setCartQty(0);
    }
  }, []);

  const refreshSession = React.useCallback(async (): Promise<UserDTO | null> => {
    const res = await apiFetch<MeResponseData>("/api/auth/me", {
      cache: "no-store",
    });
    if (res.success) {
      setUser(res.data.user);
      return res.data.user;
    }
    setUser(null);
    setCartQty(0);
    return null;
  }, []);

  const value = React.useMemo<CustomerContextValue>(
    () => ({
      user,
      cartQty,
      toast,
      setUser,
      setCartQty,
      refreshCart,
      refreshSession,
      showToast,
      dismissToast,
    }),
    [
      user,
      cartQty,
      toast,
      refreshCart,
      refreshSession,
      showToast,
      dismissToast,
    ]
  );

  return (
    <CustomerContext.Provider value={value}>
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const ctx = React.useContext(CustomerContext);
  if (!ctx) {
    throw new Error("useCustomer wajib dipakai di dalam CustomerProvider");
  }
  return ctx;
}
