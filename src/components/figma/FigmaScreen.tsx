"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import home from "@/data/frames/home.v3.json";
import about from "@/data/frames/about.v9.json";
import contact from "@/data/frames/contact.v2.json";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { ContactMobile } from "@/components/contact/ContactMobile";
import { ContactFormFields } from "@/components/contact/ContactFormFields";
import { HomeMobile, HomeMobileHero } from "@/components/home/HomeMobile";
import { HomeHeroMotion } from "@/components/home-studio/HomeHeroMotion";
import { HeroEmailLead } from "@/components/home/HeroEmailLead";
import { AboutMobile } from "@/components/about/AboutMobile";
import { AboutHeroSection } from "@/components/about/AboutHeroSection";
import { PageHero } from "@/components/shared/PageHero";
import {
  STATEMENT_SECTION_H,
  StatementExpandSection,
} from "@/components/home/StatementExpandSection";
import { HomeLineJourney } from "@/components/home/HomeLineJourney";
import webpFills from "@/data/webp-fills.json";
import { DepthDimensions3D } from "@/components/about/DepthDimensions3D";
import { themePaint } from "@/components/theme/paint";
import { faqContent } from "@/data/faq";
import { services, stackProjects, type ProjectSlug } from "@/data/home";
import { ProjectVideo } from "@/components/shared/ProjectVideo";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Minus, Plus } from "lucide-react";

/** Contact/home "Select Service" chevron shells — Figma exported empty black squares. */
const SELECT_CHEVRON_IDS = new Set(["365:7928", "365:8939"]);
/** Broken Figma vector stubs / mask fill squares that occlude real icons. */
const HIDE_ICON_STUB_IDS = new Set([
  "6:1582",
  "365:7925",
  "365:7926",
  "365:7927",
  "365:8936",
  "365:8937",
  "365:8938",
  // Contact-page FAQ plus stubs (empty 24×24 squares inside black circles)
  "365:8622",
  "365:8630",
  "365:8637",
  "365:8644",
  "365:8651",
]);

type Fill = {
  solid?: string;
  op?: number;
  img?: string;
  mode?: string;
  tf?: number[];
  grad?: "radial" | "linear";
  stops?: { p: number; c: string }[];
};
type Stroke = { hex: string; op: number; w: number; align: string };
type TypeStyle = {
  ff: string;
  fw: number;
  fs: number;
  lh: number;
  ls: number;
  tc: string;
  it: boolean;
  c: string;
  av: string;
  ah?: string;
};
type Node = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  o?: number;
  rot?: number;
  cr?: number;
  radii?: number[];
  clip?: number;
  marquee?: number;
  brandGrid?: number;
  processPin?: number;
  offerPin?: number;
  projectsPin?: number;
  faqInteractive?: number;
  contactFormInteractive?: number;
  statementExpand?: number;
  showreel?: number;
  /** Optional stacking order for nodes that must sit above section backdrops. */
  z?: number;
  /** Home Projects stack: replace this full-card photo with the project showcase video. */
  projectMedia?: ProjectSlug;
  spin?: number;
  href?: string;
  f?: Fill;
  s?: Stroke;
  tx?: string;
  ty?: TypeStyle;
  svg?: string;
  c?: Node[];
};
type Spec = { id: string; w: number; h: number; tree: Node };

const fontVar: Record<string, string> = {
  Urbanist: "var(--font-urbanist)",
  Inter: "var(--font-inter)",
  Manrope: "var(--font-manrope)",
};

const webpFillSet = new Set(webpFills as string[]);

function fillSrc(img: string) {
  const stem = img.replace(/\.(png|jpe?g)$/i, "");
  return webpFillSet.has(stem) ? `/images/fills/${stem}.webp` : `/images/fills/${img}`;
}

function fillSrcOriginal(img: string) {
  return `/images/fills/${img}`;
}

