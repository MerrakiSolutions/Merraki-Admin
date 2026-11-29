import type { NavItem } from "./nav.config";

export function matchesNavItem(
    item: NavItem,
    pathname: string,
): boolean {
    if (item.match) {
        return item.match(pathname);
    }

    if (item.children?.length) {
        return item.children.some((child) =>
            matchesNavItem(child, pathname),
        );
    }

    if (!item.href) {
        return false;
    }

    return (
        pathname === item.href ||
        pathname.startsWith(`${item.href}/`)
    );
}

export function hasVisibleChildren(
    item: NavItem,
): boolean {
    return Boolean(
        item.children && item.children.length > 0,
    );
}

export function filterNavItems(
    items: NavItem[],
    isSuperAdmin: boolean,
): NavItem[] {
    return items
        .filter((item) => {
            if (item.permission === "superAdmin") {
                return isSuperAdmin;
            }

            return true;
        })
        .map((item) => ({
            ...item,

            children: item.children
                ? filterNavItems(item.children, isSuperAdmin)
                : undefined,
        }))
        .filter((item) => {
            if (!item.children) {
                return true;
            }

            return item.children.length > 0 || item.href;
        });
}
