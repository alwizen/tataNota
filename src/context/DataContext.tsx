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
import type {
  CatalogItem,
  Client,
  Invoice,
  LayoutTemplateDoc,
} from "@/types";

interface DataContextType {
  clients: Client[];
  clientsMap: Record<string, Client>;
  invoices: Invoice[];
  layouts: LayoutTemplateDoc[];
  layoutsMap: Record<string, LayoutTemplateDoc>;
  catalogItems: CatalogItem[];
  loadingClients: boolean;
  loadingInvoices: boolean;
  loadingLayouts: boolean;
  loadingCatalog: boolean;
  catalogError: string | null;
  loading: boolean;
}

const DataContext = createContext<DataContextType>({
  clients: [],
  clientsMap: {},
  invoices: [],
  layouts: [],
  layoutsMap: {},
  catalogItems: [],
  loadingClients: true,
  loadingInvoices: true,
  loadingLayouts: true,
  loadingCatalog: true,
  catalogError: null,
  loading: true,
});

export const useData = () => useContext(DataContext);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  const [clients, setClients] = useState<Client[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [layouts, setLayouts] = useState<LayoutTemplateDoc[]>([]);
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [loadedUid, setLoadedUid] = useState<{
    clients: string | null;
    invoices: string | null;
    layouts: string | null;
    catalog: string | null;
  }>({ clients: null, invoices: null, layouts: null, catalog: null });

  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!uid || !db) {
      return;
    }

    // Subscribe to collections in parallel so IndexedDB cache paints instantly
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

    const unsubCatalog = onSnapshot(
      query(collection(db, "catalog_items"), where("userId", "==", uid)),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }) as CatalogItem)
          .sort((a, b) => (a.name || "").localeCompare(b.name || "", "id"));
        setCatalogItems(list);
        setCatalogError(null);
        setLoadedUid((prev) => ({ ...prev, catalog: uid }));
      },
      (err) => {
        console.error("Catalog listener error:", err);
        const code = (err as { code?: string })?.code || "unknown";
        setCatalogError(code);
        setLoadedUid((prev) => ({ ...prev, catalog: uid }));
      }
    );

    return () => {
      unsubClients();
      unsubInvoices();
      unsubLayouts();
      unsubCatalog();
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
  const loadingCatalog = Boolean(uid) && loadedUid.catalog !== uid;
  const loading = loadingClients || loadingInvoices || loadingLayouts;

  const value = useMemo<DataContextType>(
    () => ({
      clients: uid ? clients : [],
      clientsMap: uid ? clientsMap : {},
      invoices: uid ? invoices : [],
      layouts: uid ? layouts : [],
      layoutsMap: uid ? layoutsMap : {},
      catalogItems: uid ? catalogItems : [],
      loadingClients,
      loadingInvoices,
      loadingLayouts,
      loadingCatalog,
      catalogError: uid ? catalogError : null,
      loading,
    }),
    [
      uid,
      clients,
      clientsMap,
      invoices,
      layouts,
      layoutsMap,
      catalogItems,
      loadingClients,
      loadingInvoices,
      loadingLayouts,
      loadingCatalog,
      catalogError,
      loading,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
