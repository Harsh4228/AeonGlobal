"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "@/components/Icon";

const items: [string, string, IconName][] = [
  ["/admin", "Dashboard", "home"],
  ["/admin/products", "Products", "box"],
  ["/admin/categories", "Categories", "folder"],
  ["/admin/colours", "Colours", "drop"],
  ["/admin/enquiries", "Enquiries", "inbox"],
  ["/admin/settings", "Settings", "sliders"],
  ["/admin/users", "Users", "users"],
];

export default function Nav({ fresh }: { fresh: number }) {
  const path = usePathname();
  return items.map(([href, label, icon]) => (
    <Link key={href} href={href} aria-current={(href === "/admin" ? path === href : path.startsWith(href)) ? "page" : undefined}>
      <Icon name={icon} size={18} />{label}{href === "/admin/enquiries" && fresh > 0 && <b>{fresh}</b>}
    </Link>
  ));
}
