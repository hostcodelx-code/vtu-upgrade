export const maskEmail = (email: string) => {
  const [name, domain] = email.split('@');
  if (!domain) return email;
  return `${name.slice(0, 2)}***@${domain}`;
};

export const maskPhone = (phone: string) => {
  if (!phone) return '';
  return phone.slice(0, 4) + '****' + phone.slice(-3);
};