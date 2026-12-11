// Destinos de salida de la landing. Centralizados para que todos los CTA apunten a lo mismo.
export const APP_WEB_URL = "https://app.chequearapp.com.ar";
export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.ucode.chequear&hl=es_AR";
// Sin "?l=en-GB": ese parámetro mostraba la ficha del App Store en inglés.
export const APP_STORE_URL = "https://apps.apple.com/ar/app/chequear-verific%C3%A1-cheques/id6756928345";

// Mismo número que figura como teléfono de contacto en la landing.
export const WHATSAPP_NUMBER = "5493472526924";

export function whatsappUrl(mensaje: string): string {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`;
}
