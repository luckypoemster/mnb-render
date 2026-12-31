import axios from "axios";

// Server-side fetches (build-time prerendering) go straight to the backend on
// localhost: the sandbox egress proxy breaks axios requests to public URLs
// (Node rejects Host != proxy authority, ERR_INVALID_ARG_VALUE), and the
// browser-side fetches below never touch the proxy anyway.
const isServer = typeof window === "undefined";
const baseURL = isServer
    ? `${process.env.MNB_API_INTERNAL_URL ?? "http://127.0.0.1:8000"}/api/admin`
    : `${process.env.NEXT_PUBLIC_API_URL}/api/admin`;

const api = axios.create({
    baseURL,
    timeout: 10000, // Set a timeout of 10 seconds
    proxy: false,
});

export const fetchBlogs = async (
    page = 1,
    category?: string,
    tags?: string
) => {
    try {
        const params = new URLSearchParams({
            include: "category",
            page: page.toString(),
            sort: "-published_at",
        });

        if (category) {
            params.append("filter[category.slug]", category.toString());
        }

        if (tags) {
            params.append("filter[tags]", tags);
        }

        const response = await api.get(`/blogs?${params.toString()}`);
        if (Array.isArray(response.data?.data)) {
            response.data.data.forEach(normalizeTags);
        }
        return response.data;
    } catch (error) {
        console.error("Error fetching blogs:", error);
        return { data: [], links: { next: null } };
    }
};

export const PAGE_SIZE = 5;

export const fetchAllBlogs = async (category?: string, tags?: string) => {
    const all: any[] = [];
    for (let page = 1; page <= 100; page++) {
        const res = await fetchBlogs(page, category, tags);
        all.push(...(res.data || []));
        if (!res.links?.next) break;
    }
    return all;
};

export const fetchBlogBySlug = async (slug: string) => {
    try {
        const response = await api.get(`/blogs/${slug}?include=category`);
        return normalizeTags(response.data.data);
    } catch (error) {
        console.error("Error fetching blog by slug:", error);
        return null;
    }
};

export const fetchCategories = async () => {
    try {
        const response = await api.get("/category-blogs");
        return response.data.data;
    } catch (error) {
        console.error("Error fetching categories:", error);
        return [];
    }
};

export default api;

// The backend returns tags as a JSON array, but the template renders them
// as a comma-separated string — normalize at the API boundary so every
// consumer (list cards, detail page, tag index) sees the string form.
const normalizeTags = (blog: any) => {
    if (blog && Array.isArray(blog.tags)) blog.tags = blog.tags.join(",");
    return blog;
};
