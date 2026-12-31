export const dynamic = "force-dynamic";
import { notFound, redirect } from "next/navigation";
import { fetchAllBlogs, fetchCategories, PAGE_SIZE } from "@/lib/api";
import BlogHomePage from "@/components/BlogHomePage";



export default async function BlogPage({ params }: { params: { page: string } }) {
    if (!/^\d+$/.test(params.page)) notFound();
    const n = parseInt(params.page, 10);
    if (n === 1) redirect("/");
    const allBlogs = await fetchAllBlogs();
    const totalPages = Math.max(1, Math.ceil(allBlogs.length / PAGE_SIZE));
    if (n < 1 || n > totalPages) notFound();
    const categories = await fetchCategories();
    return (
        <BlogHomePage
            pageBlogs={allBlogs.slice((n - 1) * PAGE_SIZE, n * PAGE_SIZE)}
            categories={categories}
            currentPage={n}
            totalPages={totalPages}
        />
    );
}
