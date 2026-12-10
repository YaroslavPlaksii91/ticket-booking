function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function verificationEmail(name: string, url: string) {
  return {
    subject: 'Confirm your email',
    text: `Hi ${name},\n\nConfirm your email by opening this link:\n${url}\n\nThe link is valid for 24 hours.`,
    html: `<p>Hi ${escapeHtml(name)},</p><p><a href="${url}">Confirm your email</a></p><p>The link is valid for 24 hours.</p>`,
  };
}
