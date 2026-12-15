// app/(root)/events/EventsClient.tsx
"use client";

import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { Search, Loader2, X } from "lucide-react";
import EventCard from "@/app/(root)/events/EventCard";

import type { EventCardData } from "@/lib/db/event-cards";

interface Category {
  id: string;
  name: string;
}

interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

interface EventsClientProps {
  initialSearch: string;
  initialCategory: string;
  initialEvents: EventCardData[];
  categories: Category[];
  pagination: Pagination;
}

export default function EventsClient({
  initialSearch,
  initialCategory,
  initialEvents,
  categories,
  pagination: initialPagination,
}: EventsClientProps) {
  const [events, setEvents] = useState(initialEvents);
  const [pagination, setPagination] = useState<Pagination>(initialPagination);
  const [pending, setPending] = useState<"search" | "more" | null>(null);
  const loadingMore = pending === "more";

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [activeSearch, setActiveSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchFocused, setSearchFocused] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const cacheRef = useRef(new Map<string, {
    data: EventCardData[];
    pagination: Pagination;
    expires: number;
  }>());

  useEffect(() => {
    if (initialPagination.page === 1) {
      cacheRef.current.set(JSON.stringify([initialSearch, initialCategory]), {
        data: initialEvents, pagination: initialPagination, expires: Date.now() + 30_000,
      });
    }
    return () => abortRef.current?.abort();
  }, [initialCategory, initialEvents, initialPagination, initialSearch]);

  const updateURL = useCallback((search: string, category: string) => {
    const urlParams = new URLSearchParams();
    if (search) urlParams.set("search", search);
    if (category) urlParams.set("categoryId", category);
    const qs = urlParams.toString();
    window.history.replaceState(null, "", `/events${qs ? `?${qs}` : ""}`);
  }, []);

  const fetchEvents = useCallback(
    async (search: string, category: string, page: number = 1, append: boolean = false) => {
      abortRef.current?.abort();
      const cacheKey = JSON.stringify([search, category]);

      const cached = cacheRef.current.get(cacheKey);
      if (!append && cached && cached.expires > Date.now()) {
        setPending(null);
        setEvents(cached.data);
        setPagination(cached.pagination);
        updateURL(search, category);
        return;
      }

      setPending(append ? "more" : "search");
      const controller = new AbortController();
      abortRef.current = controller;

      const params = new URLSearchParams();
      params.set("page", page.toString());
      params.set("view", "cards");
      if (search) params.set("search", search);
      if (category) params.set("categoryId", category);

      try {
        const res = await fetch(`/api/events?${params.toString()}`, {
          signal: controller.signal,
        });

        if (!res.ok) return;

        const data = await res.json();

        if (controller.signal.aborted) return;
        const newEvents = data.data as EventCardData[];
        const newPagination = data.pagination as Pagination;

        if (!append) {
          cacheRef.current.set(cacheKey, {
            expires: Date.now() + 30_000,
            data: newEvents,
            pagination: newPagination,
          });
        }

        if (cacheRef.current.size > 20) {
          const firstKey = cacheRef.current.keys().next().value;
          if (firstKey) cacheRef.current.delete(firstKey);
        }

        setEvents((prev) => (append ? [...prev, ...newEvents] : newEvents));
        setPagination(newPagination);
        updateURL(search, category);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        console.error("Failed to fetch events:", err);
      } finally {
        if (!controller.signal.aborted) setPending(null);
      }
    },
    [updateURL]
  );

  useEffect(() => {
    if (searchQuery.trim() === activeSearch) return;

    const timer = setTimeout(() => {
      setActiveSearch(searchQuery.trim());
      fetchEvents(searchQuery.trim(), selectedCategory);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, activeSearch, selectedCategory, fetchEvents]);

  const handleCategoryChange = useCallback(
    (catId: string) => {
      const next = selectedCategory === catId ? "" : catId;
      if (next === selectedCategory && pagination.page === 1) return;
      setSelectedCategory(next);
      fetchEvents(activeSearch, next);
    },
    [selectedCategory, activeSearch, pagination.page, fetchEvents]
  );

  const handleShowMore = useCallback(async () => {
    if (pagination.page >= pagination.totalPages || loadingMore) return;
    await fetchEvents(activeSearch, selectedCategory, pagination.page + 1, true);
  }, [pagination, activeSearch, selectedCategory, loadingMore, fetchEvents]);

  const clearSearch = useCallback(() => {
    setSearchQuery("");
    setActiveSearch("");
    fetchEvents("", selectedCategory);
  }, [selectedCategory, fetchEvents]);

  const clearCategory = useCallback(() => {
    setSelectedCategory("");
    fetchEvents(activeSearch, "");
  }, [activeSearch, fetchEvents]);

  const clearAll = useCallback(() => {
    setSearchQuery("");
    setActiveSearch("");
    setSelectedCategory("");
    fetchEvents("", "");
  }, [fetchEvents]);

  const hasMore = pagination.page < pagination.totalPages;
  const hasFilters = !!(activeSearch || selectedCategory);
  const isLoading = pending === "search";

  const categoryButtons = useMemo(
    () =>
      categories.map((cat) => (
        <button
          key={cat.id}
          aria-pressed={selectedCategory === cat.id}
          onClick={() => handleCategoryChange(cat.id)}
          style={{
            padding: "8px 18px",
            fontSize: "13px",
            fontWeight: 500,
            fontFamily: "'DM Sans', sans-serif",
            borderRadius: "3px",
            border: "none",
            cursor: "pointer",
            background: selectedCategory === cat.id ? "#1a1a1a" : "transparent",
            color: selectedCategory === cat.id ? "#fff" : "#666",
            transition: "all 0.2s ease",
          }}
        >
          {cat.name}
        </button>
      )),
    [categories, selectedCategory, handleCategoryChange]
  );

  return (
    <section
      className="w-full"
      style={{
        background: "#fafaf8",
        fontFamily: "'DM Sans', sans-serif",
        minHeight: "100vh",
      }}
    >
      <div
        style={{
          width: "100%",
          background: "#fff",
          borderBottom: "1px solid #eee",
        }}
      >
        <div
          style={{
            maxWidth: "1400px",
            margin: "0 auto",
            padding: "96px clamp(16px, 5vw, 48px) 48px",
          }}
        >
          <div className="flex items-center" style={{ gap: "12px", marginBottom: "24px" }}>
            <div
              style={{
                width: "32px",
                height: "2px",
                background: "#e63946",
              }}
            />
            <span
              style={{
                fontSize: "11px",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.2em",
                color: "#ca2b39",
              }}
            >
              Events
            </span>
          </div>

          <h1
            style={{
              fontFamily: "'serif,QuickSand, -apple-system, BlinkMacSystemFont, sans-serif",
              //fontFamily:"Rubik",
              fontSize: "clamp(2rem, 4vw, 3.25rem)",
              fontWeight: 800,
              color: "#1a1a1a",
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
              margin: "0 0 16px 0",
            }}
          >
            Discover Events
          </h1>

          <p
            style={{
              fontSize: "16px",
              color: "#707070",
              maxWidth: "480px",
              lineHeight: 1.6,
              margin: 0,
            }}
          >
            Find upcoming events and experiences that inspire you.
          </p>

          <div
            className="flex flex-col lg:flex-row lg:items-center"
            style={{ marginTop: "40px", gap: "20px" }}
          >
            <div className="relative" style={{ maxWidth: "420px", width: "100%" }}>
              <input
                type="text"
                aria-label="Search events"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                placeholder="Search events..."
                style={{
                  width: "100%",
                  padding: "12px 16px", paddingInlineEnd: 44,
                  fontSize: "14px",
                  color: "#1a1a1a",
                  background: "#fafaf8",
                  border: searchFocused ? "1px solid #1a1a1a" : "1px solid #e5e5e0",
                  borderRadius: "4px",
                  outline: "none",
                  fontFamily: "'DM Sans', sans-serif",
                  transition: "border-color 0.25s ease",
                }}
              />
              {isLoading ? (
                <Loader2
                  className="absolute top-1/2 -translate-y-1/2 animate-spin"
                  style={{
                    insetInlineEnd: "14px",
                    width: "16px",
                    height: "16px",
                    color: "#aaa",
                    pointerEvents: "none",
                  }}
                />
              ) : (
                <Search
                  className="absolute top-1/2 -translate-y-1/2"
                  style={{
                    insetInlineEnd: "14px",
                    width: "16px",
                    height: "16px",
                    color: "#aaa",
                    pointerEvents: "none",
                  }}
                />
              )}
            </div>

            <div className="flex flex-wrap items-center" style={{ gap: "6px" }}>
              <button
                aria-pressed={!selectedCategory}
                onClick={() => handleCategoryChange("")}
                style={{
                  padding: "8px 18px",
                  fontSize: "13px",
                  fontWeight: 500,
                  fontFamily: "'DM Sans', sans-serif",
                  borderRadius: "3px",
                  border: "none",
                  cursor: "pointer",
                  background: !selectedCategory ? "#1a1a1a" : "transparent",
                  color: !selectedCategory ? "#fff" : "#666",
                  transition: "all 0.2s ease",
                }}
              >
                All
              </button>
              {categoryButtons}
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          padding: "48px clamp(16px, 5vw, 48px) 96px",
        }}
      >
        {hasFilters && (
          <div
            className="flex items-center flex-wrap"
            style={{ gap: "12px", marginBottom: "32px" }}
          >
            <span style={{ fontSize: "13px", color: "#707070" }}>
              {pagination.total} result{pagination.total !== 1 ? "s" : ""}
            </span>

            {activeSearch && (
              <span
                className="inline-flex items-center"
                style={{
                  gap: "6px",
                  padding: "4px 12px",
                  fontSize: "12px",
                  color: "#555",
                  background: "#fff",
                  border: "1px solid #e5e5e0",
                  borderRadius: "3px",
                }}
              >
                &ldquo;{activeSearch}&rdquo;
                <button
                  aria-label="Clear search"
                  onClick={clearSearch}
                  style={{
                    display: "flex",
                    cursor: "pointer",
                    border: "none",
                    background: "none",
                    padding: 0,
                  }}
                >
                  <X style={{ width: "12px", height: "12px", color: "#707070" }} />
                </button>
              </span>
            )}

            {selectedCategory && (
              <span
                className="inline-flex items-center"
                style={{
                  gap: "6px",
                  padding: "4px 12px",
                  fontSize: "12px",
                  color: "#555",
                  background: "#fff",
                  border: "1px solid #e5e5e0",
                  borderRadius: "3px",
                }}
              >
                {categories.find((c) => c.id === selectedCategory)?.name}
                <button
                  aria-label="Clear category"
                  onClick={clearCategory}
                  style={{
                    display: "flex",
                    cursor: "pointer",
                    border: "none",
                    background: "none",
                    padding: 0,
                  }}
                >
                  <X style={{ width: "12px", height: "12px", color: "#707070" }} />
                </button>
              </span>
            )}
          </div>
        )}

        {events.length === 0 ? (
          <div style={{ textAlign: "center", padding: "100px 0" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                background: "#f0f0ec",
                margin: "0 auto 20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Search style={{ width: "18px", height: "18px", color: "#bbb" }} />
            </div>

            <h2
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: "20px",
                fontWeight: 600,
                color: "#1a1a1a",
                marginBottom: "8px",
              }}
            >
              No events found
            </h2>

            <p
              style={{
                fontSize: "14px",
                color: "#707070",
                maxWidth: "320px",
                margin: "0 auto 24px",
              }}
            >
              {hasFilters
                ? "Try adjusting your search or filters."
                : "No published events yet. Check back soon!"}
            </p>

            {hasFilters && (
              <button
                onClick={clearAll}
                style={{
                  padding: "10px 28px",
                  fontSize: "13px",
                  fontWeight: 600,
                  fontFamily: "'DM Sans', sans-serif",
                  background: "#1a1a1a",
                  color: "#fff",
                  border: "none",
                  borderRadius: "3px",
                  cursor: "pointer",
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div
              className="grid"
              style={{
                gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))",
                gap: "48px 32px",
              }}
            >
              {events.map((event, index) => (
                <EventCard key={event.id} event={event} leading={index === 0} />
              ))}
            </div>

            {hasMore && (
              <div style={{ textAlign: "center", marginTop: "56px" }}>
                <button
                  onClick={handleShowMore}
                  disabled={pending !== null || searchQuery.trim() !== activeSearch}
                  style={{
                    padding: "12px 40px",
                    fontSize: "13px",
                    fontWeight: 600,
                    fontFamily: "'DM Sans', sans-serif",
                    background: "transparent",
                    color: "#1a1a1a",
                    border: "1px solid #d4d4d0",
                    borderRadius: "3px",
                    cursor: loadingMore ? "default" : "pointer",
                    opacity: loadingMore ? 0.5 : 1,
                    transition: "all 0.2s ease",
                  }}
                >
                  {loadingMore ? (
                    <Loader2
                      className="animate-spin"
                      style={{
                        width: "16px",
                        height: "16px",
                        margin: "0 auto",
                      }}
                    />
                  ) : (
                    "Load More"
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}