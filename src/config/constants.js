export const BRAND = {
  name: 'QUICK SUPERMARKET',
  tagline: 'Your Daily Needs, Delivered Fast!',
  country: 'India',
  currency: 'INR',
  currencySymbol: '₹',
  deliveryType: 'Home Delivery Only',
};

export const OFFICIAL_CATEGORIES = [
  { id: 'cat-1', name: 'Fruits', slug: 'fruits', icon: '🍎', description: 'Fresh seasonal fruits & exotic produce', sort_order: 1 },
  { id: 'cat-2', name: 'Vegetables', slug: 'vegetables', icon: '🥦', description: 'Farm-fresh daily vegetables & leafy greens', sort_order: 2 },
  { id: 'cat-3', name: 'Rice and Rice Products', slug: 'rice-and-rice-products', icon: '🍚', description: 'Basmati, Sona Masoori, Poha, Idli Rava & more', sort_order: 3 },
  { id: 'cat-4', name: 'Dal and Pulses', slug: 'dal-and-pulses', icon: '🫘', description: 'Toor, Moong, Chana, Urad, Rajma & whole pulses', sort_order: 4 },
  { id: 'cat-5', name: 'Atta and Flour', slug: 'atta-and-flour', icon: '🌾', description: 'Whole wheat chakki atta, besan, maida & millets', sort_order: 5 },
  { id: 'cat-6', name: 'Milk and Dairy Products', slug: 'milk-and-dairy-products', icon: '🥛', description: 'Fresh milk, curd, paneer, butter, ghee & cheese', sort_order: 6 },
  { id: 'cat-7', name: 'Snacks and Biscuits', slug: 'snacks-and-biscuits', icon: '🍪', description: 'Namkeen, chips, biscuits, cookies & rusks', sort_order: 7 },
  { id: 'cat-8', name: 'Chocolates and Sweets', slug: 'chocolates-and-sweets', icon: '🍫', description: 'Chocolates, Indian mithai, candies & dessert mixes', sort_order: 8 },
  { id: 'cat-9', name: 'Cold Drinks and Juices', slug: 'cold-drinks-and-juices', icon: '🧃', description: 'Soft drinks, fruit juices, lassi & energy drinks', sort_order: 9 },
  { id: 'cat-10', name: 'Cooking Oil', slug: 'cooking-oil', icon: '🫗', description: 'Mustard, sunflower, groundnut, coconut & olive oil', sort_order: 10 },
  { id: 'cat-11', name: 'Spices and Masala', slug: 'spices-and-masala', icon: '🌶️', description: 'Whole spices, grounded powders & blended masalas', sort_order: 11 },
  { id: 'cat-12', name: 'Personal Care', slug: 'personal-care', icon: '🧴', description: 'Bath, hair care, oral care, skin care & grooming', sort_order: 12 },
  { id: 'cat-13', name: 'Cleaning Products', slug: 'cleaning-products', icon: '🧹', description: 'Detergents, dishwash, floor & surface cleaners', sort_order: 13 },
  { id: 'cat-14', name: 'Household Products', slug: 'household-products', icon: '🏠', description: 'Kitchen foils, tissues, batteries, bulbs & storage', sort_order: 14 },
  { id: 'cat-15', name: 'Baby Products', slug: 'baby-products', icon: '👶', description: 'Diapers, baby wipes, baby food & gentle skin care', sort_order: 15 },
  { id: 'cat-16', name: 'Frozen Foods', slug: 'frozen-foods', icon: '❄️', description: 'Frozen peas, snacks, parathas & ice creams', sort_order: 16 },
  { id: 'cat-17', name: 'Breakfast Products', slug: 'breakfast-products', icon: '🥣', description: 'Oats, cornflakes, muesli, jams, honey & spreads', sort_order: 17 },
  { id: 'cat-18', name: 'Tea and Coffee', slug: 'tea-and-coffee', icon: '☕', description: 'Assam & Darjeeling tea, green tea & filter coffee', sort_order: 18 },
];

export const ORDER_STATUSES = [
  'Order Placed',
  'Order Confirmed',
  'Preparing Your Order',
  'Ready for Delivery',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export const CANCELLABLE_ORDER_STATUSES = ['Order Placed', 'Order Confirmed'];

export const PAYMENT_METHODS = [
  { id: 'COD', label: 'Cash on Delivery', description: 'Pay with cash or UPI at your doorstep on delivery', badge: 'No extra fee' },
  { id: 'UPI', label: 'UPI (GPay, PhonePe, Paytm, BHIM)', description: 'Instant payment via Razorpay UPI Checkout', badge: 'Instant' },
  { id: 'DEBIT_CARD', label: 'Debit Card', description: 'Visa, Mastercard, RuPay Debit Cards via Razorpay', badge: 'Secure' },
  { id: 'CREDIT_CARD', label: 'Credit Card', description: 'Visa, Mastercard, Amex, RuPay Credit Cards via Razorpay', badge: 'Secure' },
];

export const VARIANT_SIZE_PRESETS = [
  '250 grams',
  '500 grams',
  '1 kilogram',
  '2 kilograms',
  '5 kilograms',
  '250 ml',
  '500 ml',
  '1 litre',
  '2 litres',
  '1 pack',
  '1 piece',
  'Combo Pack',
];

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal',
];
