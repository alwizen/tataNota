"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import type { Client, Invoice, LayoutTemplateDoc } from "@/types";

interface DataContextType {
  clients: Client[];
  clientsMap: Record<string, Client>;
  invoices: Invoice[];
  layouts: LayoutTemplateDoc[];
  layoutsMap: Record<string, LayoutTemplateDoc>;
  loadingClients: boolean;
  loadingInvoices: boolean;
  loadingLayouts: boolean;
  loading: boolean;
}

const DataContext = createContext<DataContextType>({
  clients: [],
  clientsMap: {},
  invoices: [],
  layouts: [],
  layoutsMap: {},
  loadingClients: true,
  loadingInvoices: true,
  loadingLayouts: true,
  loading: true,
});

export const useData = () => useContext(DataContext);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  const [clients, setClients] = useState<Client[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [layouts, setLayouts] = useState<LayoutTemplateDoc[]>([]);

  const [loadedUid, setLoadedUid] = useState<{
    clients: string | null;
    invoices: string | null;
    layouts: string | null;
  }>({ clients: null, invoices: null, layouts: null });

  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!uid || !db) {
      return;
    }

    // Subscribe to all 3 collections in parallel so IndexedDB cache paints instantly
    const unsubClients = onSnapshot(
      query(collection(db, "clients"), where("userId", "==", uid)),
      (snap) => {
        setClients(
          snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Client)
        );
        setLoadedUid((prev) => ({ ...prev, clients: uid }));
      },
      (err) => {
        console.error("Clients listener error:", err);
        setLoadedUid((prev) => ({ ...prev, clients: uid }));
      }
    );

    const unsubInvoices = onSnapshot(
      query(
        collection(db, "invoices"),
        where("userId", "==", uid),
        orderBy("createdAt", "desc")
      ),
      (snap) => {
        setInvoices(
          snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Invoice)
        );
        setLoadedUid((prev) => ({ ...prev, invoices: uid }));
      },
      (err) => {
        console.error("Invoices listener error:", err);
        setLoadedUid((prev) => ({ ...prev, invoices: uid }));
      }
    );

    const unsubLayouts = onSnapshot(
      query(collection(db, "layouts"), where("userId", "==", uid)),
      (snap) => {
        setLayouts(
          snap.docs.map((d) => ({ id: d.id, ...d.data() }) as LayoutTemplateDoc)
        );
        setLoadedUid((prev) => ({ ...prev, layouts: uid }));
      },
      (err) => {
        console.error("Layouts listener error:", err);
        setLoadedUid((prev) => ({ ...prev, layouts: uid }));
      }
    );

    return () => {
      unsubClients();
      unsubInvoices();
      unsubLayouts();
    };
  }, [uid]);

  const clientsMap = useMemo(() => {
    const map: Record<string, Client> = {};
    clients.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [clients]);

  const layoutsMap = useMemo(() => {
    const map: Record<string, LayoutTemplateDoc> = {};
    layouts.forEach((l) => {
      map[l.id] = l;
    });
    return map;
  }, [layouts]);

  const loadingClients = Boolean(uid) && loadedUid.clients !== uid;
  const loadingInvoices = Boolean(uid) && loadedUid.invoices !== uid;
  const loadingLayouts = Boolean(uid) && loadedUid.layouts !== uid;
  const loading = loadingClients || loadingInvoices || loadingLayouts;

  const value = useMemo<DataContextType>(
    () => ({
      clients: uid ? clients : [],
      clientsMap: uid ? clientsMap : {},
      invoices: uid ? invoices : [],
      layouts: uid ? layouts : [],
      layoutsMap: uid ? layoutsMap : {},
      loadingClients,
      loadingInvoices,
      loadingLayouts,
      loading,
    }),
    [
      uid,
      clients,
      clientsMap,
      invoices,
      layouts,
      layoutsMap,
      loadingClients,
      loadingInvoices,
      loadingLayouts,
      loading,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
