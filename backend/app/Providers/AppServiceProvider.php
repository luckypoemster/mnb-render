<?php

namespace App\Providers;

use App\Models\Blog;
use App\Models\CategoryBlog;
use App\Observers\FrontendRebuildObserver;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Blog::observe(FrontendRebuildObserver::class);
        CategoryBlog::observe(FrontendRebuildObserver::class);
    }
}
