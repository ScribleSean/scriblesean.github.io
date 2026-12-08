import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import ExperienceRoot from "@/components/scene/ExperienceRoot";
import type { Viewport } from "next";
import { sceneViewport } from "@/lib/site";

// Omitting initialScale lets the browser fit this layout to the device, while preserving pinch-to-zoom.
export const viewport: Viewport = sceneViewport;

export const metadata: Metadata = { ...pageMetadata({ path: "/prototype/computer/", title: "Computer prototype", description: "An earlier prototype of the 3D desk and desktop in Sean Arackal's portfolio." }), robots: { index: false, follow: false } };
export default function ComputerPrototypePage() { return <ExperienceRoot prototype />; }
