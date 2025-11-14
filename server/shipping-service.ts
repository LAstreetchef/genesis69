// EasyPost API configuration
const EASYPOST_API_KEY = process.env.EASYPOST_API_KEY || '';
const EASYPOST_API_URL = 'https://api.easypost.com/v2';

// Package specifications for 34oz x 6 bottle shipment
const PACKAGE_SPECS = {
  weight: 22, // pounds (18 lbs water + 6 lbs glass + packaging)
  length: 14, // inches
  width: 10,  // inches
  height: 10, // inches
};

// From address (Genesis Well location in Colebrook, NH)
const FROM_ADDRESS = {
  name: 'Genesis6:9 Water',
  street1: '1913 Rippling Brook Road',
  city: 'Colebrook',
  state: 'NH',
  zip: '03576',
  country: 'US',
  phone: '(603) 237-5000',
};

export interface ShippingAddress {
  name: string;
  street: string;
  street2?: string;
  city: string;
  state: string;
  zip: string;
  country?: string;
  phone?: string;
}

export interface ShippingRate {
  carrier: string;
  service: string;
  rate: number; // in dollars
  deliveryDays?: number;
  deliveryDate?: string;
  rateId?: string; // EasyPost rate ID for purchase
}

export interface ShippingEstimate {
  rates: ShippingRate[];
  selectedRate?: ShippingRate;
  totalCost: number; // includes handling fee
  handlingFee: number;
}

/**
 * Validates a shipping address
 */
export function validateShippingAddress(address: ShippingAddress): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!address.name || address.name.trim().length === 0) {
    errors.push('Recipient name is required');
  }
  
  if (!address.street || address.street.trim().length === 0) {
    errors.push('Street address is required');
  }
  
  if (!address.city || address.city.trim().length === 0) {
    errors.push('City is required');
  }
  
  if (!address.state || address.state.trim().length === 0) {
    errors.push('State is required');
  }
  
  if (!address.zip || !address.zip.match(/^\d{5}(-\d{4})?$/)) {
    errors.push('Valid ZIP code is required (e.g., 12345 or 12345-6789)');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Get shipping rates from EasyPost API
 */
export async function getShippingRates(toAddress: ShippingAddress): Promise<ShippingEstimate> {
  // Validate address first
  const validation = validateShippingAddress(toAddress);
  if (!validation.valid) {
    throw new Error(`Invalid shipping address: ${validation.errors.join(', ')}`);
  }

  // If EasyPost API key is not configured, return mock rates for development
  if (!EASYPOST_API_KEY || EASYPOST_API_KEY === '') {
    console.warn('[ShippingService] EasyPost API key not configured, using mock rates');
    return getMockShippingRates(toAddress);
  }

  try {
    // Create shipment in EasyPost to get rates
    const shipmentData = {
      shipment: {
        to_address: {
          name: toAddress.name,
          street1: toAddress.street,
          street2: toAddress.street2 || '',
          city: toAddress.city,
          state: toAddress.state,
          zip: toAddress.zip,
          country: toAddress.country || 'US',
          phone: toAddress.phone || '',
        },
        from_address: FROM_ADDRESS,
        parcel: {
          weight: PACKAGE_SPECS.weight,
          length: PACKAGE_SPECS.length,
          width: PACKAGE_SPECS.width,
          height: PACKAGE_SPECS.height,
        },
      },
    };

    const response = await fetch(`${EASYPOST_API_URL}/shipments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${EASYPOST_API_KEY}`,
      },
      body: JSON.stringify(shipmentData),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('[ShippingService] EasyPost API error:', error);
      throw new Error(`Failed to get shipping rates: ${response.statusText}`);
    }

    const shipment = await response.json() as any;
    
    // Parse rates from EasyPost response
    const rates: ShippingRate[] = (shipment.rates || []).map((rate: any) => ({
      carrier: rate.carrier,
      service: rate.service,
      rate: parseFloat(rate.rate),
      deliveryDays: rate.delivery_days,
      deliveryDate: rate.delivery_date,
      rateId: rate.id,
    }));

    // Sort by price (lowest first)
    rates.sort((a, b) => a.rate - b.rate);

    // Select the lowest rate by default
    const selectedRate = rates.length > 0 ? rates[0] : undefined;
    const handlingFee = 4.99;
    const totalCost = (selectedRate?.rate || 0) + handlingFee;

    return {
      rates,
      selectedRate,
      totalCost,
      handlingFee,
    };
  } catch (error) {
    console.error('[ShippingService] Error getting shipping rates:', error);
    // Fallback to mock rates on error
    console.warn('[ShippingService] Falling back to mock rates due to API error');
    return getMockShippingRates(toAddress);
  }
}

