const axios = require('axios');
const NodeCache = require('node-cache');

// Cache: 30 mins for search results, 1hr for product details
const searchCache = new NodeCache({ stdTTL: 1800 });
const productCache = new NodeCache({ stdTTL: 3600 });

const SERP_API_BASE = 'https://serpapi.com/search.json';

/**
 * Normalize a shopping result item from Google Shopping API response
 * Preserves ALL available fields from the API
 */
const normalizeShoppingResult = (item) => ({
  position: item.position,
  productId: item.product_id,
  title: item.title,
  productLink: item.product_link,
  immersiveProductPageToken: item.immersive_product_page_token || null,
  serpApiImmersiveLink: item.serpapi_immersive_product_api || null,
  source: item.source,
  sourceIcon: item.source_icon || item.favicon || null,
  multipleSources: item.multiple_sources || false,
  price: item.price || null,
  extractedPrice: item.extracted_price || null,
  originalPrice: item.original_price || null,
  extractedOriginalPrice: item.extracted_original_price || null,
  installment: item.installment || null,
  rating: item.rating || null,
  reviews: item.reviews || null,
  snippet: item.snippet || null,
  extensions: item.extensions || [],
  thumbnail: item.thumbnail,
  serpApiThumbnail: item.serpapi_thumbnail || null,
  delivery: item.delivery || null,
  tag: item.tag || null,
  onSale: item.on_sale || false,
  discount: item.discount || null,
});

/**
 * Normalize a store offer from Immersive Product API
 */
const normalizeStore = (store) => ({
  name: store.name,
  logo: store.logo || null,
  link: store.link,
  title: store.title || null,
  rating: store.rating || null,
  reviews: store.reviews || null,
  paymentMethods: store.payment_methods || null,
  tag: store.tag || null,
  detailsAndOffers: store.details_and_offers || [],
  coupon: store.coupon || null,
  discount: store.discount || null,
  price: store.price || null,
  extractedPrice: store.extracted_price || null,
  originalPrice: store.original_price || null,
  extractedOriginalPrice: store.extracted_original_price || null,
  monthlyPaymentDuration: store.monthly_payment_duration || null,
  installmentsDescription: store.installments_description || null,
  downPayment: store.down_payment || null,
  estimatedTax: store.estimated_tax || null,
  extractedEstimatedTax: store.extracted_estimated_tax || null,
  shipping: store.shipping || null,
  shippingExtracted: store.shipping_extracted || null,
  total: store.total || null,
  extractedTotal: store.extracted_total || null,
  isFreeShipping: store.shipping === 'Free' || store.shipping === '0' || store.details_and_offers?.some(d => d.toLowerCase().includes('free') && d.toLowerCase().includes('delivery')),
});

/**
 * Search Google Shopping
 */
const searchProducts = async ({ query, sortBy, minPrice, maxPrice, page = 0 }) => {
  const cacheKey = `search:${query}:${sortBy}:${minPrice}:${maxPrice}:${page}`;
  const cached = searchCache.get(cacheKey);
  if (cached) return { ...cached, fromCache: true };

  const params = {
    engine: 'google_shopping',
    q: query,
    api_key: process.env.SERP_API_KEY,
    gl: 'in',
    hl: 'en',
    location: 'India',
    start: page * 60 || 0,
  };

  if (sortBy) params.sort_by = sortBy; // 1 = price low-high, 2 = price high-low
  if (minPrice) params.min_price = minPrice;
  if (maxPrice) params.max_price = maxPrice;

  const response = await axios.get(SERP_API_BASE, { params, timeout: 15000 });
  const data = response.data;

  const result = {
    searchInfo: data.search_information || {},
    products: (data.shopping_results || []).map(normalizeShoppingResult),
    filters: data.filters || [],
    pagination: data.serpapi_pagination || {},
    totalResults: data.shopping_results?.length || 0,
  };

  searchCache.set(cacheKey, result);
  return result;
};

/**
 * Fetch immersive product details
 */
const getProductDetails = async ({ pageToken, moreStores = false }) => {
  const cacheKey = `product:${pageToken}:${moreStores}`;
  const cached = productCache.get(cacheKey);
  if (cached) return { ...cached, fromCache: true };

  const params = {
    engine: 'google_immersive_product',
    page_token: pageToken,
    api_key: process.env.SERP_API_KEY,
  };

  if (moreStores) params.more_stores = true;

  const response = await axios.get(SERP_API_BASE, { params, timeout: 15000 });
  const data = response.data;
  const pr = data.product_results || {};

  // Normalize stores and find best price / fastest delivery
  const stores = (pr.stores || []).map(normalizeStore);

  // Determine best price
  let bestPriceIndex = -1;
  let lowestPrice = Infinity;
  stores.forEach((store, i) => {
    const price = store.extractedPrice || store.extractedTotal;
    if (price && price < lowestPrice) {
      lowestPrice = price;
      bestPriceIndex = i;
    }
  });

  // Detect fastest delivery (free next-day delivery or same day)
  let fastestDeliveryIndex = -1;
  stores.forEach((store, i) => {
    const details = store.detailsAndOffers.join(' ').toLowerCase();
    if (details.includes('same day') || details.includes('next-day') || details.includes('next day')) {
      if (fastestDeliveryIndex === -1) fastestDeliveryIndex = i;
    }
  });

  const result = {
    thumbnails: pr.thumbnails || [],
    title: pr.title,
    brand: pr.brand || null,
    reviews: pr.reviews || null,
    rating: pr.rating || null,
    priceRange: pr.price_range || null,
    criticRatings: pr.critic_ratings || [],
    ratings: pr.ratings || [],
    reviewsImages: pr.reviews_images || [],
    stores,
    storesNextPageToken: pr.stores_next_page_token || null,
    bestPriceIndex,
    fastestDeliveryIndex,
    aboutProduct: pr.about_the_product || null,
    topInsights: pr.top_insights || null,
    userReviews: pr.user_reviews || [],
    videos: pr.videos || [],
    discussionsAndForums: pr.discussions_and_forums || [],
    moreOptions: pr.more_options || [],
    variants: pr.variants || [],
    relatedSearches: data.related_searches || [],
  };

  productCache.set(cacheKey, result);
  return result;
};

/**
 * Get trending products for homepage categories
 */
const getTrendingByCategory = async (category) => {
  const cacheKey = `trending:${category}`;
  const cached = searchCache.get(cacheKey);
  if (cached) return cached;

  const result = await searchProducts({ query: category });
  const trending = result.products.slice(0, 8);
  searchCache.set(cacheKey, trending, 3600); // 1 hour cache for trending
  return trending;
};

module.exports = { searchProducts, getProductDetails, getTrendingByCategory };
