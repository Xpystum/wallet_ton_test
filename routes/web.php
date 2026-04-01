<?php

use App\Http\Controllers\WalletController;
use Illuminate\Support\Facades\Route;

Route::get('/', [WalletController::class, 'index'])->name('wallet.index');
Route::get('/dashboard', [WalletController::class, 'dashboard'])->name('wallet.dashboard');
Route::get('/send', [WalletController::class, 'send'])->name('wallet.send');
Route::get('/receive', [WalletController::class, 'receive'])->name('wallet.receive');
