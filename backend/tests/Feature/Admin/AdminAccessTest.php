<?php

declare(strict_types=1);

use App\Models\Email;
use App\Models\User;
use Illuminate\Routing\Route as RegisteredRoute;
use Illuminate\Support\Facades\Route;

it('A1: refuses a visitor and a user without the admin role on every admin route', function (): void {
    seedAdminRole();
    $email = Email::factory()->create();
    $user = User::factory()->create();
    // Read from the router, so a new admin route is covered the day it is added.
    $routes = collect(Route::getRoutes()->getRoutes())
        ->filter(fn (RegisteredRoute $route): bool => str_starts_with($route->uri(), 'api/admin'));
    expect($routes->count())->toBeGreaterThan(8);

    foreach ($routes as $route) {
        $address = '/'.str_replace('{email}', (string) $email->id, $route->uri());
        $this->app['auth']->forgetGuards();
        $this->json($route->methods()[0], $address)->assertUnauthorized();
        $this->actingAs($user)->json($route->methods()[0], $address)->assertForbidden();
    }
});
