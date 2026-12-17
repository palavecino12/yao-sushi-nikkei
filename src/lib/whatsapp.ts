/** Arma un enlace de WhatsApp con mensaje opcional ya codificado. */
export function whatsappUrl(phone: string, message?: string) {
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${phone}${query}`;
}
