
import React from 'react';

const PlatformSettingPage = () => {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Platform Settings</h1>
                <p className="text-gray-500">
                    Manage all doctor-patient appointment platform configurations.
                </p>
            </div>

            {/* General Information */}
            <section>
                <h2 className="text-xl font-semibold">General Information</h2>
                <ul>
                    <li>Platform Name</li>
                    <li>Platform Description</li>
                    <li>Platform Logo</li>
                    <li>Platform Favicon</li>
                    <li>Platform Tagline</li>
                    <li>Platform Email</li>
                    <li>Platform Contact Number</li>
                    <li>Platform Alternative Number</li>
                    <li>Platform Address</li>
                    <li>Platform Website URL</li>
                    <li>Platform Support Email</li>
                    <li>Platform Support Phone</li>
                    <li>Platform Established Year</li>
                    <li>Platform Status (Active / Maintenance)</li>
                </ul>
            </section>

            {/* Branding & Appearance */}
            <section>
                <h2 className="text-xl font-semibold">Branding & Appearance</h2>
                <ul>
                    <li>Platform Primary Color</li>
                    <li>Platform Secondary Color</li>
                    <li>Platform Accent Color</li>
                    <li>Platform Background Color</li>
                    <li>Platform Font Family</li>
                    <li>Platform Login Background</li>
                    <li>Platform Default Doctor Image</li>
                    <li>Platform Default Patient Image</li>
                    <li>Platform Default Profile Image</li>
                    <li>Platform Email Logo</li>
                    <li>Platform Invoice Logo</li>
                </ul>
            </section>

            {/* Localization Settings */}
            <section>
                <h2 className="text-xl font-semibold">Localization Settings</h2>
                <ul>
                    <li>Platform Language</li>
                    <li>Platform Default Language</li>
                    <li>Platform Supported Languages</li>
                    <li>Platform Currency</li>
                    <li>Platform Currency Symbol</li>
                    <li>Platform Currency Position</li>
                    <li>Platform Currency Decimal Places</li>
                    <li>Platform Thousand Separator</li>
                    <li>Platform Decimal Separator</li>
                    <li>Platform Timezone</li>
                    <li>Platform Date Format</li>
                    <li>Platform Time Format</li>
                    <li>Platform Week Start Day</li>
                    <li>Platform Financial Year Start Month</li>
                </ul>
            </section>

            {/* Contact & Social Information */}
            <section>
                <h2 className="text-xl font-semibold">Contact & Social Information</h2>
                <ul>
                    <li>Contact Person Name</li>
                    <li>Contact Email</li>
                    <li>Contact Phone</li>
                    <li>WhatsApp Number</li>
                    <li>Emergency Contact Number</li>
                    <li>Facebook URL</li>
                    <li>Instagram URL</li>
                    <li>YouTube URL</li>
                    <li>LinkedIn URL</li>
                    <li>X / Twitter URL</li>
                </ul>
            </section>

            {/* Business Information */}
            <section>
                <h2 className="text-xl font-semibold">Business Information</h2>
                <ul>
                    <li>Business Name</li>
                    <li>Business Type</li>
                    <li>Business Registration Number</li>
                    <li>Tax Identification Number</li>
                    <li>VAT Registration Number</li>
                    <li>Business Country</li>
                    <li>Business Division</li>
                    <li>Business District</li>
                    <li>Business Postal Code</li>
                    <li>Business Currency</li>
                    <li>Business Working Days</li>
                    <li>Business Opening Time</li>
                    <li>Business Closing Time</li>
                </ul>
            </section>

            {/* SEO & Meta Settings */}
            <section>
                <h2 className="text-xl font-semibold">SEO & Meta Settings</h2>
                <ul>
                    <li>SEO Site Title</li>
                    <li>SEO Meta Description</li>
                    <li>SEO Keywords</li>
                    <li>SEO Author</li>
                    <li>SEO Robots</li>
                    <li>Open Graph Title</li>
                    <li>Open Graph Description</li>
                    <li>Open Graph Image</li>
                    <li>Twitter Card Type</li>
                    <li>Google Analytics ID</li>
                    <li>Google Search Console Verification</li>
                </ul>
            </section>

            {/* Copyright & Footer Settings */}
            <section>
                <h2 className="text-xl font-semibold">Copyright & Footer Settings</h2>
                <ul>
                    <li>Copyright Text</li>
                    <li>Footer Description</li>
                    <li>Footer Logo</li>
                    <li>Developer Name</li>
                    <li>Developer Website</li>
                    <li>Show Developer Credit</li>
                    <li>Show Social Links</li>
                    <li>Show Contact Information</li>
                </ul>
            </section>

            {/* Platform Configuration */}
            <section>
                <h2 className="text-xl font-semibold">Platform Configuration</h2>
                <ul>
                    <li>Maintenance Mode</li>
                    <li>Maintenance Message</li>
                    <li>User Registration Enable / Disable</li>
                    <li>Doctor Registration Enable / Disable</li>
                    <li>Patient Registration Enable / Disable</li>
                    <li>Email Verification Enable / Disable</li>
                    <li>Phone Verification Enable / Disable</li>
                    <li>Default User Role</li>
                    <li>Default Account Status</li>
                    <li>Allow Guest Browsing</li>
                    <li>Allow Guest Booking</li>
                </ul>
            </section>
        </div>
    );
};

export default PlatformSettingPage;