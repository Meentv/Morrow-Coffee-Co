import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";

import { AppLayout } from "./AppLayout";
import { RouteError } from "@/components/feedback/RouteError";

const HomePage = lazy(() => import("@/pages/HomePage"));
const MenuPage = lazy(() => import("@/pages/MenuPage"));
const MenuItemDetailPage = lazy(() => import("@/pages/MenuItemDetailPage"));
const ShopPage = lazy(() => import("@/pages/ShopPage"));
const ShopDetailPage = lazy(() => import("@/pages/ShopDetailPage"));
const JournalPage = lazy(() => import("@/pages/JournalPage"));
const JournalEntryPage = lazy(() => import("@/pages/JournalEntryPage"));
const KitchenPage = lazy(() => import("@/pages/KitchenPage"));
const OrderPage = lazy(() => import("@/pages/OrderPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));
const PrivacyPage = lazy(() => import("@/pages/PrivacyPage"));
const TermsPage = lazy(() => import("@/pages/TermsPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

export const routes = [
  {
    path: "/",
    element: <AppLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "menu", element: <MenuPage /> },
      { path: "menu/:itemId", element: <MenuItemDetailPage /> },
      { path: "shop", element: <ShopPage /> },
      { path: "shop/:slug", element: <ShopDetailPage /> },
      { path: "journal", element: <JournalPage /> },
      { path: "journal/:slug", element: <JournalEntryPage /> },
      { path: "kitchen", element: <KitchenPage /> },
      { path: "order", element: <OrderPage /> },
      { path: "contact", element: <ContactPage /> },
      { path: "privacy", element: <PrivacyPage /> },
      { path: "terms", element: <TermsPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
