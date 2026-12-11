import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { type Offer } from '../../types/offer';
import {
  DEFAULT_MAP_ZOOM,
  MAP_BOUNDS_PADDING,
  MAP_MARKER_ICON_ANCHOR,
  MAP_MARKER_ICON_SIZE,
  MAP_START_CENTER,
  MIN_MAP_OFFERS_FOR_BOUNDS,
  SINGLE_ITEM_COUNT,
} from '../../constants';

type MapProps = {
  offers: Offer[];
  activeOfferId?: string | null;
  className?: string;
};

const DEFAULT_MARKER_ICON = L.icon({
  iconUrl: '/img/pin.svg',
  iconSize: MAP_MARKER_ICON_SIZE,
  iconAnchor: MAP_MARKER_ICON_ANCHOR,
});

const ACTIVE_MARKER_ICON = L.icon({
  iconUrl: '/img/pin-active.svg',
  iconSize: MAP_MARKER_ICON_SIZE,
  iconAnchor: MAP_MARKER_ICON_ANCHOR,
});

function OffersMap({ offers, activeOfferId = null, className = 'cities__map map' }: MapProps) {
  const mapContainerRef = useRef<HTMLElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const previousActiveOfferIdRef = useRef<string | null>(null);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) {
      return;
    }

    const markers = markersRef.current;
    const map = L.map(container).setView(MAP_START_CENTER, DEFAULT_MAP_ZOOM);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    const markerLayer = L.layerGroup().addTo(map);
    mapRef.current = map;
    markerLayerRef.current = markerLayer;

    return () => {
      markers.clear();
      markerLayer.remove();
      map.remove();
      markerLayerRef.current = null;
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const markerLayer = markerLayerRef.current;
    if (!map || !markerLayer) {
      return;
    }

    markerLayer.clearLayers();
    markersRef.current.clear();

    offers.forEach((offer) => {
      const marker = L.marker(
        [offer.location.latitude, offer.location.longitude],
        {
          icon: DEFAULT_MARKER_ICON,
          title: offer.title,
          alt: offer.title,
        }
      );
      markersRef.current.set(offer.offerId, marker);
      markerLayer.addLayer(marker);
    });

    if (offers.length >= MIN_MAP_OFFERS_FOR_BOUNDS) {
      const bounds = L.latLngBounds(offers.map((offer) => L.latLng(offer.location.latitude, offer.location.longitude)));
      map.fitBounds(bounds, { padding: MAP_BOUNDS_PADDING, maxZoom: DEFAULT_MAP_ZOOM });
    } else if (offers.length === SINGLE_ITEM_COUNT) {
      const { latitude, longitude } = offers[0].location;
      map.setView([latitude, longitude], DEFAULT_MAP_ZOOM);
    }
  }, [offers]);

  useEffect(() => {
    const previousActiveOfferId = previousActiveOfferIdRef.current;

    if (previousActiveOfferId !== activeOfferId && previousActiveOfferId) {
      markersRef.current.get(previousActiveOfferId)?.setIcon(DEFAULT_MARKER_ICON);
    }

    if (activeOfferId) {
      markersRef.current.get(activeOfferId)?.setIcon(ACTIVE_MARKER_ICON);
    }

    previousActiveOfferIdRef.current = activeOfferId;
  }, [activeOfferId, offers]);

  return <section className={className} ref={mapContainerRef} aria-label="Map of rental offers" />;
}

export default OffersMap;
