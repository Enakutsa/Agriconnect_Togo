<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Mail;

class SendMailJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected string $to;
    protected string $nom;
    protected string $subject;
    protected string $html;

    public function __construct(string $to, string $nom, string $subject, string $html)
    {
        $this->to      = $to;
        $this->nom     = $nom;
        $this->subject = $subject;
        $this->html    = $html;
    }

    public function handle(): void
    {
        $to      = $this->to;
        $nom     = $this->nom;
        $subject = $this->subject;
        $html    = $this->html;

        Mail::send([], [], function ($m) use ($to, $nom, $subject, $html) {
            $m->to($to, $nom)->subject($subject)->html($html);
        });
    }
}