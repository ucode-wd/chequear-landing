import { track } from "@vercel/analytics";
import { APP_STORE_URL, APP_WEB_URL, PLAY_STORE_URL } from "../data/links";

type Fbq = (...args: unknown[]) => void;
type Destination = "web_app" | "android_store" | "ios_store";

const OUTBOUND_SELECTOR =
    "a[href*='app.chequearapp.com.ar'], a[href*='play.google.com'], a[href*='apps.apple.com']";

// En el celular conviene la app (escaneo con cámara); en la compu, la plataforma web.
function deviceDestination(): Destination {
    const ua = navigator.userAgent;
    if (/android/i.test(ua)) return "android_store";
    // iPadOS se presenta como Mac con pantalla táctil
    if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) {
        return "ios_store";
    }
    return "web_app";
}

function urlFor(destination: Destination): string {
    if (destination === "android_store") return PLAY_STORE_URL;
    if (destination === "ios_store") return APP_STORE_URL;
    return APP_WEB_URL;
}

function destinationOf(href: string): Destination {
    if (href.includes("play.google.com")) return "android_store";
    if (href.includes("apps.apple.com")) return "ios_store";
    return "web_app";
}

function positionOf(link: HTMLAnchorElement): string {
    if (link.dataset.cta) return link.dataset.cta;
    if (link.closest("header")) return "header_link";
    if (link.closest("footer")) return "footer";
    if (link.closest("article")) return "articulo";
    return "otro";
}

/**
 * Etiqueta con UTM todas las salidas del blog hacia la app y registra los clics,
 * para saber qué artículo y qué posición de CTA generan registros.
 * page = slug del artículo (o "indice" para /blog).
 */
export function initBlogTracking(page: string) {
    if (typeof window === "undefined") return;
    const preferred = deviceDestination();

    document.querySelectorAll<HTMLAnchorElement>(OUTBOUND_SELECTOR).forEach((link) => {
        if (link.hasAttribute("data-cta-adaptativo")) {
            link.href = urlFor(preferred);
        }
        const position = positionOf(link);

        try {
            const url = new URL(link.href);
            url.searchParams.set("utm_source", "landing");
            url.searchParams.set("utm_medium", "blog");
            url.searchParams.set("utm_campaign", page);
            url.searchParams.set("utm_content", position);
            link.href = url.toString();
        } catch {
            // URL relativa o inválida: se deja como está
        }

        link.addEventListener("click", () => {
            const destination = destinationOf(link.href);
            try {
                track("app_click", { source: "blog", page, position, destination });
            } catch {
                // Analytics no debe romper la navegación
            }
            (window as { fbq?: Fbq }).fbq?.("trackCustom", "AppClick", { destination, position });
        });
    });
}

const STICKY_DISMISSED_KEY = "chequear_sticky_cta_cerrado";

/**
 * Barra fija inferior (solo móvil, donde el header no muestra botones).
 * Aparece después de la intro y se esconde cuando se ve el footer o si el usuario la cierra.
 */
export function initStickyCta() {
    const bar = document.getElementById("sticky-cta");
    if (!bar) return;
    try {
        if (sessionStorage.getItem(STICKY_DISMISSED_KEY)) return;
    } catch {
        // sessionStorage bloqueado: seguimos igual
    }

    let footerVisible = false;
    let dismissed = false;
    let shown: boolean | null = null;

    // Solo toca el DOM cuando cambia el estado, así se puede llamar en cada scroll.
    const update = () => {
        const show = !dismissed && !footerVisible && window.scrollY > 600;
        if (show === shown) return;
        shown = show;
        bar.classList.toggle("translate-y-full", !show);
        bar.classList.toggle("opacity-0", !show);
        bar.setAttribute("aria-hidden", show ? "false" : "true");
        bar.toggleAttribute("inert", !show);
    };

    const footer = document.querySelector("footer");
    if (footer && "IntersectionObserver" in window) {
        new IntersectionObserver((entries) => {
            footerVisible = entries.some((e) => e.isIntersecting);
            update();
        }).observe(footer);
    }

    window.addEventListener("scroll", update, { passive: true });

    document.getElementById("sticky-cta-close")?.addEventListener("click", () => {
        dismissed = true;
        try {
            sessionStorage.setItem(STICKY_DISMISSED_KEY, "1");
        } catch {
            // sin persistencia: solo se cierra en esta página
        }
        update();
    });

    update();
}
