export async function copyOrderTrackingId(orderId: string): Promise<void> {
  await navigator.clipboard.writeText(orderId);
}

export async function shareOrderTracking(orderId: string, shopName?: string): Promise<'shared' | 'copied'> {
  const url = `${window.location.origin}/customer-portal/orders`;
  const text = `Order ${orderId}${shopName ? ` from ${shopName}` : ''}. Sign in to SewWise to view its latest updates.`;

  if (navigator.share) {
    await navigator.share({ title: `SewWise order ${orderId}`, text, url });
    return 'shared';
  }

  await navigator.clipboard.writeText(`${text}\n${url}`);
  return 'copied';
}
