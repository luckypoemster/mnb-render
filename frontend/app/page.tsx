export const dynamic = "force-dynamic";
import { fetchAllBlogs, fetchCategories, PAGE_SIZE } from "@/lib/api";
import BlogHomePage from "@/components/BlogHomePage";

export default async function Home() {
    const allBlogs = await fetchAllBlogs();
    const categories = await fetchCategories();
    const totalPages = Math.max(1, Math.ceil(allBlogs.length / PAGE_SIZE));
    return (
        <BlogHomePage
            pageBlogs={allBlogs.slice(0, PAGE_SIZE)}
            categories={categories}
            currentPage={1}
            totalPages={totalPages}
        />
    );
}
