import { supabase, isSupabaseConfigured } from '../config/supabase';
import { OFFICIAL_CATEGORIES } from '../config/constants';
import { slugify } from '../utils/validation';

/**
 * Fetch all active categories sorted by sort_order.
 */
export async function fetchCategories() {
  if (!isSupabaseConfigured) return OFFICIAL_CATEGORIES;
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });
  if (error) throw error;
  return data?.length ? data : OFFICIAL_CATEGORIES;
}

/**
 * Fetch products with their category and product_variants.
 */
export async function fetchProducts(filters = {}) {
  if (!isSupabaseConfigured) return [];

  let query = supabase
    .from('products')
    .select(`
      *,
      category:categories(id, name, slug, icon),
      variants:product_variants(*)
    `)
    .order('created_at', { ascending: false });

  if (filters.onlyAvailable) {
    query = query.eq('is_available', true);
  }
  if (filters.categoryId) {
    query = query.eq('category_id', filters.categoryId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(normalizeProduct);
}

export async function fetchProductByIdOrSlug(idOrSlug) {
  if (!isSupabaseConfigured) return null;

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
  const column = isUuid ? 'id' : 'slug';

  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(id, name, slug, icon),
      variants:product_variants(*)
    `)
    .eq(column, idOrSlug)
    .maybeSingle();

  if (error) throw error;
  return data ? normalizeProduct(data) : null;
}

export async function fetchProductReviews(productId) {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('reviews')
    .select('*, profile:profiles(full_name)')
    .eq('product_id', productId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function submitProductReview({ productId, userId, rating, comment }) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured yet.');
  const { data, error } = await supabase
    .from('reviews')
    .upsert(
      { product_id: productId, user_id: userId, rating: Number(rating), comment: comment.trim() },
      { onConflict: 'product_id,user_id' }
    )
    .select()
    .single();
  if (error) throw error;
  return data;
}

export function normalizeProduct(product) {
  const variants = Array.isArray(product.variants) ? [...product.variants] : [];
  variants.sort((a, b) => {
    if (a.is_default && !b.is_default) return -1;
    if (!a.is_default && b.is_default) return 1;
    return Number(a.discounted_price || a.original_price) - Number(b.discounted_price || b.original_price);
  });

  const defaultVariant = variants[0] || {
    id: `${product.id}-default`,
    label: '1 unit',
    original_price: 0,
    discounted_price: 0,
    discount_percent: 0,
    stock: 0,
    is_available: false,
    is_default: true,
  };

  const totalStock = variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
  const maxDiscount = variants.reduce((max, v) => Math.max(max, Number(v.discount_percent) || 0), 0);

  return {
    ...product,
    variants,
    defaultVariant,
    totalStock,
    maxDiscount,
  };
}

/**
 * Filter and sort products on client for snappy UX across search, brand, category, price, discount & stock.
 */
export function filterAndSortProducts(products, options = {}) {
  const {
    search = '',
    categorySlug = '',
    brand = '',
    minPrice = '',
    maxPrice = '',
    inStockOnly = false,
    discountedOnly = false,
    sortBy = 'featured',
  } = options;

  const q = search.trim().toLowerCase();

  let list = products.filter((p) => {
    const v = p.defaultVariant;
    const price = Number(v?.discounted_price || v?.original_price || 0);

    if (categorySlug && p.category?.slug !== categorySlug) return false;
    if (brand && p.brand?.toLowerCase() !== brand.toLowerCase()) return false;
    if (inStockOnly && (!p.is_available || p.totalStock <= 0)) return false;
    if (discountedOnly && p.maxDiscount <= 0) return false;
    if (minPrice !== '' && price < Number(minPrice)) return false;
    if (maxPrice !== '' && price > Number(maxPrice)) return false;

    if (q) {
      const hay = `${p.name} ${p.brand} ${p.category?.name || ''} ${p.description || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  list = [...list];
  switch (sortBy) {
    case 'price_asc':
      list.sort(
        (a, b) =>
          Number(a.defaultVariant?.discounted_price || a.defaultVariant?.original_price || 0) -
          Number(b.defaultVariant?.discounted_price || b.defaultVariant?.original_price || 0)
      );
      break;
    case 'price_desc':
      list.sort(
        (a, b) =>
          Number(b.defaultVariant?.discounted_price || b.defaultVariant?.original_price || 0) -
          Number(a.defaultVariant?.discounted_price || a.defaultVariant?.original_price || 0)
      );
      break;
    case 'popularity':
      list.sort((a, b) => (Number(b.sales_count) || 0) - (Number(a.sales_count) || 0));
      break;
    case 'discount':
      list.sort((a, b) => (Number(b.maxDiscount) || 0) - (Number(a.maxDiscount) || 0));
      break;
    case 'newest':
      list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      break;
    default:
      list.sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
      break;
  }
  return list;
}

/**
 * Upload an image file to Supabase Storage bucket `product-images`.
 */
export async function uploadProductImage(file, folder = 'products') {
  if (!isSupabaseConfigured) {
    throw new Error('Configure Supabase credentials in .env before uploading images.');
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safeName = slugify(file.name.replace(/\.[^/.]+$/, '')) || 'image';
  const path = `${folder}/${Date.now()}-${safeName}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(path, file, { cacheControl: '3600', upsert: false });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('product-images').getPublicUrl(path);
  return data.publicUrl;
}
