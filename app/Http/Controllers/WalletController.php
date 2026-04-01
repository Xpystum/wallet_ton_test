<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class WalletController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Onboarding');
    }

    public function dashboard(): Response
    {
        return Inertia::render('Dashboard');
    }

    public function send(): Response
    {
        return Inertia::render('Send');
    }

    public function receive(): Response
    {
        return Inertia::render('Receive');
    }
}