function withAlpha(hex: string, op: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${op})`;
}

function gradientCss(fill: Fill) {
  const stops = (fill.stops || []).map((s) => `${themePaint(s.c, "bg")} ${(s.p * 100).toFixed(2)}%`).join(", ");
  const tf = fill.tf || [1, 0, 0.5, 0, 1, 0.5];
  if (fill.grad === "radial") {
    const [a, b, tx, c, d, ty] = tf;
    const det = a * d - b * c;
    if (Math.abs(det) > 1e-6) {
      // Figma radial gradientTransform maps box UV -> gradient space centered at (0.5, 0.5) with radius 0.5.
      const cx = (((0.5 - tx) * d - b * (0.5 - ty)) / det) * 100;
      const cy = ((a * (0.5 - ty) - (0.5 - tx) * c) / det) * 100;
      const rx = (0.5 / Math.hypot(a, c)) * 100;
      const ry = (0.5 / Math.hypot(b, d)) * 100;
      return `radial-gradient(${rx.toFixed(1)}% ${ry.toFixed(1)}% at ${cx.toFixed(1)}% ${cy.toFixed(1)}%, ${stops})`;
    }
    return `radial-gradient(ellipse at ${(tf[2] * 100).toFixed(1)}% ${(tf[5] * 100).toFixed(1)}%, ${stops})`;
  }
  const angle = (Math.atan2(tf[3], tf[0]) * 180) / Math.PI + 90;
  return `linear-gradient(${angle.toFixed(1)}deg, ${stops})`;
}

/** Map Figma imageTransform → CSS so crops stay sharp and STRETCH fills the box. */
function imageFillStyle(fill: Fill): CSSProperties {
  const tf = fill.tf || [1, 0, 0, 0, 1, 0];
  const a = tf[0] || 1;
  const tx = tf[2] || 0;
  const d = tf[4] || 1;
  const ty = tf[5] || 0;

  // True STRETCH: paint the full bitmap into the frame (no crop — letterforms stay intact).
  if (fill.mode === "STRETCH") {
    return {
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      objectFit: "fill",
      pointerEvents: "none",
    };
  }

  // FILL/CROP with a non-uniform transform: size + offset from the matrix (hero portrait).
  if (Math.abs(a) > 1e-6 && Math.abs(d) > 1e-6 && (Math.abs(a - 1) > 0.001 || Math.abs(d - 1) > 0.001)) {
    return {
      position: "absolute",
      left: `${((-tx / a) * 100).toFixed(4)}%`,
      top: `${((-ty / d) * 100).toFixed(4)}%`,
      width: `${((1 / a) * 100).toFixed(4)}%`,
      height: `${((1 / d) * 100).toFixed(4)}%`,
      maxWidth: "none",
      objectFit: "fill",
      pointerEvents: "none",
    };
  }

  const posX = Math.abs(1 - a) < 1e-6 ? 50 : (tx / (1 - a)) * 100;
  const posY = Math.abs(1 - d) < 1e-6 ? 50 : (ty / (1 - d)) * 100;
  return {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: `${posX}% ${posY}%`,
    pointerEvents: "none",
  };
}

function getMarqueeContentWidth(node: Node): number {
  const children = node.c || [];
  if (children.length === 0) return node.w;
  const sorted = [...children].sort((a, b) => a.x - b.x);
  const startOffset = sorted[0].x - node.x;
  const maxRight = Math.max(...sorted.map((c) => c.x - node.x + c.w), 0);
  const firstGap = sorted.length >= 2 ? sorted[1].x - (sorted[0].x + sorted[0].w) : 0;
  const trailingGap = firstGap > 0 ? firstGap : 0;
  const contentW = maxRight + trailingGap - startOffset;
  // Some Figma strips are drawn far wider than their tags (e.g. 2910px box, 1992px of tags).
  // Using the box width would leave a long empty stretch before the loop repeats, so when the
  // box is much wider than its content, loop on the content width instead.
  if (contentW < node.w * 0.8) return contentW;
  return Math.max(node.w, contentW);
}

function isBrandCard(node: Node) {
  return Math.abs(node.w - 218.33) < 2 && Math.abs(node.h - 220) < 2 && (node.c?.length ?? 0) > 0;
}

const PROCESS_SECTION_H = 3000;
const PROCESS_CARD_IDS = ["5:695", "5:706", "5:717", "5:728"] as const;
const PROCESS_FALLBACK_START_Y = [
  2297.7312927246094,
  2791.361328125,
  3284.9913330078125,
  3778.621337890625,
] as const;

/**
 * Framer-style process pin (marketinglab.framer.ai):
 * outer wrapper holds full scroll runway; inner stage pins 1:1 to viewport until runway ends,
 * so the next section ("Why choose us") never slides over the Process cards.
 */
function ProcessPinSection({ node, px, py }: { node: Node; px: number; py: number }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardStartYs = useMemo(
    () =>
      PROCESS_CARD_IDS.map((id, i) => {
        const found = (node.c || []).find((c) => c.id === id);
        return found?.y ?? PROCESS_FALLBACK_START_Y[i];
      }),
    [node.c],
  );
  const alignY = cardStartYs[0];
  const stickyLocalY = alignY - node.y;

  useEffect(() => {
    let raf = 0;
    let running = true;
    let lastStageH = -1;

    const sync = () => {
      const wrapper = wrapperRef.current;
      const shell = shellRef.current;
      const content = contentRef.current;
      const root = document.querySelector<HTMLElement>("[data-frame-root]");
      if (!wrapper || !shell || !root) return;

      const designW = parseFloat(root.style.width) || 1920;
      const scale = root.getBoundingClientRect().width / designW;
      if (!scale) return;

      const vhDesign = window.innerHeight / scale;
      const stageH = Math.round(Math.min(Math.max(vhDesign, 820), 1320, node.h - 100));
      const maxOffset = Math.max(node.h - stageH, 1);
      const wrapperTopDesign = wrapper.getBoundingClientRect().top / scale;
      const offset = Math.min(Math.max(-wrapperTopDesign, 0), maxOffset);

      if (stageH !== lastStageH) {
        lastStageH = stageH;
        shell.style.height = `${stageH}px`;
        if (content) {
          // Natural content box (5:689 header + 454px cards) spans y: 59.8..694.3 (634.5px tall, 1200px wide).
          const contentTop = 59.8;
          const contentH = 634.5;
          const contentScale = Math.min(1.36, Math.max(1.05, (stageH - 130) / contentH));
          const desiredTop = (stageH - contentH * contentScale) / 2;
          const dy = desiredTop - contentTop;
          content.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0) scale(${contentScale.toFixed(4)})`;
        }
      }
      shell.style.transform = offset > 0.5 ? `translate3d(0, ${offset.toFixed(2)}px, 0)` : "none";
      shell.dataset.processProgress = (offset / maxOffset).toFixed(3);

      cardStartYs.forEach((startY, idx) => {
        const el = cardRefs.current[idx];
        if (!el) return;
        const naturalLocalY = startY - node.y;
        const visualLocalY = Math.max(stickyLocalY, naturalLocalY - offset);
        const yShift = visualLocalY - naturalLocalY;
        el.style.transform = `translate3d(0, ${yShift.toFixed(2)}px, 0)`;
      });
    };

    const loop = () => {
      if (!running) return;
      sync();
      raf = window.requestAnimationFrame(loop);
    };

    raf = window.requestAnimationFrame(loop);
    return () => {
      running = false;
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [node.h, node.y, cardStartYs, stickyLocalY]);

  const cardIndex = new Map<string, number>(
    PROCESS_CARD_IDS.map((id, i) => [id, i]),
  );

  return (
    <div
      ref={wrapperRef}
      data-node-id={node.id}
      data-process-pin="1"
      style={{
        position: "absolute",
        left: node.x - px,
        top: node.y - py,
        width: node.w,
        height: node.h,
        boxSizing: "border-box",
        overflow: "hidden",
        backgroundColor: node.f?.solid || "#000000",
      }}
    >
      <div
        ref={shellRef}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: 900,
          overflow: "hidden",
          willChange: "transform",
        }}
      >
        <div
          ref={contentRef}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: "100%",
            height: "100%",
            transformOrigin: "960px 59.8px",
            willChange: "transform",
          }}
        >
          {node.c?.map((child) => {
            const idx = cardIndex.get(child.id);
            if (idx == null) {
              return <NodeView key={child.id} node={child} px={node.x} py={node.y} />;
            }
            return (
              <div
                key={child.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                data-process-card={idx}
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: "100%",
                  height: "100%",
                  willChange: "transform",
                  zIndex: idx + 1,
                }}
              >
                <NodeView node={child} px={node.x} py={node.y} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const OFFER_TITLE_ID = "309:6280";
const OFFER_CARD_IDS = ["309:6355", "321:6437", "321:6458", "321:6479", "321:6500"] as const;
const OFFER_DOTS_SRC = fillSrc("83286cad2a0db67080db942991b4af854cbb6114.png");

/**
 * “What we offer”: dotted title panel pins full-screen; only service cards rise.
 * (Framer-style cover — pin counter-scrolls inside ScaledFrame; cards stay natural.)
 */
function OfferPinSection({ node, px, py }: { node: Node; px: number; py: number }) {
  const shellRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const titleNode = (node.c || []).find((c) => c.id === OFFER_TITLE_ID);
  const cardNodes = (node.c || []).filter((c) => (OFFER_CARD_IDS as readonly string[]).includes(c.id));
  const otherNodes = (node.c || []).filter(
    (c) => c.id !== OFFER_TITLE_ID && !(OFFER_CARD_IDS as readonly string[]).includes(c.id),
  );

  useEffect(() => {
    let raf = 0;
    let running = true;

    const sync = () => {
      const shell = shellRef.current;
      const title = titleRef.current;
      const root = document.querySelector<HTMLElement>("[data-frame-root]");
      if (!shell || !title || !root) return;

      const designW = parseFloat(root.style.width) || 1920;
      const scale = root.getBoundingClientRect().width / designW;
      if (!scale) return;

      // Full viewport height in design space — pin stays edge-to-edge while held.
      const vhDesign = window.innerHeight / scale;
      const pinH = Math.max(vhDesign, titleNode?.h ?? 1200);
      const maxOffset = Math.max(node.h - pinH, 1);

      // Rect-based: accounts for SiteHeader / frame offset (scrollY - node.y does not).
      const shellTop = shell.getBoundingClientRect().top;
      const offset = Math.min(Math.max(-shellTop / scale, 0), maxOffset);

      title.style.height = `${pinH}px`;
      title.style.transform = offset > 0.01 ? `translate3d(0, ${offset}px, 0)` : "none";
      title.dataset.offerProgress = (offset / maxOffset).toFixed(3);
    };

    const loop = () => {
      if (!running) return;
      sync();
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => {
      running = false;
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [node.h, titleNode]);

  return (
    <div
      ref={shellRef}
      data-node-id={node.id}
      data-offer-pin="1"
      style={{
        position: "absolute",
        left: node.x - px,
        top: node.y - py,
        width: node.w,
        height: node.h,
        boxSizing: "border-box",
      }}
    >
      <div
        ref={titleRef}
        data-offer-title="1"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: titleNode?.h ?? 1200,
          zIndex: 1,
          overflow: "hidden",
          backgroundColor: "#000000",
          willChange: "transform",
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `url(${OFFER_DOTS_SRC})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            pointerEvents: "none",
          }}
        />
        {/* Centered title copy — Figma text boxes are left-aligned inside their frames. */}
        <div
          data-offer-title-art
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: "0 48px",
            pointerEvents: "none",
            willChange: "transform",
          }}
        >
          <h2
            style={{
              margin: 0,
              color: "#FFFFFF",
              fontFamily: "var(--font-urbanist), sans-serif",
              fontWeight: 700,
              fontSize: 89,
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
              maxWidth: 1100,
            }}
          >
            {services.title}
          </h2>
          <p
            style={{
              margin: "18px 0 0",
              color: "#737373",
              fontFamily: "var(--font-urbanist), sans-serif",
              fontWeight: 500,
              fontSize: 18,
              lineHeight: "25px",
              maxWidth: 520,
            }}
          >
            {services.body}
          </p>
        </div>
      </div>
      {otherNodes.map((child) => (
        <NodeView key={child.id} node={child} px={node.x} py={node.y} />
      ))}
      {cardNodes.map((child, idx) => (
        <div
          key={child.id}
          data-offer-card={idx}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: "100%",
            height: "100%",
            zIndex: 10 + idx,
            pointerEvents: "none",
          }}
        >
          <NodeView node={child} px={node.x} py={node.y} />
        </div>
      ))}
    </div>
  );
}

const PROJECT_CARD_IDS = ["22:2138", "22:2155", "22:2172", "22:2189"] as const;

/** Projects: each card fills the view, sticks, then the next stacks over it. */
function ProjectsPinSection({ node, px, py }: { node: Node; px: number; py: number }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cards = useMemo(
    () => PROJECT_CARD_IDS.map((id) => (node.c || []).find((c) => c.id === id)).filter(Boolean) as Node[],
    [node.c],
  );
  const alignY = cards[0]?.y ?? node.y;
  // Only one card tall while pinned — so the stack never paints over FAQ below.
  const pinH = cards[0]?.h ?? 1280;

  useEffect(() => {
    let raf = 0;
    let running = true;

    const sync = () => {
      const wrap = wrapRef.current;
      const shell = shellRef.current;
      const root = document.querySelector<HTMLElement>("[data-frame-root]");
      if (!wrap || !shell || !root || !cards.length) return;

      const designW = parseFloat(root.style.width) || 1920;
      const scale = root.getBoundingClientRect().width / designW;
      if (!scale) return;

      const wrapTopDesign = wrap.getBoundingClientRect().top / scale;
      const stickyLocalY = alignY - node.y;
      const maxOffset = Math.max(node.h - pinH, 1);
      const offset = Math.min(Math.max(-wrapTopDesign, 0), maxOffset);

      shell.style.transform = offset > 0.5 ? `translate3d(0, ${offset}px, 0)` : "none";
      shell.dataset.projectsProgress = (offset / maxOffset).toFixed(3);

      cards.forEach((card, idx) => {
        const el = cardRefs.current[idx];
        if (!el) return;
        const naturalLocalY = card.y - node.y;
        const visualLocalY = Math.max(stickyLocalY, naturalLocalY - offset);
        el.style.transform = `translate3d(0, ${visualLocalY - naturalLocalY}px, 0)`;
      });
    };

    const loop = () => {
      if (!running) return;
      sync();
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => {
      running = false;
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [alignY, cards, node.h, node.y, pinH]);

  return (
    <div
      ref={wrapRef}
      data-node-id={node.id}
      data-projects-pin="1"
      style={{
        position: "absolute",
        left: node.x - px,
        top: node.y - py,
        width: node.w,
        height: node.h,
        boxSizing: "border-box",
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 1,
      }}
    >
      <div
        ref={shellRef}
        data-projects-shell="1"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: pinH,
          overflow: "hidden",
          willChange: "transform",
          pointerEvents: "auto",
          background: "#000000",
        }}
      >
        {cards.map((card, idx) => (
          <div
            key={card.id}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            data-project-card={idx}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: "100%",
              // One card tall: a taller wrapper would sit over the cards beneath it and
              // swallow clicks meant for their "VIEW PROJECT" links.
              height: pinH,
              willChange: "transform",
              zIndex: idx + 1,
              // The wrapper box is only a transform carrier and always overlaps the card above;
              // only its drawn content should take pointer events.
              pointerEvents: "none",
            }}
          >
            <div style={{ pointerEvents: "auto" }}>
              <NodeView node={card} px={node.x} py={node.y} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Real HTML contact fields over the Figma form column (click + type). */
function ContactFormInteractive({ node, px, py }: { node: Node; px: number; py: number }) {
  return (
    <div
      data-node-id={node.id}
      data-contact-form="1"
      style={{
        position: "absolute",
        left: node.x - px,
        top: node.y - py,
        width: node.w,
        height: "auto",
        minHeight: node.h,
        boxSizing: "border-box",
        zIndex: 40,
        pointerEvents: "auto",
      }}
    >
      <ContactFormFields density="desktop" />
    </div>
  );
}

/** Full FAQ block: heading + tabs + open/close accordion. */
function FaqInteractiveSection({ node, px, py }: { node: Node; px: number; py: number }) {
  const [tab, setTab] = useState<(typeof faqContent.tabs)[number]["id"]>(faqContent.tabs[0].id);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const current = faqContent.tabs.find((t) => t.id === tab) ?? faqContent.tabs[0];
  const compact = node.w < 700;
  const contentW = compact ? node.w : Math.min(1200, Math.max(640, node.w - 48));
  const padX = compact ? 16 : Math.max(24, (node.w - contentW) / 2);
  const titleSize = compact ? 28 : 64;
  const bodySize = compact ? 13 : 16;

  // Top padding matches the larger bottom gap (FAQ → Contact), not the old tight top.
  const padY = compact ? 28 : 140;

  // Keep Contact/Footer moving when an FAQ answer opens.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || compact) return;
    const BASELINE_H = 780;
    const syncFollowingSections = () => {
      const extra = Math.max(0, Math.round(el.offsetHeight - BASELINE_H));
      const root = document.querySelector<HTMLElement>("[data-frame-root]");
      if (!root) return;
      const designW = parseFloat(root.style.width) || 1920;
      const scale = root.getBoundingClientRect().width / designW;
      for (const id of ["5:1361", "5:1375", "191:9651"]) {
        const target = root.querySelector<HTMLElement>(`[data-node-id="${id}"]`);
        if (target) {
          target.style.transition = "transform 0.22s ease";
          target.style.transform = extra > 0.5 ? `translate3d(0, ${extra}px, 0)` : "none";
        }
      }
      const homeFooterWrap = document.querySelector<HTMLElement>('[data-site-footer="1"]');
      if (homeFooterWrap) {
        homeFooterWrap.style.transition = "margin-top 0.22s ease";
        homeFooterWrap.style.marginTop = extra > 0.5 ? `${Math.round(extra * scale)}px` : "0px";
      }
    };
    syncFollowingSections();
    const ro = new ResizeObserver(syncFollowingSections);
    ro.observe(el);
    return () => ro.disconnect();
  }, [compact, tab, openIndex]);

  return (
    <div
      ref={wrapRef}
      data-node-id={node.id}
      data-faq-interactive="1"
      style={{
        position: "absolute",
        left: node.x - px,
        top: node.y - py,
        width: node.w,
        height: "auto",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        padding: compact ? `${padY}px 16px` : `${padY}px ${padX}px`,
        gap: compact ? 14 : 16,
        fontFamily: "var(--font-urbanist), var(--font-manrope), sans-serif",
        overflow: "visible",
        background: "transparent",
        zIndex: 20,
        pointerEvents: "auto",
      }}
    >
      <header style={{ textAlign: "center", width: "100%", maxWidth: contentW }}>
        <h2
          style={{
            margin: 0,
            fontSize: titleSize,
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: "-0.02em",
            color: "#0A0A0A",
          }}
        >
          Frequently Asked Question
        </h2>
        <p
          style={{
            margin: compact ? "10px 0 0" : "14px 0 0",
            fontSize: bodySize,
            fontWeight: 500,
            lineHeight: compact ? "18px" : "24px",
            color: "#737373",
          }}
        >
          
        </p>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${faqContent.tabs.length}, minmax(0, 1fr))`,
          gap: compact ? 8 : 12,
          width: "100%",
          maxWidth: contentW,
          boxSizing: "border-box",
        }}
      >
        {faqContent.tabs.map((item) => {
          const active = item.id === tab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setOpenIndex(0);
              }}
              style={{
                border: "none",
                cursor: "pointer",
                borderRadius: 1000,
                width: "100%",
                minWidth: 0,
                padding: compact ? "10px 12px" : "12px 18px",
                fontSize: compact ? 14 : 15,
                fontWeight: 600,
                lineHeight: "24px",
                textAlign: "center",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                background: active ? "#0A0A0A" : "#FFFFFF",
                color: active ? "#FFFFFF" : "#0A0A0A",
                boxShadow: active ? "none" : "0 0 0 1px rgba(10,10,10,0.06)",
                transition: "background 0.25s ease, color 0.25s ease, box-shadow 0.25s ease",
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%", maxWidth: contentW }}>
        {current.items.map((item, index) => {
          const open = openIndex === index;
          const isLast = index === current.items.length - 1;
          return (
            <motion.div
              key={`${tab}-${item.q}`}
              layout
              data-faq-last-row={isLast ? "1" : undefined}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
              style={{
                borderRadius: 20,
                overflow: "hidden",
                background: open ? "#FC5D02" : "#FFFFFF",
                color: open ? "#FFFFFF" : "#0A0A0A",
                boxShadow: open
                  ? "0 12px 32px rgba(252,93,2,0.22)"
                  : "0 2px 12px rgba(10,10,10,0.05), inset 0 0 0 1px rgba(10,10,10,0.08)",
                transition: "background 0.28s ease, box-shadow 0.28s ease",
              }}
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenIndex((prev) => (prev === index ? null : index))}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 20,
                  padding: open ? "14px 22px 2px" : "14px 22px",
                  border: "none",
                  background: "transparent",
                  color: "inherit",
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <span style={{ fontSize: 17, fontWeight: 600, lineHeight: "24px" }}>{item.q}</span>
                <motion.span
                  aria-hidden
                  animate={{ rotate: open ? 180 : 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 999,
                    flexShrink: 0,
                    display: "grid",
                    placeItems: "center",
                    background: open ? "#FFFFFF" : "#0A0A0A",
                    color: open ? "#0A0A0A" : "#FFFFFF",
                  }}
                >
                  {open ? (
                    <Minus size={18} strokeWidth={2.6} color="currentColor" />
                  ) : (
                    <Plus size={18} strokeWidth={2.6} color="currentColor" />
                  )}
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {open ? (
                  <motion.div
                    key="answer"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                    style={{ overflow: "hidden" }}
                  >
                    <p
                      style={{
                        margin: 0,
                        padding: "0 22px 18px",
                        fontSize: 14,
                        fontWeight: 500,
                        lineHeight: "21px",
                        color: "rgba(255,255,255,0.92)",
                        maxWidth: 980,
                      }}
                    >
                      {item.a}
                    </p>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function FillImage({ fill, node }: { fill: Fill; node: Node }) {
  if (!fill.img) return null;
  const eager = node.y < 1400;
  const primary = fillSrc(fill.img);
  const fallback = fillSrcOriginal(fill.img);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={primary}
      alt=""
      width={Math.max(1, Math.round(node.w))}
      height={Math.max(1, Math.round(node.h))}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={node.y < 800 ? "high" : "auto"}
      decoding="async"
      draggable={false}
      style={imageFillStyle(fill)}
      onError={(e) => {
        const el = e.currentTarget;
        if (el.src.endsWith(".webp") && fallback !== primary) {
          el.src = fallback;
        }
      }}
    />
  );
}

function useInView(once = true) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) io.disconnect();
        } else if (!once) setVisible(false);
      },
      { rootMargin: "-10% 0px -10% 0px", threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once]);
  return { ref, visible };
}

function Reveal({ children, delay = 0, disabled }: { children: ReactNode; delay?: number; disabled?: boolean }) {
  const { ref, visible } = useInView(true);
  if (disabled) return <>{children}</>;
  return (
    <div
      ref={ref}
      style={{
        height: "100%",
        width: "100%",
        opacity: visible ? 1 : 0,
        transform: visible ? "translate3d(0,0,0) scale(1)" : "translate3d(0,40px,0) scale(0.985)",
        filter: visible ? "blur(0px)" : "blur(8px)",
        transition: [
          `opacity 0.9s cubic-bezier(0.22,1,0.36,1) ${delay}s`,
          `transform 0.9s cubic-bezier(0.22,1,0.36,1) ${delay}s`,
          `filter 0.9s cubic-bezier(0.22,1,0.36,1) ${delay}s`,
        ].join(", "),
        willChange: "opacity, transform, filter",
      }}
    >
      {children}
    </div>
  );
}

function NodeView({
  node,
  px,
  py,
  revealSections,
  insideLink = false,
}: {
  node: Node;
  px: number;
  py: number;
  revealSections?: boolean;
  insideLink?: boolean;
}) {
  // Ghost / duplicate Figma layers marked o:0 — skip entirely.
  if (node.o === 0) return null;
  // Empty exported icon strokes (grey outline boxes next to real icons).
  if (HIDE_ICON_STUB_IDS.has(node.id)) return null;

  if (node.processPin) {
    return <ProcessPinSection node={node} px={px} py={py} />;
  }
  if (node.offerPin) {
    return <OfferPinSection node={node} px={px} py={py} />;
  }
  if (node.projectsPin) {
    return <ProjectsPinSection node={node} px={px} py={py} />;
  }
  if (node.faqInteractive) {
    return <FaqInteractiveSection node={node} px={px} py={py} />;
  }
  if (node.contactFormInteractive) {
    return <ContactFormInteractive node={node} px={px} py={py} />;
  }
  if (node.statementExpand) {
    return <StatementExpandSection node={node} px={px} py={py} />;
  }
  if (node.projectMedia) {
    // Full-bleed showcase under the title strip: edge to edge of the 1920 frame.
    const artboardW = 1920;
    const titleClear = 128;
    return (
      <div
        data-node-id={node.id}
        data-project-media={node.projectMedia}
        style={{
          position: "absolute",
          left: -px,
          top: node.y - py,
          width: artboardW,
          height: node.h,
          background: "#000000",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: titleClear,
            bottom: 0,
            overflow: "hidden",
          }}
        >
          <ProjectVideo slug={node.projectMedia} zoom={1.38} label="Project website showcase" />
        </div>
      </div>
    );
  }
  // Hero CTA row → email lead capture (aligned with existing pill chrome).
  if (node.id === "6:1573") {
    return (
      <div
        data-node-id={node.id}
        data-hero-lead="1"
        style={{
          position: "absolute",
          left: node.x - px,
          top: node.y - py,
          width: Math.max(node.w, 440),
          height: Math.max(node.h, 52),
          boxSizing: "border-box",
          zIndex: 8,
          pointerEvents: "auto",
        }}
      >
        <HeroEmailLead />
      </div>
    );
  }

  // Replace only the card grid — Figma headings (“What we do” / title) stay.
  const brandCardsNodesEarly = (node.c || []).filter(isBrandCard);
  if (brandCardsNodesEarly.length >= 10) {
    // Wider + taller than the Figma grid so each tilt tile reads larger on desktop.
    const gridW = Math.min(Math.max(node.w, 1520), 1680);
    const gridH = Math.max(node.h, 560);
    return (
      <div
        data-node-id={node.id}
        data-brand-grid-3d="1"
        style={{
          position: "absolute",
          left: node.x - px - (gridW - node.w) / 2,
          top: node.y - py - (gridH - node.h) / 2,
          width: gridW,
          height: gridH,
          boxSizing: "border-box",
          zIndex: 6,
          pointerEvents: "auto",
          overflow: "visible",
        }}
      >
        <DepthDimensions3D className="h-full" />
      </div>
    );
  }

  const ty = node.ty;
  const isCta =
    !!node.cr &&
    node.cr >= 100 &&
    !!node.f?.solid &&
    /#(FC5D02|FC5D01|FF4C39|FE5200|fc5d02|fc5d01|ff4c39)/i.test(node.f.solid);
  const hasSpinChild = (node.c || []).some((child) => child.spin || (child.c || []).some((g) => g.spin));
  const hostsBrandCards = (node.c || []).some(
    (child) => isBrandCard(child) || (child.c || []).some(isBrandCard),
  );
  // Reveal only medium section blocks — skip brand grids (and their parents).
  // Also skip sections that host a spinning ornament (Reveal's transform clips overflow).
  const shouldReveal =
    !!revealSections &&
    node.id !== "7:1673" &&
    node.w >= 1100 &&
    node.h >= 380 &&
    node.h <= 1600 &&
    !node.tx &&
    node.y > 200 &&
    !hostsBrandCards &&
    !hasSpinChild;

  const style: CSSProperties = {
    position: "absolute",
    left: node.x - px,
    top: node.y - py,
    width: node.w,
    height: node.h,
    boxSizing: "border-box",
    overflow:
      node.spin || hasSpinChild
        ? "visible"
        : node.clip || node.f?.img || hostsBrandCards || node.marquee
          ? "hidden"
          : "visible",
    opacity: node.o,
    // Keep CTA ornament above the FAQ cream plane so the ring is never clipped.
    ...(node.spin || hasSpinChild || node.id === "191:9651" || node.id === "191:9652"
      ? { zIndex: 30 }
      : node.z
        ? { zIndex: node.z }
        : null),
    ...(POINTER_PASS_THROUGH_IDS.has(node.id) ? { pointerEvents: "none" } : null),
  };
  if (node.rot && !node.spin) {
    // Figma rotates around the node's top-left (matrix origin), not CSS center.
    style.transform = `rotate(${node.rot}rad)`;
    style.transformOrigin = "0 0";
  }
  if (node.cr) style.borderRadius = node.cr;
  if (node.radii) style.borderRadius = node.radii.map((n) => `${n}px`).join(" ");
  if (node.f?.solid && node.tx == null && !node.svg && !SELECT_CHEVRON_IDS.has(node.id)) {
    const op = node.f.op ?? 1;
    style.backgroundColor = op < 1 ? withAlpha(node.f.solid, op) : themePaint(node.f.solid, "bg");
  }
  if (node.f?.grad && !node.svg) style.backgroundImage = gradientCss(node.f);
  if (node.s) {
    style.borderStyle = "solid";
    style.borderWidth = node.s.w;
    style.borderColor = themePaint(node.s.hex, "line");
  }
  const marqueeContentW = node.marquee ? getMarqueeContentWidth(node) : 0;
  if (node.marquee) {
    // Clip to artboard / frame width; the animated track carries the full strip.
    style.width = Math.min(node.w, 1920);
    style.overflow = "hidden";
  }
  if (isCta) {
    style.transition = "transform 0.25s ease, filter 0.25s ease";
    style.cursor = "pointer";
  }

  const textStyle: CSSProperties | undefined = ty
    ? {
      display: ty.av === "CENTER" || ty.ah === "CENTER" ? "flex" : "block",
      alignItems: ty.av === "CENTER" ? "center" : undefined,
      justifyContent:
        ty.ah === "CENTER" ? "center" : ty.ah === "RIGHT" ? "flex-end" : ty.ah === "LEFT" ? "flex-start" : undefined,
      textAlign: ty.ah === "CENTER" ? "center" : ty.ah === "RIGHT" ? "right" : ty.ah === "LEFT" ? "left" : undefined,
      width: "100%",
      height: "100%",
      margin: 0,
      color: themePaint(ty.c, "text"),
      fontFamily: fontVar[ty.ff] || ty.ff,
      fontWeight: ty.fw,
      fontSize: ty.fs,
      lineHeight: `${ty.lh}px`,
      letterSpacing: `${ty.ls}px`,
      fontStyle: ty.it ? "italic" : "normal",
      textTransform:
        ty.tc === "UPPER" ? "uppercase" : ty.tc === "LOWER" ? "lowercase" : ty.tc === "TITLE" ? "capitalize" : "none",
      // Figma single-line boxes (height ≈ line-height) must not wrap.
      whiteSpace: ty.lh > 0 && node.h <= ty.lh * 1.35 ? "nowrap" : "pre-wrap",
    }
    : undefined;

  const kidsInner = (
    <>
      {node.f?.img ? <FillImage fill={node.f} node={node} /> : null}
      {node.svg && node.f?.grad ? (
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundImage: gradientCss(node.f),
            WebkitMaskImage: `url(/svgs/${node.svg})`,
            maskImage: `url(/svgs/${node.svg})`,
            WebkitMaskSize: "contain",
            maskSize: "contain",
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
            WebkitMaskPosition: "center",
            maskPosition: "center",
          }}
        />
      ) : node.svg && node.f?.solid ? (
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: node.f.op != null && node.f.op < 1 ? withAlpha(node.f.solid, node.f.op) : themePaint(node.f.solid, "bg"),
            WebkitMaskImage: `url(/svgs/${node.svg})`,
            maskImage: `url(/svgs/${node.svg})`,
            WebkitMaskSize: "contain",
            maskSize: "contain",
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
            WebkitMaskPosition: "center",
            maskPosition: "center",
          }}
        />
      ) : node.svg ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/svgs/${node.svg}`}
          alt=""
          width={node.w}
          height={node.h}
          style={{ display: "block", width: "100%", height: "100%", objectFit: "contain" }}
        />
      ) : null}
      {node.tx != null ? <span style={textStyle}>{node.tx}</span> : null}
      {/* Select Service: plain black chevron (matches Figma / design screenshot). */}
      {SELECT_CHEVRON_IDS.has(node.id) ? (
        <span
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            color: "#0A0A0A",
            pointerEvents: "none",
          }}
        >
          <ChevronDown size={18} strokeWidth={2.4} />
        </span>
      ) : null}
      {node.marquee ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: marqueeContentW * 2,
            height: node.h,
            animation: "rathermore-marquee 32s linear infinite",
            willChange: "transform",
          }}
        >
          <div style={{ position: "absolute", left: 0, top: 0, width: marqueeContentW, height: node.h }}>
            {node.c?.map((child) => (
              <NodeView key={child.id} node={child} px={node.x} py={node.y} insideLink={insideLink || (!!node.href && !insideLink)} />
            ))}
          </div>
          <div style={{ position: "absolute", left: marqueeContentW, top: 0, width: marqueeContentW, height: node.h }}>
            {node.c?.map((child) => (
              <NodeView key={`${child.id}-b`} node={{ ...child, id: `${child.id}-b` }} px={node.x} py={node.y} insideLink={insideLink} />
            ))}
          </div>
        </div>
      ) : (
        node.c?.map((child) => (
          <NodeView
            key={child.id}
            node={child}
            px={node.x}
            py={node.y}
            revealSections={revealSections}
            insideLink={insideLink || (!!node.href && !insideLink)}
          />
        ))
      )}
    </>
  );

  // Fixed outer box (Figma left/top/size) + inner-only rotate around center.
  const spinFromDeg = ((node.rot || 0) * 180) / Math.PI;
  const kids = node.spin ? (
    <div
      aria-hidden
      style={
        {
          position: "absolute",
          inset: 0,
          transformOrigin: "50% 50%",
          ["--spin-from" as string]: `${spinFromDeg}deg`,
          animation: "rathermore-spin-from 18s linear infinite",
          willChange: "transform",
        } as CSSProperties
      }
    >
      {kidsInner}
    </div>
  ) : (
    kidsInner
  );

  const interactiveProps = isCta
    ? {
      onMouseEnter: (e: MouseEvent<HTMLElement>) => {
        e.currentTarget.style.transform = `${node.rot ? `rotate(${node.rot}rad) ` : ""}scale(1.03)`;
        e.currentTarget.style.filter = "brightness(1.06)";
      },
      onMouseLeave: (e: MouseEvent<HTMLElement>) => {
        e.currentTarget.style.transform = node.rot ? `rotate(${node.rot}rad)` : "";
        e.currentTarget.style.filter = "";
      },
    }
    : {};

  const shellStyle: CSSProperties = shouldReveal ? { ...style, left: 0, top: 0 } : style;
  const useAnchor = !!node.href && !insideLink;

  const body = useAnchor ? (
    <a
      data-node-id={node.id}
      href={node.href}
      {...(/^https?:\/\//i.test(node.href ?? "") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      style={{ ...shellStyle, color: "inherit", textDecoration: "none" }}
      {...interactiveProps}
    >
      {kids}
    </a>
  ) : (
    <div data-node-id={node.id} style={shellStyle} {...interactiveProps}>
      {kids}
    </div>
  );

  if (!shouldReveal) return body;

  return (
    <div
      style={{
        position: "absolute",
        left: node.x - px,
        top: node.y - py,
        width: node.w,
        height: node.h,
      }}
    >
      <Reveal>{body}</Reveal>
    </div>
  );
}

function ScaledFrame({ spec, padX = 0 }: { spec: Spec; padX?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = () => {
      const width = Math.max(1, el.clientWidth - padX * 2);
      setScale(width / spec.w);
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(el);
    return () => observer.disconnect();
  }, [spec.w, padX]);
  return (
    <div
      ref={ref}
      style={{
        width: "100%",
        maxWidth: spec.w + padX * 2,
        marginInline: "auto",
        paddingInline: padX,
        boxSizing: "border-box",
      }}
    >
      <div style={{ height: spec.h * scale, position: "relative" }}>
        <div
          data-frame-root={spec.id}
          data-frame-w={spec.w}
          style={{
            width: spec.w,
            height: spec.h,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            position: "absolute",
            left: 0,
            top: 0,
            overflow: "hidden",
          }}
        >
          <NodeView node={spec.tree} px={0} py={0} revealSections />
        </div>
      </div>
    </div>
  );
}

/** CTA / ornament sculptures that should rotate in place (keep Contact photos static). */
const SPIN_NODE_IDS = new Set([
  "191:9653", // about spin ornament (already flagged in JSON; keep for safety)
]);

/** Figma-embedded nav bars — replaced by shared SiteHeader on every page. */
const FIGMA_NAV_IDS = new Set([
  // home desktop
  "138:7763",
  "132:7736",
  "132:7749",
  "132:7754",
  // about desktop
  "191:9746",
  "196:9795",
  "196:9796",
  "196:9809",
  "196:9810",
  // contact desktop
  "365:8668",
  "365:8669",
  "365:8670",
  "365:8683",
  "365:8684",
  // home mobile top bar
  "224:45",
  "224:46",
  // about mobile top bar
  "365:9031",
  "365:9044",
]);

type ViewportMode = "phone" | "tablet" | "desktop";

function hasMarqueeDescendant(node: Node): boolean {
  for (const child of node.c || []) {
    if (child.marquee || hasMarqueeDescendant(child)) return true;
  }
  return false;
}

function shrinkNodeHeight(n: Node, newH: number) {
  const scale = newH / Math.max(1, n.h);
  const shrink = (node: Node) => {
    node.h = Math.max(1, node.h * scale);
    for (const c of node.c || []) shrink(c);
  };
  shrink(n);
}

/** Footer bottom "rathermore" wordmark and dark footer background nodes across pages. */
const FOOTER_WORDMARK_IDS = new Set(["5:1455", "230:270", "365:8844"]);
const FOOTER_BG_IDS = new Set(["5:1375", "230:194", "365:8768"]);
const FOOTER_HREF_MAP: Record<string, string> = {
  About: "/about",
  Work: "/work",
  Services: "/services",
  Contact: "/contact",
  "Work Details": "/work/alongside",
  "Blog Details": "/blog/category-of-one",
  "404": "/404",
  "Coming Soon": "/coming-soon",
  "Privacy Policy": "/privacy-policy",
  "Terms & Conditions": "/terms",
};
/** Light page-wide background containers made transparent so the white-theme KineticGrid shines through. */
const LIGHT_CANVAS_BG_IDS = new Set([
  "1:3",
  "27:2902",
  "27:2900",
  "27:2903",
  "291:5960",
  "191:8809",
  "191:8810",
  "365:8011",
  "365:8012",
]);

/**
 * Tall Figma wrappers that paint over later siblings (e.g. Contact form).
 * Pass clicks through; interactive children re-enable pointer events themselves.
 */
const POINTER_PASS_THROUGH_IDS = new Set([
  "27:2900", // home cream band covering FAQ + projects over Contact
  "22:2132", // projects wrapper inside that band
]);

function cloneSpec(spec: Spec): Spec {
  const cloned = JSON.parse(JSON.stringify(spec)) as Spec;
  const isHome = cloned.id === "1:3";
  const isAbout = cloned.id === "191:8809";
  const isContact = cloned.id === "365:8011";

  const findNode = (n: Node, id: string): Node | null => {
    if (n.id === id) return n;
    for (const c of n.c || []) {
      const found = findNode(c, id);
      if (found) return found;
    }
    return null;
  };

  const shiftFromY = (n: Node, minY: number, dy: number) => {
    if (n.y >= minY) n.y += dy;
    for (const c of n.c || []) shiftFromY(c, minY, dy);
  };

  /** Drop the static Figma footer so the shared React footer can sit underneath. */
  const replaceFigmaFooter = (footerId: string, parentIds: string[]) => {
    const footer = findNode(cloned.tree, footerId);
    if (!footer) return;
    const footerTop = footer.y;
    const detach = (n: Node) => {
      if (!n.c) return;
      n.c = n.c.filter((c) => c.id !== footerId);
      for (const c of n.c) detach(c);
    };
    detach(cloned.tree);
    for (const id of parentIds) {
      const parent = findNode(cloned.tree, id);
      if (parent && parent.y + parent.h > footerTop) {
        parent.h = Math.max(1, footerTop - parent.y);
      }
    }
    cloned.tree.h = Math.min(cloned.tree.h, footerTop);
    cloned.h = Math.min(cloned.h, footerTop);
  };

  /**
   * Swap static Figma fields for real HTML inputs and tighten the photo column
   * to the interactive form height. Returns pixels removed from the section.
   */
  const enableInteractiveContactForm = (
    formColId: string,
    imageColId: string,
    rowId: string,
    blockId: string,
  ) => {
    const formCol = findNode(cloned.tree, formColId);
    const imageCol = findNode(cloned.tree, imageColId);
    const row = findNode(cloned.tree, rowId);
    const block = findNode(cloned.tree, blockId);
    if (!formCol) return 0;
    const FORM_H = 448;
    const saved = Math.max(0, Math.round(formCol.h - FORM_H));
    formCol.contactFormInteractive = 1;
    formCol.h = FORM_H;
    formCol.c = undefined;
    if (imageCol) {
      shrinkNodeHeight(imageCol, FORM_H);
      imageCol.h = FORM_H;
    }
    if (row) row.h = FORM_H;
    if (block) {
      const headerH = Math.max(0, formCol.y - block.y);
      block.h = headerH + FORM_H;
    }
    return saved;
  };

  const collapseClientsSection = (
    sectionId: string,
    parentId: string,
    containerIds: string[],
    collapseH: number,
    thresholdY?: number,
  ) => {
    const target = findNode(cloned.tree, sectionId);
    if (!target) return;
    target.o = 0;
    const parent = findNode(cloned.tree, parentId);
    if (parent?.c) {
      parent.c = parent.c.filter((c) => c.id !== sectionId);
    }
    const minY = thresholdY ?? target.y + target.h - 1;
    shiftFromY(cloned.tree, minY, -collapseH);
    for (const containerId of containerIds) {
      const container = findNode(cloned.tree, containerId);
      if (container) container.h = Math.max(1, container.h - collapseH);
    }
    cloned.tree.h = Math.max(1, cloned.tree.h - collapseH);
    cloned.h = Math.max(1, cloned.h - collapseH);
  };

  if (isHome) {
    const processNode = findNode(cloned.tree, "52:4292");
    if (processNode && processNode.h < PROCESS_SECTION_H) {
      const processExtraH = PROCESS_SECTION_H - processNode.h;
      shiftFromY(cloned.tree, 4290, processExtraH);
      processNode.h = PROCESS_SECTION_H;
      const bodyContainer = findNode(cloned.tree, "52:4299");
      if (bodyContainer) bodyContainer.h += processExtraH;
      cloned.tree.h += processExtraH;
      cloned.h += processExtraH;
    }

    const stmtNode = findNode(cloned.tree, "7:1706");
    if (stmtNode) {
      const statementExtraH = STATEMENT_SECTION_H - stmtNode.h;
      shiftFromY(cloned.tree, 1600, statementExtraH);

      stmtNode.statementExpand = 1;
      stmtNode.x = 0;
      stmtNode.w = cloned.w;
      stmtNode.h = STATEMENT_SECTION_H;

      for (const containerId of ["7:1711", "27:2903", "52:4299"]) {
        const container = findNode(cloned.tree, containerId);
        if (container) container.h += statementExtraH;
      }
      cloned.tree.h += statementExtraH;
      cloned.h += statementExtraH;
    }

    const homeClients = findNode(cloned.tree, "5:543");
    if (homeClients) {
      collapseClientsSection("5:543", "27:2903", ["27:2903", "52:4299"], homeClients.h);
    }

    const faqSection = findNode(cloned.tree, "5:1127");
    const contactSection = findNode(cloned.tree, "5:1361");
    if (faqSection && contactSection) {
      // FAQ top/bottom rhythm: large equal padding; Contact gap matches the top space.
      const FAQ_CONTACT_TRIM = 400;
      shiftFromY(cloned.tree, contactSection.y - 1, -FAQ_CONTACT_TRIM);
      faqSection.h = Math.max(780, faqSection.h - FAQ_CONTACT_TRIM);
      for (const containerId of ["27:2902", "52:4299"]) {
        const container = findNode(cloned.tree, containerId);
        if (container) container.h = Math.max(1, container.h - FAQ_CONTACT_TRIM);
      }
      cloned.tree.h = Math.max(1, cloned.tree.h - FAQ_CONTACT_TRIM);
      cloned.h = Math.max(1, cloned.h - FAQ_CONTACT_TRIM);
    }

    // Tighten homepage Contact Us Today fields to match a compact form.
    {
      const contactSectionAfter = findNode(cloned.tree, "5:1361");
      const oldBottom = contactSectionAfter ? contactSectionAfter.y + contactSectionAfter.h : 0;
      const saved = enableInteractiveContactForm("365:8901", "365:8953", "365:8900", "365:8887");
      if (saved > 0 && contactSectionAfter) {
        contactSectionAfter.h = Math.max(1, contactSectionAfter.h - saved);
        shiftFromY(cloned.tree, oldBottom - 0.5, -saved);
        for (const containerId of ["27:2902", "52:4299"]) {
          const container = findNode(cloned.tree, containerId);
          if (container) container.h = Math.max(1, container.h - saved);
        }
        cloned.tree.h = Math.max(1, cloned.tree.h - saved);
        cloned.h = Math.max(1, cloned.h - saved);
      }
    }

    // Projects stack: show the real client projects (name, year, services, link) and drop the
    // spare Figma card, since there are three projects for four drawn cards.
    {
      const pin = findNode(cloned.tree, "22:2137");
      if (pin?.c) {
        const oldBottom = pin.y + pin.h;
        const cardH = pin.c[0]?.h ?? 0;
        const usedCards = pin.c.slice(0, stackProjects.length);
        const removedCards = pin.c.length - usedCards.length;

        usedCards.forEach((card, i) => {
          const project = stackProjects[i];
          const texts: Node[] = [];
          let viewGroup = null as Node | null;
          const collect = (n: Node, parent: Node | null, grand: Node | null) => {
            if (n.tx) {
              texts.push(n);
              if (n.tx.trim() === "VIEW PROJECT") viewGroup = grand;
            }
            for (const c of n.c || []) collect(c, n, parent);
          };
          collect(card, null, null);
          // Swap the full-card photo for this project's showcase video.
          const findPhoto = (n: Node): Node | null => {
            if (n.f?.img && n.w >= 1800) return n;
            for (const c of n.c || []) {
              const hit = findPhoto(c);
              if (hit) return hit;
            }
            return null;
          };
          const photo = findPhoto(card);
          if (photo) photo.projectMedia = project.slug;
          // Figma order per card: title, year, three services, "VIEW PROJECT".
          if (texts.length !== 6 || !viewGroup) return;
          const [title, year, ...rest] = texts;
          const services = rest.slice(0, 3);
          title.tx = project.title;
          title.w = Math.max(title.w, 640); // long names must not wrap
          year.tx = `Year\n${project.year}`;
          services.forEach((svc, s) => {
            svc.tx = project.services[s] ?? "";
            svc.w = Math.max(svc.w, 220);
          });
          (viewGroup as Node).href = project.href;
        });

        if (removedCards > 0 && cardH > 0) {
          const delta = removedCards * cardH;
          pin.c = usedCards;
          pin.h -= delta;
          shiftFromY(cloned.tree, oldBottom - 0.5, -delta);
          // Shrink every container that wrapped the removed cards.
          const shrinkAncestors = (n: Node) => {
            for (const c of n.c || []) {
              if (c !== pin && c.y <= pin.y && c.y + c.h >= oldBottom - 1) {
                c.h = Math.max(1, c.h - delta);
                shrinkAncestors(c);
              }
            }
          };
          shrinkAncestors(cloned.tree);
          cloned.tree.h = Math.max(1, cloned.tree.h - delta);
          cloned.h = Math.max(1, cloned.h - delta);
        }
      }
    }

    // Service-card subtext was italic #818181 on every card (unreadable on the orange one).
    // Upright, slightly larger, and tinted per card background for proper contrast.
    const SERVICE_SUBTEXT: Record<string, string> = {
      "309:6364": "#B8B8B8", // black card
      "321:6443": "#FFEFE6", // orange card
      "321:6485": "#5A5A5A", // white card
      "321:6506": "#B8B8B8", // black card
    };
    for (const [id, color] of Object.entries(SERVICE_SUBTEXT)) {
      const sub = findNode(cloned.tree, id);
      if (!sub?.ty) continue;
      sub.ty = { ...sub.ty, it: false, fw: 500, fs: 16, lh: 22, c: color };
      sub.w = Math.max(sub.w, 220);
    }

    // Process card descriptions are longer now: slightly smaller type, and the title + text
    // block moves up so the copy stays inside the card.
    for (const [groupId, textId] of [
      ["5:700", "5:702"],
      ["5:712", "5:714"],
      ["5:724", "5:726"],
      ["5:736", "5:738"],
    ] as const) {
      const text = findNode(cloned.tree, textId);
      if (!text?.ty) continue;
      text.ty = { ...text.ty, fs: 16, lh: 22 };
      text.y -= 34;
      text.h = 22 * 8;
      const group = findNode(cloned.tree, groupId);
      const title = group?.c?.find((c) => c.id !== textId);
      if (title) title.y -= 34;
    }

    // Remove the "2026 / Agency" meta row and pull the MARKETING hero fold cleanly up under SiteHeader.
    for (const hideId of ["6:1550", "6:1538", "6:1549"]) {
      const target = findNode(cloned.tree, hideId);
      if (target) target.o = 0;
    }
    const bodyRoot = findNode(cloned.tree, "52:4299");
    if (bodyRoot) {
      const HERO_TOP_TRIM = 186;
      const HERO_GAP_TRIM = 18;
      const shiftHero = (n: Node) => {
        n.y -= HERO_TOP_TRIM + (n.y >= 600 ? HERO_GAP_TRIM : 0);
        for (const c of n.c || []) shiftHero(c);
      };
      shiftHero(bodyRoot);
      const totalTrim = HERO_TOP_TRIM + HERO_GAP_TRIM;
      cloned.tree.h = Math.max(1, cloned.tree.h - totalTrim);
      cloned.h = Math.max(1, cloned.h - totalTrim);
    }

    // Use the shared interactive React <Footer /> on Home desktop/tablet as well.
    const homeFooter = findNode(cloned.tree, "5:1375");
    const homeBody = findNode(cloned.tree, "27:2902");
    if (homeFooter) {
      const footerTop = homeFooter.y;
      if (homeBody?.c) {
        homeBody.c = homeBody.c.filter((c) => c.id !== "5:1375");
        homeBody.h = Math.max(1, footerTop - homeBody.y);
      }
      if (bodyRoot) {
        bodyRoot.h = Math.max(1, footerTop - bodyRoot.y);
      }
      cloned.tree.h = footerTop;
      cloned.h = footerTop;
    }
  }

  if (isAbout) {
    collapseClientsSection("291:4490", "191:8810", ["191:8810"], 509, 2100);

    const adjustFrameH = (delta: number) => {
      cloned.tree.h = Math.max(1, cloned.tree.h + delta);
      cloned.h = Math.max(1, cloned.h + delta);
      const canvas = findNode(cloned.tree, "191:8810");
      if (canvas) canvas.h = Math.max(1, canvas.h + delta);
    };
    const shiftX = (n: Node, dx: number) => {
      n.x += dx;
      for (const c of n.c || []) shiftX(c, dx);
    };
    /** Center a content column on the canvas so every section shares one left/right edge. */
    const centerColumn = (id: string) => {
      const col = findNode(cloned.tree, id);
      if (!col) return;
      const dx = (cloned.w - col.w) / 2 - col.x;
      if (Math.abs(dx) > 1) shiftX(col, dx);
    };

    // 1) The hero is now a real React section (AboutHeroSection) rendered above the frame.
    for (const hideId of ["191:8811", "365:10870"]) {
      const target = findNode(cloned.tree, hideId);
      if (target) target.o = 0;
    }

    // 2) Align every column to the same centered 1200px container.
    centerColumn("291:4799"); // Made to Make a Difference (was 44px right of center)
    {
      // The card row was drawn 1173px wide; stretch it to the shared 1200px container edges.
      const row = findNode(cloned.tree, "291:4805");
      const CONTAINER_W = 1200;
      if (row && row.w > 0 && row.w < CONTAINER_W) {
        const k = CONTAINER_W / row.w;
        const originX = row.x;
        const stretch = (n: Node) => {
          n.x = originX + (n.x - originX) * k;
          n.w *= k;
          for (const c of n.c || []) stretch(c);
        };
        stretch(row);
        shiftX(row, (cloned.w - CONTAINER_W) / 2 - row.x);
      }
    }
    centerColumn("191:9596"); // FAQ section (was 19px left of center)
    centerColumn("191:9452"); // Our Values
    centerColumn("309:6147"); // People title

    // 3) Even out vertical rhythm: People was tight against Values, Made sat too far from Values.
    const people = findNode(cloned.tree, "309:6146");
    const values = findNode(cloned.tree, "191:9451");
    let netShift = 0;
    if (people) {
      const PEOPLE_GAP = 100;
      shiftFromY(cloned.tree, people.y - 0.5, PEOPLE_GAP);
      netShift += PEOPLE_GAP;
    }
    if (values) {
      const VALUES_GAP_TRIM = 47;
      shiftFromY(cloned.tree, values.y - 0.5, -VALUES_GAP_TRIM);
      netShift -= VALUES_GAP_TRIM;
    }

    // 4) Remove the vacated hero band so the frame starts right under the React hero.
    const made = findNode(cloned.tree, "291:4798");
    if (made) {
      const HERO_BAND_TRIM = Math.max(0, Math.round(made.y - 40));
      shiftFromY(cloned.tree, made.y - 93, -HERO_BAND_TRIM);
      netShift -= HERO_BAND_TRIM;
    }
    adjustFrameH(netShift);

    // Pull the spinning CTA up under the FAQ so the gap matches the home page.
    const aboutFaq = findNode(cloned.tree, "191:9596");
    const aboutCta = findNode(cloned.tree, "191:9651");
    if (aboutFaq && aboutCta) {
      const HOME_FAQ_TO_NEXT = 650;
      const trim = Math.round(aboutCta.y - (aboutFaq.y + HOME_FAQ_TO_NEXT));
      if (trim > 0) {
        shiftFromY(cloned.tree, aboutCta.y - 0.5, -trim);
        aboutFaq.h = HOME_FAQ_TO_NEXT;
        adjustFrameH(-trim);
      }
    }

    replaceFigmaFooter("230:194", ["191:8810", "191:8809"]);
  }

  if (isContact) {
    // Compact Contact Us Today form + matching photo.
    {
      const formBlock = findNode(cloned.tree, "365:7876");
      const oldBottom = formBlock ? formBlock.y + formBlock.h : 0;
      const saved = enableInteractiveContactForm("365:7890", "365:7942", "365:7889", "365:7876");
      if (saved > 0 && oldBottom > 0) {
        shiftFromY(cloned.tree, oldBottom - 0.5, -saved);
        for (const containerId of ["365:8012", "365:8011"]) {
          const container = findNode(cloned.tree, containerId);
          if (container) container.h = Math.max(1, container.h - saved);
        }
        cloned.tree.h = Math.max(1, cloned.tree.h - saved);
        cloned.h = Math.max(1, cloned.h - saved);
      }
    }

    // Replace static roof/delivery FAQ (broken square icons) with the interactive accordion.
    const contactFaq = findNode(cloned.tree, "365:8599");
    if (contactFaq) {
      contactFaq.faqInteractive = 1;
      contactFaq.x = 0;
      contactFaq.w = cloned.w;
      const oldBottom = contactFaq.y + contactFaq.h;
      const targetH = 700;
      const trim = Math.max(0, Math.round(contactFaq.h - targetH));
      if (trim > 0) {
        contactFaq.h = targetH;
        shiftFromY(cloned.tree, oldBottom - 0.5, -trim);
        for (const containerId of ["365:8012", "365:8011"]) {
          const container = findNode(cloned.tree, containerId);
          if (container) container.h = Math.max(1, container.h - trim);
        }
        cloned.tree.h = Math.max(1, cloned.tree.h - trim);
        cloned.h = Math.max(1, cloned.h - trim);
      }
    }

    replaceFigmaFooter("365:8768", ["365:8012", "365:8011"]);
  }

  let minFrameBottom = cloned.h;
  const footerBgNodes: Node[] = [];
  const walk = (n: Node) => {
    if (FIGMA_NAV_IDS.has(n.id)) n.o = 0;
    if (LIGHT_CANVAS_BG_IDS.has(n.id)) delete n.f;
    if (SPIN_NODE_IDS.has(n.id)) n.spin = 1;
    if ((n.id === "6:1574" || n.id === "6:1584") && !n.href) n.href = "/contact";
    // the Career page is gone: Contact moves up into its slot in the contact-page footer list
    if (n.id === "365:8796") n.tx = "Contact";
    if (n.id === "365:8797") {
      n.o = 0;
      n.tx = "";
    }
    if (n.id === "6:1578" || n.id === "6:1579") delete n.svg;
    if (n.tx != null && n.y > 3000) {
      const mapped = FOOTER_HREF_MAP[n.tx.trim()];
      if (mapped) n.href = mapped;
    }
    if (FOOTER_BG_IDS.has(n.id)) footerBgNodes.push(n);

    if (FOOTER_WORDMARK_IDS.has(n.id)) {
      n.x = 60;
      n.w = spec.w - 120;
      n.h = Math.round(n.w * (318 / 2030));
      minFrameBottom = Math.max(minFrameBottom, n.y + n.h + 24);
    }

    // Avoid double-scrolling when both a wrapper and its inner strip are marked marquee,
    // and anchor negatively-offset Figma marquee strips to the full artboard width.
    if (n.marquee && hasMarqueeDescendant(n)) {
      delete n.marquee;
    }
    if (n.marquee && n.x < 0) {
      n.x = 0;
      n.w = spec.w;
    }

    // Keep “What we do / Depth in Every Dimension” above section photo backdrops,
    // centered in the artboard, and sized like “What we offer / Service”.
    if (n.tx?.includes("Depth in Every Dimension") && n.ty) {
      n.ty.ff = "Urbanist";
      n.ty.fw = 700;
      n.ty.fs = 89;
      n.ty.lh = 98;
      n.ty.ls = 0;
      n.ty.ah = "CENTER";
      n.h = 98;
      n.w = Math.min(spec.w - 48, Math.max(n.w, spec.w * 0.7));
      n.x = (spec.w - n.w) / 2;
      n.z = 5;
    }
    if (n.tx?.includes("What we do")) {
      if (n.ty) {
        n.ty.ff = "Urbanist";
        n.ty.fw = 600;
        n.ty.fs = 18;
        n.ty.lh = 24;
        n.ty.ah = "CENTER";
      }
      n.h = 24;
      n.w = Math.min(220, spec.w);
      n.x = (spec.w - n.w) / 2;
      n.z = 5;
    }
    // Elevate + lift the heading wrapper (and its absolute-positioned children)
    // so eyebrow/title stay stacked and the photo sibling cannot cover them.
    // Note: do not gate on raw y — About collapses the hero band and shifts this
    // block well below the original 4000px artboard coordinate.
    if (
      (n.c || []).some(
        (c) =>
          !!c.tx &&
          (c.tx.includes("Depth in Every Dimension") || c.tx.includes("What we do")),
      )
    ) {
      n.z = 5;
      const lift = 56;
      n.y = (n.y || 0) - lift;
      for (const c of n.c || []) c.y = (c.y || 0) - lift;
    }
    // About capability section: paint the full-bleed photo first, then copy + grid.
    if (n.id === "191:9551" && n.c?.length) {
      n.c = [...n.c].sort((a, b) => (a.f?.img ? 0 : 1) - (b.f?.img ? 0 : 1));
    }
    // Center the Brands card grid when it's a wide row that sits off-center.
    if (n.brandGrid === 1 || (n.w > spec.w * 0.55 && n.h > 300 && n.h < 600 && (n.y || 0) > 4000)) {
      n.x = Math.max(24, (spec.w - n.w) / 2);
    }

    for (const c of n.c || []) walk(c);
  };
  walk(cloned.tree);
  if (minFrameBottom > cloned.h) {
    cloned.h = minFrameBottom;
    cloned.tree.h = Math.max(cloned.tree.h, minFrameBottom);
    for (const bg of footerBgNodes) {
      bg.h = Math.max(bg.h, minFrameBottom - bg.y);
    }
  }
  return cloned;
}

function useViewportMode(): ViewportMode | null {
  const [mode, setMode] = useState<ViewportMode | null>(null);
  useEffect(() => {
    const phone = window.matchMedia("(max-width: 1024px)");
    const tablet = window.matchMedia("(min-width: 1025px) and (max-width: 1279px)");
    const apply = () => {
      if (phone.matches) setMode("phone");
      else if (tablet.matches) setMode("tablet");
      else setMode("desktop");
    };
    apply();
    phone.addEventListener("change", apply);
    tablet.addEventListener("change", apply);
    return () => {
      phone.removeEventListener("change", apply);
      tablet.removeEventListener("change", apply);
    };
  }, []);
  return mode;
}

/** Original home hero ("7:1700") cut out of the Figma home frame, used above the studio sections. */
const HOME_HERO_ID = "7:1700";

function heroOnlySpec(): Spec {
  const spec = cloneSpec(home as Spec);
  const keepPath = new Set(["52:4299", "27:2903", "7:1711", HOME_HERO_ID]);
  let heroBottom = 0;
  const prune = (n: Node) => {
    if (n.id === HOME_HERO_ID) {
      heroBottom = n.y + n.h;
      return;
    }
    n.c = (n.c || []).filter((c) => keepPath.has(c.id));
    n.c.forEach(prune);
  };
  prune(spec.tree);
  const h = Math.ceil(heroBottom + 24);
  const clampH = (n: Node) => {
    if (n.y + n.h > h) n.h = Math.max(1, h - n.y);
    (n.c || []).forEach((c) => c.id !== HOME_HERO_ID && clampH(c));
  };
  clampH(spec.tree);
  spec.tree.h = h;
  spec.h = h;
  return spec;
}

export function FigmaHomeHero() {
  const mode = useViewportMode();
  const spec = useMemo(heroOnlySpec, []);
  if (!mode) return <div style={{ minHeight: "100vh" }} />;
  if (mode === "phone") return <HomeMobileHero />;
  return (
    <HomeHeroMotion>
      <ScaledFrame spec={spec} padX={mode === "tablet" ? 12 : 0} />
    </HomeHeroMotion>
  );
}

/**
 * Viewport strategy:
 * - phone + tablet (≤1024): stacked React layouts (readable type; widen to 2–4 columns at md)
 * - small laptop (1025–1279): Figma DESKTOP frames scaled to width
 * - desktop (≥1280): Figma desktop frames 1:1
 */
export function FigmaScreen({ page }: { page: "home" | "about" | "contact" }) {
  const mode = useViewportMode();
  const desktop = useMemo(() => {
    const spec = page === "home" ? home : page === "about" ? about : contact;
    return cloneSpec(spec as Spec);
  }, [page]);

  // Avoid desktop ScaledFrame flash on phones before matchMedia runs.
  if (!mode) {
    return (
      <div
        data-viewport="pending"
        style={{ background: "transparent", minHeight: "100vh", overflowX: "hidden" }}
      >
        <SiteHeader />
      </div>
    );
  }

  if (mode === "phone") {
    return (
      <div
        data-viewport={mode}
        style={{ background: "transparent", minHeight: "100vh" }}
      >
        <SiteHeader />
        {page === "home" ? <HomeMobile /> : null}
        {page === "about" ? <AboutMobile /> : null}
        {page === "contact" ? <ContactMobile /> : null}
      </div>
    );
  }

  return (
    <div
      data-viewport={mode}
      style={{ background: "transparent", minHeight: "100vh", overflowX: "clip" }}
    >
      <SiteHeader />
      {page === "about" ? <AboutHeroSection /> : null}
      {page === "contact" ? <PageHero page="contact" /> : null}
      <ScaledFrame
        spec={desktop}
        // Slight inset when scaling wide desktop frames on tablet.
        padX={mode === "tablet" ? 12 : 0}
      />
      {page === "home" ? <HomeLineJourney /> : null}
      <div data-site-footer="1" className="relative z-20">
        <Footer submitLabel="Subscribe" />
      </div>
    </div>
  );
}
