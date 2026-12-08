import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import PrototypePortfolio from "@/components/prototype/PrototypePortfolio";

export const metadata: Metadata = { ...pageMetadata({ path: "/prototype/", title: "Design prototype", description: "An earlier design prototype of Sean Arackal's portfolio." }), robots: { index: false, follow: false } };
export default function PrototypePage() { return <PrototypePortfolio />; }
