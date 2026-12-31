<?php

namespace App\Observers;

use App\Models\Blog;
use App\Models\CategoryBlog;

class FrontendRebuildObserver
{
    public function saved(Blog|CategoryBlog $model): void
    {
        if ($model instanceof Blog) {
            // Draft saves must not rebuild: the frontend shows whatever the
            // API returns, so rebuilding on a draft save could publish it.
            // Trigger on: published posts, publishing, and unpublishing.
            $publishStateChanged = $model->wasChanged('is_published') && ! $model->wasRecentlyCreated;
            if (! $model->is_published && ! $publishStateChanged) {
                return;
            }
        }

        $this->trigger();
    }

    public function deleted(Blog|CategoryBlog $model): void
    {
        $this->trigger();
    }

    protected function trigger(): void
    {
        $script = '/home/hatch/workspace/mnb-api-stack/rebuild-frontend.sh';
        if (is_executable($script)) {
            exec('setsid ' . escapeshellarg($script) . ' >> /home/hatch/workspace/mnb-api-stack/rebuild.log 2>&1 < /dev/null &');
        }
    }
}