/**
 * Mock shipping rates for development/fallback
 */
function getMockShippingRates(toAddress: ShippingAddress): ShippingEstimate {
  // Calculate approximate distance-based pricing
  const baseRate = 15.00;
  const handlingFee = 4.99;

  // Simple distance estimation based on state
  const distanceMultiplier = getDistanceMultiplier(toAddress.state);
  
  const rates: ShippingRate[] = [
    {
      carrier: 'USPS',
      service: 'Ground Advantage',
      rate: baseRate * distanceMultiplier,
      deliveryDays: 5,
    },
    {
      carrier: 'USPS',
      service: 'Priority Mail',
      rate: (baseRate * distanceMultiplier) * 1.5,
      deliveryDays: 3,
    },
    {
      carrier: 'UPS',
      service: 'Ground',
      rate: (baseRate * distanceMultiplier) * 1.3,
      deliveryDays: 5,
    },
  ];

  const selectedRate = rates[0];
  const totalCost = selectedRate.rate + handlingFee;

  return {
    rates,
    selectedRate,
    totalCost,
    handlingFee,
  };
}

/**
 * Simple distance multiplier based on state (from NH)
 */
function getDistanceMultiplier(state: string): number {
  // New England states - close
  if (['NH', 'VT', 'ME', 'MA', 'RI', 'CT'].includes(state.toUpperCase())) {
    return 1.0;
  }
  
  // East Coast nearby
  if (['NY', 'NJ', 'PA', 'DE', 'MD', 'VA', 'WV'].includes(state.toUpperCase())) {
    return 1.2;
  }
  
  // Midwest
  if (['OH', 'MI', 'IN', 'IL', 'WI', 'MN', 'IA', 'MO', 'ND', 'SD', 'NE', 'KS'].includes(state.toUpperCase())) {
    return 1.4;
  }
  
  // South
  if (['NC', 'SC', 'GA', 'FL', 'AL', 'MS', 'LA', 'TN', 'KY', 'AR', 'OK', 'TX'].includes(state.toUpperCase())) {
    return 1.5;
  }
  
  // Mountain West
  if (['MT', 'WY', 'CO', 'NM', 'ID', 'UT', 'AZ', 'NV'].includes(state.toUpperCase())) {
    return 1.8;
  }
  
  // West Coast
  if (['WA', 'OR', 'CA'].includes(state.toUpperCase())) {
    return 2.0;
  }
  
  // Alaska, Hawaii - most expensive
  if (['AK', 'HI'].includes(state.toUpperCase())) {
    return 3.0;
  }
  
  // Default for territories or unknown
  return 1.5;
}

/**
 * Create a shipping label (for future implementation)
 */
export async function createShippingLabel(
  toAddress: ShippingAddress,
  rateId?: string
): Promise<{ trackingNumber: string; labelUrl: string; carrier: string }> {
  if (!EASYPOST_API_KEY || EASYPOST_API_KEY === '') {
    // Mock implementation for development
    const mockTrackingNumber = `MOCK${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    return {
      trackingNumber: mockTrackingNumber,
      labelUrl: 'https://example.com/mock-label.pdf',
      carrier: 'USPS',
    };
  }

  // Real EasyPost label creation would go here
  // This requires purchasing the shipment with the selected rate
  throw new Error('Shipping label creation not yet implemented');
}
