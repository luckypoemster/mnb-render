export const dynamic = "force-dynamic";
import { fetchBlogs, fetchCategories } from "@/lib/api";
import BlogList from "@/components/BlogList";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";



export default async function TagPage({ params }: { params: { tag: string } }) {
    const blogsData = await fetchBlogs(1, undefined, params.tag);
    const categories = await fetchCategories();

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-4xl font-bold mb-8">Tag: {params.tag}</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2">
                    <BlogList initialBlogs={blogsData} tag={params.tag} />
                </div>
                <div>
                    <Card>
                        <CardHeader>
                            <CardTitle>Categories</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-2">
                                {categories.map((category: any) => (
                                    <li key={category.slug}>
                                        <Link
                                            href={`/category/${category.slug}`}>
                                            <Button
                                                variant="ghost"
                                                className="w-full justify-start">
                                                {category.name}
                                            </Button>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
