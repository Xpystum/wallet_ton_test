<?php

use Inertia\Testing\AssertableInertia;

it('renders Onboarding page on index', function () {
    $this->get(route('wallet.index'))
        ->assertStatus(200)
        ->assertInertia(fn (AssertableInertia $page) => $page->component('Onboarding'));
});

it('renders Dashboard page', function () {
    $this->get(route('wallet.dashboard'))
        ->assertStatus(200)
        ->assertInertia(fn (AssertableInertia $page) => $page->component('Dashboard'));
});

it('renders Send page', function () {
    $this->get(route('wallet.send'))
        ->assertStatus(200)
        ->assertInertia(fn (AssertableInertia $page) => $page->component('Send'));
});

it('renders Receive page', function () {
    $this->get(route('wallet.receive'))
        ->assertStatus(200)
        ->assertInertia(fn (AssertableInertia $page) => $page->component('Receive'));
});
