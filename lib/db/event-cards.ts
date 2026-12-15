import prisma from "./prisma";
import type { Prisma } from "@/lib/generated/prisma";

const CARD_PAGE_SIZE = 12;

export function parsePage(value?: string | null) {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 && page <= Math.floor(2147483647 / CARD_PAGE_SIZE)
    ? page : 1;
}

// Both server-rendered results and interactive filters use this public projection.
// Always constrain status here, independently of the general events API.
export async function getEventCards(page: number, search: string, categoryId: string) {
  const where: Prisma.EventWhereInput = { status: "PUBLISHED" };
  if (categoryId) where.categoryId = categoryId;
  if (search) {
    const contains = { contains: search, mode: "insensitive" as const };
    where.OR = [{ title: contains }, { city: contains }, { venueName: contains }];
  }

  const [events, total] = await Promise.all([
    prisma.event.findMany({
      where,
      select: {
        id: true, title: true, banner: true, summary: true,
        startDate: true, endDate: true, eventType: true, price: true,
        isOnline: true, city: true, venueName: true, status: true,
        category: { select: { name: true } },
      },
      orderBy: [{ startDate: "asc" }, { id: "asc" }],
      skip: (page - 1) * CARD_PAGE_SIZE,
      take: CARD_PAGE_SIZE,
    }),
    prisma.event.count({ where }),
  ]);

  const data = events.map(event => ({
    ...event,
    banner: event.banner && /^(https?:\/\/|\/)/.test(event.banner) ? event.banner : null,
    summary: event.summary?.slice(0, 140) || null,
    startDate: event.startDate.toISOString(),
    endDate: event.endDate.toISOString(),
  }));
  return {
    data,
    pagination: { page, pageSize: CARD_PAGE_SIZE, total, totalPages: Math.ceil(total / CARD_PAGE_SIZE) },
  };
}

export type EventCardData = Awaited<ReturnType<typeof getEventCards>>["data"][number];
