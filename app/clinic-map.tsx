'use client';

import { useEffect, useRef, useState } from 'react';
import type { LayerGroup, Map as LeafletMap } from 'leaflet';
import { type Clinic, type Coordinates } from './clinics';

type Props = {
  clinics: Clinic[];
  origin: Coordinates | null;
  onSelect: (clinic: Clinic) => void;
};

const center: Coordinates = [14.602, 121.025];

export default function ClinicMap({ clinics, origin, onSelect }: Props) {
  const element = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const markers = useRef<LayerGroup | null>(null);
  const [leaflet, setLeaflet] = useState<typeof import('leaflet')>();
  const [tileError, setTileError] = useState(false);

  useEffect(() => {
    let disposed = false;
    const container = element.current!;
    let observer: ResizeObserver | undefined;

    import('leaflet').then((library) => {
      if (disposed) return;

      const instance = library.map(container, { scrollWheelZoom: false, minZoom: 9, maxZoom: 18 })
        .setView(center, 12);
      library.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).on('tileerror', () => setTileError(true))
        .on('tileload', () => setTileError(false))
        .addTo(instance);
      map.current = instance;
      markers.current = library.layerGroup().addTo(instance);
      observer = new ResizeObserver(() => instance.invalidateSize());
      observer.observe(container);
      setLeaflet(library);
    }).catch(() => {
      if (!disposed) setTileError(true);
    });

    return () => {
      disposed = true;
      observer?.disconnect();
      map.current?.remove();
      map.current = null;
      markers.current = null;
    };
  }, []);

  useEffect(() => {
    if (!leaflet || !map.current || !markers.current) return;
    const layer = markers.current;
    layer.clearLayers();

    const icon = leaflet.divIcon({
      className: 'clinic-marker', html: '<span aria-hidden="true">+</span>',
      iconSize: [34, 34], iconAnchor: [17, 34], tooltipAnchor: [0, -28],
    });

    for (const clinic of clinics) {
      const marker = leaflet.marker(clinic.point, { icon, title: clinic.name }).addTo(layer);
      const label = document.createElement('span');
      label.textContent = clinic.name;
      marker.bindTooltip(label, { direction: 'top' }).on('click', () => onSelect(clinic));
      const markerElement = marker.getElement();
      markerElement?.setAttribute('aria-label', `View ${clinic.name}`);
      markerElement?.addEventListener('keydown', (event) => {
        if (event.key === ' ') {
          event.preventDefault();
          onSelect(clinic);
        }
      });
    }

    if (origin) {
      leaflet.circleMarker(origin, { radius: 7, color: '#fff', weight: 3, fillColor: '#186be7', fillOpacity: 1 })
        .bindTooltip('Your location').addTo(layer);
    }

    const points = clinics.map((clinic) => clinic.point);
    if (origin && origin[0] > 14.25 && origin[0] < 14.95 && origin[1] > 120.65 && origin[1] < 121.35) {
      points.push(origin);
    }
    const instance = map.current;
    if (!points.length) {
      instance.setView(center, 12, { animate: false });
      return;
    }

    const container = instance.getContainer();
    const fitMarkers = () => {
      instance.invalidateSize({ pan: false });
      instance.fitBounds(leaflet.latLngBounds(points), { padding: [52, 52], maxZoom: 14, animate: false });
    };

    if (container.clientWidth > 0) {
      fitMarkers();
      return;
    }

    const reveal = new ResizeObserver(() => {
      if (container.clientWidth === 0) return;
      reveal.disconnect();
      fitMarkers();
    });
    reveal.observe(container);
    return () => reveal.disconnect();
  }, [leaflet, clinics, origin, onSelect]);

  return (
    <div className="map-panel">
      <div ref={element} className="map-canvas" aria-label="Map of the clinic search results" />
      {tileError && <p className="tile-note" role="status">Map tiles are temporarily unavailable. Clinic details still include directions.</p>}
    </div>
  );
}
