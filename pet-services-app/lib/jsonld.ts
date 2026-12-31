import { mediaUrl, type Park, type Provider } from './api';
import { SITE_URL } from './site';

type Place = Provider | Park;

export function providerData(p: Place, type: string, path: string) {
  return {
    '@type': type,
    name: p.name,
    url: `${SITE_URL}${path}`,
    ...(p.description ? { description: p.description } : {}),
    ...(p.imageUrl ? { image: mediaUrl(p.imageUrl) } : {}),
    ...(p.address ? { address: { '@type': 'PostalAddress', streetAddress: p.address, addressCountry: 'IR' } } : {}),
    ...(p.contactPhone ? { telephone: p.contactPhone } : {}),
    ...(p.lat !== null && p.lng !== null ? { geo: { '@type': 'GeoCoordinates', latitude: p.lat, longitude: p.lng } } : {}),
    // Only real reviews are reported.
    ...(p.reviewCount > 0 && p.rating ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.reviewCount } } : {}),
  };
}
