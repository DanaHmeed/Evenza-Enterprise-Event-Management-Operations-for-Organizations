// app/(root)/events/page.tsx
import { Suspense } from "react";
import { getEventCards, parsePage } from "@/lib/db/event-cards";
import prisma from "@/lib/db/prisma";
import { unstable_cache } from "next/cache";
import EventsClient from "./EventsClient";
import EventsLoadingSkeleton from "./EventsLoadingSkeleton";

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

const getCategories = unstable_cache(
  async () => {
    return prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });
  },
  ["event-categories"],
  { revalidate: 300, tags: ["categories"] }
);

// Only the public first page is shared. Searches, filters and subsequent
// pages query Prisma directly. Writes expire the listing tag immediately.
const getFirstPage = unstable_cache(
  () => getEventCards(1, "", ""),
  ["published-event-cards-v1"],
  { revalidate: 30, tags: ["events", "categories"] }
);

async function EventsData({ page, search, categoryId }: {
  page: number;
  search: string;
  categoryId: string;
}) {
  const [{ data, pagination }, categories] = await Promise.all([
    page === 1 && !search && !categoryId ? getFirstPage() : getEventCards(page, search, categoryId),
    getCategories(),
  ]);

  return (
    <EventsClient
      key={JSON.stringify([page, search, categoryId])}
      initialEvents={data}
      initialSearch={search}
      initialCategory={categoryId}
      categories={categories}
      pagination={pagination}
    />
  );
}

export default async function EventsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? "";
  const page = parsePage(first(params.page));
  const search = first(params.search).trim();
  const categoryId = first(params.categoryId);
  const listing = <EventsData page={page} search={search} categoryId={categoryId} />;

  // Return the first banner preload with the initial HTML instead of
  // streaming it behind the skeleton and the hydration scripts.
  if (page === 1 && !search && !categoryId) return listing;
  return <Suspense fallback={<EventsLoadingSkeleton />}>{listing}</Suspense>;
}
