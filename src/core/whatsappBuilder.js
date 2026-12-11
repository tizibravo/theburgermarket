import { formatARS } from './priceUtils';

/**
 * Construye el enlace wa.me con el detalle completo del pedido.
 * NOTA DE NEGOCIO: El envío por WhatsApp no descuenta ni reserva stock en base de datos;
 * la confirmación final la realiza el local al recibir el mensaje.
 */
export function buildWhatsAppOrderUrl({
  whatsappNumber = '5492477346455',
  storeName = 'THE BURGER MARKET',
  lines = [],
  subtotal = 0,
  deliveryFee = 0,
  total = 0,
  fulfillment = 'pickup', // 'pickup' | 'delivery' | 'dinein'
  customerName = '',
  deliveryAddress = '',
  paymentMethod = 'Efectivo',
  generalNote = '',
}) {
  const cleanPhone = String(whatsappNumber).replace(/\D/g, '');
  const now = new Date();
  const timeStr = now.toLocaleTimeString('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const fulfillmentLabels = {
    pickup: 'Retiro en mostrador (Florida y 9 de Julio)',
    delivery: `Delivery (${deliveryAddress || 'A confirmar'})`,
    dinein: 'Comer en el local',
  };

  const itemBlocks = lines.map((line, index) => {
    const header = `*${index + 1}. ${line.quantity}x ${line.name}*${
      line.variantName ? ` — _${line.variantName}_` : ''
    } (${formatARS(line.lineTotal)})`;

    const details = [];
    if (line.removedIngredients?.length > 0) {
      details.push(`   • Sin: ${line.removedIngredients.join(', ')}`);
    }
    if (line.selectedExtras?.length > 0) {
      const extrasNames = line.selectedExtras
        .map((e) => `${e.name} (+${formatARS(e.price)})`)
        .join(', ');
      details.push(`   • Extras: ${extrasNames}`);
    }
    if (line.note) {
      details.push(`   • Nota: "${line.note}"`);
    }

    return [header, ...details].join('\n');
  });

  const summaryLines = [
    `🍔 *NUEVO PEDIDO — ${storeName}*`,
    `🕒 Hora: ${timeStr}`,
    customerName ? `👤 Cliente: *${customerName.trim()}*` : null,
    `📍 Modalidad: *${fulfillmentLabels[fulfillment] || fulfillment}*`,
    `💳 Pago: *${paymentMethod}*`,
    '',
    '📋 *DETALLE DEL PEDIDO:*',
    ...itemBlocks,
    '',
    `Subtotal: ${formatARS(subtotal)}`,
    fulfillment === 'delivery' ? `Envío: ${formatARS(deliveryFee)}` : null,
    `🔥 *TOTAL A PAGAR: ${formatARS(total)}*`,
    generalNote ? `\n📝 Observaciones: ${generalNote.trim()}` : null,
  ].filter((row) => row !== null);

  const encodedMessage = encodeURIComponent(summaryLines.join('\n'));
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}
