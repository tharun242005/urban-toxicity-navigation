export interface GeocodeResult {
  display_name: string;
  lat: number;
  lon: number;
}

/**
 * Simple geocoding using OpenStreetMap Nominatim.
 * Strictly focused on Bengaluru to improve relevance.
 */
export async function searchLocation(query: string): Promise<GeocodeResult[]> {
  if (!query || query.length < 3) return [];
  
  try {
    const url = new URL('https://nominatim.openstreetmap.org/search');
    
    // Ensure Bengaluru context without duplicating it if user typed it
    const cleanQuery = query.toLowerCase().includes('bengaluru') || query.toLowerCase().includes('bangalore')
      ? query 
      : `${query}, Bengaluru`;
      
    url.searchParams.append('q', cleanQuery);
    url.searchParams.append('format', 'json');
    url.searchParams.append('limit', '5');
    url.searchParams.append('addressdetails', '1');
    // Bangalore bounding box (left,top,right,bottom)
    url.searchParams.append('viewbox', '77.4,13.2,77.8,12.7');
    url.searchParams.append('bounded', '1');
    
    const response = await fetch(url.toString(), {
      headers: {
        'Accept-Language': 'en',
        'User-Agent': 'UrbanToxicityNavigation/1.0 (Research prototype)'
      }
    });
    
    if (!response.ok) return [];
    
    const data = await response.json();
    return data.map((item: any) => ({
      display_name: item.display_name,
      lat: parseFloat(item.lat),
      lon: parseFloat(item.lon)
    }));
  } catch (err) {
    console.error("Geocoding failed:", err);
    return [];
  }
}
