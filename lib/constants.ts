export const PAKISTAN_CITIES = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan',
  'Peshawar', 'Quetta', 'Gujranwala', 'Sialkot', 'Sargodha', 'Bahawalpur',
  'Hyderabad', 'Sukkur', 'Abbottabad', 'Mardan', 'Gujrat', 'Larkana',
  'Sheikhupura', 'Jhelum', 'Mirpur', 'Muzaffarabad', 'Kohat', 'Dera Ghazi Khan',
  'Rahim Yar Khan', 'Nawabshah', 'Chiniot', 'Kamoke', 'Okara', 'Bhera',
];

export const FREE_DELIVERY_THRESHOLD = 5000;
export const DELIVERY_FEE = 199;

export function isValidPkPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s-]/g, '');
  return /^(\+?92|0)?3\d{9}$/.test(cleaned);
}
