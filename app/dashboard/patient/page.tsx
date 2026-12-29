import React from 'react';
import Link from 'next/link';
import DashboardPageHeader from '@/components/dashboard/shared/dashboard-page-header';
import DashboardSectionCard from '@/components/dashboard/shared/dashboard-section-card';
import { buttonVariants } from '@/components/ui/button';
import { 
    Calendar, 
    Stethoscope, 
    LayoutDashboard, 
    HelpCircle, 
    Clock,
    AlertCircle,
    FileText,
    Video
} from 'lucide-react';
import { getSession } from '@/lib/api/token';
import { patientAppoinment } from '@/lib/api/actions/patient/appointment';
import type { PendingBookingPayload } from '@/type/public/pendingorder';
import { cn } from '@/lib/utils';

export default async function PatientDashboard() {
    const session = await getSession();
    const patientId = session?.user?.id;

    let appointments: PendingBookingPayload[] = [];
    let errorMessage = "";

    if (patientId) {
        try {
            const result = await patientAppoinment(patientId) as
              | PendingBookingPayload[]
              | { data?: PendingBookingPayload[] };
            appointments = Array.isArray(result) ? result : result?.data ?? [];
        } catch (err) {
            errorMessage = err instanceof Error ? err.message : "Failed to load appointment history.";
        }
    }

    const totalBookings = appointments.length;
    const upcomingBookings = appointments.filter(a => a.status?.toLowerCase() === 'confirmed' || a.status?.toLowerCase() === 'approved' || a.status?.toLowerCase() === 'pending');
    const paymentDueBookings = appointments.filter(a => a.paymentStatus?.toLowerCase() === 'pending');

    const sortedAppointments = [...appointments].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    const paidAppointments = appointments.filter(a => a.paymentStatus?.trim().toLowerCase() === 'paid');
    const nextAppointment = paidAppointments.length > 0 
        ? paidAppointments[0] 
        : appointments.find(a => a.status?.toLowerCase() === 'confirmed' || a.status?.toLowerCase() === 'approved') || appointments[0];

    const recentBookings = sortedAppointments.slice(0, 3);

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex flex-col gap-6">
            <DashboardPageHeader 
                title="Welcome to your health overview"
                description="Keep track of your appointments, payments, and upcoming care in one place."
            />

            {errorMessage ? (
                <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive flex items-center gap-2">
                    <AlertCircle className="size-5 shrink-0" />
                    <span>{errorMessage}</span>
                </div>
            ) : null}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
                    <p className="text-sm text-body">Find a Doctor</p>
                    <h3 className="text-2xl font-bold text-heading mt-1">
                        <Link href="/doctors" className="text-primary underline-offset-4 hover:underline text-xl font-bold">
                            Search
                        </Link>
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">Browse specialists and availability</p>
                </div>
                <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
                    <p className="text-sm text-body">Total Bookings</p>
                    <h3 className="text-2xl font-bold text-heading mt-1">{totalBookings}</h3>
                    <p className="text-xs text-muted-foreground mt-1">All appointment history</p>
                </div>
                <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
                    <p className="text-sm text-body">Upcoming</p>
                    <h3 className="text-2xl font-bold text-heading mt-1">{upcomingBookings.length}</h3>
                    <p className="text-xs text-muted-foreground mt-1">Confirmed or awaiting pay</p>
                </div>
                <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
                    <p className="text-sm text-body">Payment Due</p>
                    <h3 className="text-2xl font-bold text-heading mt-1">{paymentDueBookings.length}</h3>
                    <p className="text-xs text-muted-foreground mt-1">Complete payment to confirm</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <DashboardSectionCard 
                        icon={Calendar} 
                        title="Next Appointment" 
                        description="Your nearest upcoming paid doctor visit"
                        footer={
                            <Link 
                                href="/dashboard/patient/appointment" 
                                className={cn(buttonVariants({ variant: "outline" }), "w-full")}
                            >
                                View all appointments
                            </Link>
                        }
                    >
                        {nextAppointment ? (
                            <div className="border rounded-lg p-4 space-y-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-success/25 bg-success-soft text-success px-2 py-0.5 text-xs font-semibold capitalize">
                                            {nextAppointment.paymentStatus?.toLowerCase() === 'paid' ? 'Paid & Confirmed' : (nextAppointment.status || "Confirmed")}
                                        </span>
                                        <h4 className="font-bold text-lg mt-2">Doctor Visit</h4>
                                        <p className="text-sm text-body capitalize">{nextAppointment.visitType?.replace('_', ' ') || "Consultation"}</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-body font-medium">Appointment</p>
                                        <p>{nextAppointment.date || "N/A"}</p>
                                        <p>{nextAppointment.slot} {nextAppointment.endTime ? `– ${nextAppointment.endTime}` : ""}</p>
                                    </div>
                                    <div>
                                        <p className="text-body font-medium">Location</p>
                                        <p>{nextAppointment.hospitalName || "Hospital / Chamber"}</p>
                                        <p>{nextAppointment.hospitalLocation || nextAppointment.chamber || "N/A"}</p>
                                    </div>
                                </div>

                                {nextAppointment.instruction || nextAppointment.visitType === 'video' || nextAppointment.visitType === 'online_follow_up' ? (
                                    <div className="rounded-xl border border-border bg-muted/30 p-3 text-xs space-y-2">
                                        {nextAppointment.instruction && (
                                            <div className="flex items-start gap-2">
                                                <FileText className="size-4 text-brand shrink-0 mt-0.5" />
                                                <div>
                                                    <span className="font-semibold text-heading">Doctor's Instructions: </span>
                                                    <span className="text-body">{nextAppointment.instruction}</span>
                                                </div>
                                            </div>
                                        )}
                                        {(nextAppointment.visitType === 'video' || nextAppointment.visitType === 'online_follow_up') && (
                                            <div className="flex items-center gap-2 pt-1 border-t border-border/60">
                                                <Video className="size-4 text-brand shrink-0" />
                                                <span className="font-semibold text-heading">Video Consultation:</span>
                                                <span className="text-body">Video link will become active at the scheduled time.</span>
                                            </div>
                                        )}
                                    </div>
                                ) : null}

                                <div className="pt-4 border-t flex justify-between items-center">
                                    <p className="text-sm text-body">Consultation Fee: <span className="font-bold text-heading">${nextAppointment.consultationFee || nextAppointment.totalAmount || 0}</span></p>
                                    {nextAppointment.paymentStatus?.toLowerCase() === 'pending' && nextAppointment._id ? (
                                        <Link 
                                            href={`/payment?orderId=${encodeURIComponent(nextAppointment._id)}`}
                                            className={buttonVariants({ size: "sm" })}
                                        >
                                            Pay Now
                                        </Link>
                                    ) : null}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-6 text-sm text-body">
                                No paid upcoming appointments found.
                            </div>
                        )}
                    </DashboardSectionCard>
                </div>

                <div className="space-y-6">
                    <DashboardSectionCard 
                        icon={LayoutDashboard} 
                        title="Quick Actions" 
                        description="Common tasks for your healthcare journey"
                    >
                        <div className="space-y-3">
                            <Link 
                                href="/doctors" 
                                className={cn(buttonVariants({ variant: "outline" }), "w-full justify-start")}
                            >
                                <Stethoscope className="mr-2 size-4" /> Find a Doctor
                            </Link>
                            <Link 
                                href="/dashboard/patient/appointment" 
                                className={cn(buttonVariants({ variant: "outline" }), "w-full justify-start")}
                            >
                                <Calendar className="mr-2 size-4" /> View My Bookings
                            </Link>
                            <Link 
                                href="/dashboard/patient/support" 
                                className={cn(buttonVariants({ variant: "outline" }), "w-full justify-start")}
                            >
                                <HelpCircle className="mr-2 size-4" /> Get Support
                            </Link>
                        </div>
                    </DashboardSectionCard>
                </div>
            </div>

             <DashboardSectionCard 
                icon={Clock} 
                title="Recent Bookings" 
                description="Latest activity from your appointment history"
                footer={
                    <Link 
                        href="/dashboard/patient/appointment" 
                        className={cn(buttonVariants({ variant: "ghost" }), "w-full")}
                    >
                        View all
                    </Link>
                }
            >
                <div className="space-y-4">
                    {recentBookings.length > 0 ? (
                        recentBookings.map((booking, i) => (
                            <div key={booking._id || i} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                                <div>
                                    <p className="font-semibold capitalize">{booking.visitType?.replace('_', ' ') || "Consultation"}</p>
                                    <p className="text-xs text-body">{booking.hospitalName || "Medical Center"} {booking.hospitalLocation ? `· ${booking.hospitalLocation}` : ""}</p>
                                    <p className="text-xs text-muted-foreground">{booking.date} · {booking.slot}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-semibold text-primary capitalize">{booking.paymentStatus || booking.status || "Pending"}</p>
                                    <p className="font-bold">${booking.totalAmount || booking.consultationFee || 0}</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-4 text-sm text-body">
                            No recent bookings found.
                        </div>
                    )}
                </div>
            </DashboardSectionCard>
        </div>
    );
};
