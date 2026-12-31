"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fetchBlogs, PAGE_SIZE } from "@/lib/api";

function pageNumbers(current: number, total: number): (number | string)[] {
    const set = new Set([1, total, current - 1, current, current + 1]);
    const sorted = Array.from(set).filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
    const out: (number | string)[] = [];
    let prev = 0;
    for (const p of sorted) {
        if (p - prev > 1) out.push("…");
        out.push(p);
        prev = p;
    }
    return out;
}

export default function BlogList({ initialBlogs, category, tag, currentPage, totalPages: totalPagesProp, pageHrefPattern, pageHrefFirst }: {
    initialBlogs: any;
    category?: string;
    tag?: string;
    currentPage?: number;
    totalPages?: number;
    pageHrefPattern?: string;
    pageHrefFirst?: string;
}) {
    const linkMode = typeof pageHrefPattern === "string";
    const [blogs, setBlogs] = useState(initialBlogs.data || []);
    const [page, setPage] = useState(1);

    // The API pages at 10 posts, but the pager shows 5 per page, so fetch any
    // remaining API pages (with the same filter) and paginate client-side.
    // Link mode (homepage routes) skips this: the server already sliced.
    useEffect(() => {
        if (linkMode || !initialBlogs.links?.next) return;
        let cancelled = false;
        const loadAll = async () => {
            let all = [...(initialBlogs.data || [])];
            let next = initialBlogs.links?.next;
            let p = 1;
            while (next && !cancelled) {
                p += 1;
                const res = await fetchBlogs(p, category, tag);
                all = [...all, ...(res.data || [])];
                next = res.links?.next;
            }
            if (!cancelled) setBlogs(all);
        };
        loadAll();
        return () => {
            cancelled = true;
        };
    }, []);

    const goToPage = (p: number) => {
        setPage(p);
        document.getElementById("blog-list")?.scrollIntoView({ behavior: "smooth" });
    };

    if (blogs.length === 0) {
        return <div>No blog posts available</div>;
    }

    const totalPages = linkMode ? (totalPagesProp ?? 1) : Math.max(1, Math.ceil(blogs.length / PAGE_SIZE));
    const safePage = linkMode ? (currentPage ?? 1) : Math.min(page, totalPages);
    const visibleBlogs = linkMode ? (initialBlogs.data || []) : blogs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
    const hrefFor = (n: number) =>
        n === 1 ? (pageHrefFirst ?? "/") : (pageHrefPattern as string).replace("{n}", String(n));

    return (
        <div className="space-y-8" id="blog-list">
            {visibleBlogs.map((blog: any) => (
                <Card key={blog.id}>
                    <CardHeader>
                        <CardTitle>
                            <Link
                                href={`/blog/${blog.slug}`}
                                className="hover:underline">
                                {blog.title}
                            </Link>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {(blog.tags || "").split(",").map((tag: string) => tag.trim()).filter(Boolean).map((tag: string) => (
                                <Link key={tag} href={`/tag/${tag.trim()}`}>
                                    <Badge variant="secondary">
                                        {tag.trim()}
                                    </Badge>
                                </Link>
                            ))}
                        </div>
                    </CardContent>
                    <CardFooter className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">
                            {new Date(blog.published_at).toLocaleDateString()}
                        </span>
                        <Link href={`/category/${blog.category.slug}`}>
                            <Badge variant="secondary">
                                {blog.category.name}
                            </Badge>
                        </Link>
                    </CardFooter>
                </Card>
            ))}
            {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2">
                    {linkMode ? (
                        <>
                            {safePage > 1 ? (
                                <Button asChild variant="outline">
                                    <Link href={hrefFor(safePage - 1)}>Previous</Link>
                                </Button>
                            ) : (
                                <Button variant="outline" disabled>Previous</Button>
                            )}
                            {pageNumbers(safePage, totalPages).map((p, i) =>
                                p === "…" ? (
                                    <span key={`gap-${i}`} className="px-1 text-muted-foreground">
                                        …
                                    </span>
                                ) : (
                                    <Button key={p} asChild variant={p === safePage ? "default" : "outline"}>
                                        <Link href={hrefFor(p as number)}>{p}</Link>
                                    </Button>
                                )
                            )}
                            {safePage < totalPages ? (
                                <Button asChild variant="outline">
                                    <Link href={hrefFor(safePage + 1)}>Next</Link>
                                </Button>
                            ) : (
                                <Button variant="outline" disabled>Next</Button>
                            )}
                        </>
                    ) : (
                        <>
                            <Button variant="outline" disabled={safePage === 1} onClick={() => goToPage(safePage - 1)}>
                                Previous
                            </Button>
                            {pageNumbers(safePage, totalPages).map((p, i) =>
                                p === "…" ? (
                                    <span key={`gap-${i}`} className="px-1 text-muted-foreground">
                                        …
                                    </span>
                                ) : (
                                    <Button
                                        key={p}
                                        variant={p === safePage ? "default" : "outline"}
                                        onClick={() => goToPage(p as number)}>
                                        {p}
                                    </Button>
                                )
                            )}
                            <Button variant="outline" disabled={safePage === totalPages} onClick={() => goToPage(safePage + 1)}>
                                Next
                            </Button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
