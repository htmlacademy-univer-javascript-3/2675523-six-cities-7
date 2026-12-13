import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import OffersMap from './map';
import { makeOffer } from '../../tests/fixtures';

const leaflet = vi.hoisted(() => ({
  createIcon: vi.fn(),
  createMap: vi.fn(),
  setView: vi.fn(),
  fitBounds: vi.fn(),
  removeMap: vi.fn(),
  createTileLayer: vi.fn(),
  createLayerGroup: vi.fn(),
  clearLayers: vi.fn(),
  addLayer: vi.fn(),
  removeLayer: vi.fn(),
  createMarker: vi.fn(),
  setIcon: vi.fn(),
  latLng: vi.fn(),
  latLngBounds: vi.fn(),
}));

vi.mock('leaflet', () => {
  type MockMapInstance = {
    setView: (center: unknown, zoom: number) => MockMapInstance;
    fitBounds: (bounds: unknown, options: unknown) => void;
    remove: () => void;
  };
  type MockMarkerLayer = {
    clearLayers: () => void;
    addLayer: (layer: unknown) => void;
    remove: () => void;
  };

  const mapInstance: MockMapInstance = {
    setView: (center, zoom) => {
      leaflet.setView(center, zoom);
      return mapInstance;
    },
    fitBounds: (bounds, options) => {
      leaflet.fitBounds(bounds, options);
    },
    remove: () => {
      leaflet.removeMap();
    },
  };
  const markerLayer: MockMarkerLayer = {
    clearLayers: () => {
      leaflet.clearLayers();
    },
    addLayer: (layer) => {
      leaflet.addLayer(layer);
    },
    remove: () => {
      leaflet.removeLayer();
    },
  };

  return {
    default: {
      icon: (options: unknown) => {
        leaflet.createIcon(options);
        return options;
      },
      map: (container: unknown) => {
        leaflet.createMap(container);
        return mapInstance;
      },
      tileLayer: () => ({ addTo: (map: unknown) => {
        void map;
        leaflet.createTileLayer();
      } }),
      layerGroup: () => ({ addTo: (map: unknown) => {
        void map;
        leaflet.createLayerGroup();
        return markerLayer;
      } }),
      marker: (coordinates: unknown, options: unknown) => {
        leaflet.createMarker(coordinates, options);
        return { setIcon: (icon: unknown) => {
          leaflet.setIcon(icon);
        } };
      },
      latLng: (latitude: number, longitude: number) => {
        leaflet.latLng(latitude, longitude);
        return { latitude, longitude };
      },
      latLngBounds: (coordinates: unknown[]) => {
        leaflet.latLngBounds(coordinates);
        return coordinates;
      },
    },
  };
});

describe('OffersMap', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates markers, fits them in view and highlights the active offer', () => {
    const offers = [makeOffer({ offerId: 'offer-1' }), makeOffer({ offerId: 'offer-2' })];
    const { unmount } = render(<OffersMap offers={offers} activeOfferId="offer-1" />);

    expect(screen.getByRole('region', { name: 'Map of rental offers' })).toBeInTheDocument();
    expect(leaflet.createMap).toHaveBeenCalledTimes(1);
    expect(leaflet.createMarker).toHaveBeenCalledTimes(2);
    expect(leaflet.addLayer).toHaveBeenCalledTimes(2);
    expect(leaflet.fitBounds).toHaveBeenCalledTimes(1);
    expect(leaflet.setIcon).toHaveBeenCalledWith(expect.objectContaining({
      iconUrl: '/img/pin-active.svg',
    }));

    unmount();
    expect(leaflet.removeLayer).toHaveBeenCalledTimes(1);
    expect(leaflet.removeMap).toHaveBeenCalledTimes(1);
  });

  it('centers the map on the single offer', () => {
    const offer = makeOffer({ offerId: 'offer-1' });
    render(<OffersMap offers={[offer]} />);

    expect(leaflet.setView).toHaveBeenCalledWith([offer.location.latitude, offer.location.longitude], 13);
    expect(leaflet.fitBounds).not.toHaveBeenCalled();
  });
});
