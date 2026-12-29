"use client";

import React from 'react';
import { Printer } from "lucide-react"

export default function PrintButton() {
    return (
        <button
            type="button"
            onClick={() => window.print()}
            aria-label="Print or save invoice as PDF"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-transparent bg-brand-gradient px-5 text-sm font-bold text-on-primary shadow-primary transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:translate-y-0"
        >
            <Printer aria-hidden="true" className="size-4" />
            Print / Save PDF
        </button>
    );
}
