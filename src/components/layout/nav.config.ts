import {
    LayoutDashboard,
    Package,
    FileText,
    ShoppingCart,
    Mail,
    MessageSquare,
    FlaskConical,
    Palette,
    Settings,
    Briefcase,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

export type NavPermission = "superAdmin";

export type NavItem = {
    label: string;
    href?: string;
    icon?: LucideIcon;
    children?: NavItem[];

    /**
     * Optional permission required to see this item.
     */
    permission?: NavPermission;

    /**
     * Optional custom route matcher.
     *
     * Useful when pathname.startsWith() is not enough.
     */
    match?: (pathname: string) => boolean;
};

export const navItems: NavItem[] = [
    {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        match: (pathname) => pathname === "/dashboard",
    },

    {
        label: "Templates",
        href: "/templates",
        icon: Package,
        children: [
            {
                label: "All Templates",
                href: "/templates",
            },
            {
                label: "Categories",
                href: "/categories",
            },
        ],
    },

    {
        label: "Blog",
        href: "/blog",
        icon: FileText,
        children: [
            {
                label: "Posts",
                href: "/blog/posts",
            },
            {
                label: "Authors",
                href: "/blog/authors",
            },
            {
                label: "Categories",
                href: "/blog/categories",
            },
        ],
    },

    {
        label: "Orders",
        href: "/orders",
        icon: ShoppingCart,
    },

    {
        label: "Newsletter",
        href: "/newsletter",
        icon: Mail,
        children: [
            {
                label: "Subscribers",
                href: "/newsletter/subscribers",
            },
            {
                label: "Campaigns",
                href: "/newsletter/campaigns",
            },
            {
                label: "Categories",
                href: "/newsletter/categories",
            },
        ],
    },

    {
        label: "Contacts",
        href: "/contacts",
        icon: MessageSquare,
    },

    {
        label: "Founder's Test",
        href: '/founder-test',
        icon: FlaskConical,
        children: [
            { label: 'Leads', href: '/founder-test' },
            { label: 'Questions', href: '/founder-test/questions' },
            { label: 'Archetypes', href: '/founder-test/archetypes' },
        ],
    },

    {
        label: 'Jobs',
        href: '/jobs',
        icon: Briefcase
    },

    {
        label: "Branding",
        href: "/branding",
        icon: Palette,
        children: [
            {
                label: "Logos",
                href: "/branding/logos",
            },
            {
                label: "Headings",
                href: "/branding/headings",
            },
            {
                label: "Social Links",
                href: "/branding/social-links",
            },
        ],
    },

    {
        label: "Settings",
        href: "/settings",
        icon: Settings,
        children: [
            {
                label: "My Profile",
                href: "/settings/profile",
            },
            {
                label: "Admins",
                href: "/settings/admins",
                permission: "superAdmin",
            },
        ],
    },
];
