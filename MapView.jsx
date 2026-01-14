import React, { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const redIcon = new L.Icon({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// -------- Nodes & adjacency --------
const nodes = {
  BlockA: { lat: 10.879577, lon: 77.021792 },
  BlockB: { lat: 10.878834, lon: 77.022383 },
  BlockBPath1: { lat: 10.879386, lon: 77.022571 },
  BlockBPath2: { lat: 10.879884, lon: 77.022519 },
  Entrance: { lat: 10.880306, lon: 77.022466 },
  L1: { lat: 10.880269, lon: 77.022019 },
  A1: { lat: 10.879846, lon: 77.022077 },
  A2: { lat: 10.879371, lon: 77.022130 },
  A3: { lat: 10.879804, lon: 77.021593 },
  D1: { lat: 10.879345, lon: 77.021678 },
  M1: { lat: 10.879736, lon: 77.021072 },
  C1: { lat: 10.879282, lon: 77.021157 },
  BlockC: { lat: 10.87905, lon: 77.020435 },
  BlockD: { lat: 10.879103, lon: 77.02153 },
  BlockE: { lat: 10.876864, lon: 77.020491 },
  BlockM: { lat: 10.880272, lon: 77.02095 },
  GirlsHostel: { lat: 10.877919, lon: 77.022621 },
};

const adjacency = {
  GirlsHostel: ["BlockB"],
  BlockB: ["BlockBPath1", "GirlsHostel"],
  BlockBPath1: ["BlockB", "BlockBPath2", "A2"],
  BlockBPath2: ["BlockBPath1", "Entrance"],
  Entrance: ["BlockBPath2", "L1"],
  L1: ["A1"],
  A1: ["L1", "A2"],
  A2: ["A1", "D1", "BlockBPath1"],
  A3: ["A1", "D1", "M1"],
  D1: ["A2", "A3", "BlockD", "C1"],
  C1: ["D1", "M1", "BlockC"],
  M1: ["A3", "C1", "BlockM"],
  BlockA: ["D1", "A1", "A2", "A3"],
  BlockC: ["C1"],
  BlockD: ["D1", "C1"],
  BlockE: ["BlockE"],
  BlockM: ["M1"],
};

// -------- Utilities --------
const toRadians = (deg) => (deg * Math.PI) / 180;
const haversine = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  lat1 = toRadians(lat1);
  lat2 = toRadians(lat2);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
};

const buildGraph = (adj, nodesObj) => {
  const graph = {};
  for (const node in adj) {
    graph[node] = adj[node].map((neighbor) => ({
      to: neighbor,
      distance: haversine(nodesObj[node].lat, nodesObj[node].lon, nodesObj[neighbor].lat, nodesObj[neighbor].lon),
    }));
  }
  return graph;
};

const astar = (graph, nodesObj, start, goal) => {
  const gScore = {},
    fScore = {},
    cameFrom = {};
  for (const n in nodesObj) gScore[n] = fScore[n] = Infinity;
  gScore[start] = 0;
  fScore[start] = haversine(nodesObj[start].lat, nodesObj[start].lon, nodesObj[goal].lat, nodesObj[goal].lon);
  const openSet = [start];

  while (openSet.length) {
    openSet.sort((a, b) => fScore[a] - fScore[b]);
    const current = openSet.shift();
    if (current === goal) {
      const path = [];
      let cur = current;
      while (cameFrom[cur]) {
        path.push(cur);
        cur = cameFrom[cur];
      }
      path.push(start);
      return path.reverse();
    }
    if (!graph[current]) continue;
    for (const edge of graph[current]) {
      const tentative = gScore[current] + edge.distance;
      if (tentative < gScore[edge.to]) {
        cameFrom[edge.to] = current;
        gScore[edge.to] = tentative;
        fScore[edge.to] =
          tentative + haversine(nodesObj[edge.to].lat, nodesObj[edge.to].lon, nodesObj[goal].lat, nodesObj[goal].lon);
        if (!openSet.includes(edge.to)) openSet.push(edge.to);
      }
    }
  }
  return [];
};

// -------- Component --------
export default function MapView({ destination }) {
  const mapRef = useRef(null);
  const [pathNodes, setPathNodes] = useState([]);
  const [userCoords, setUserCoords] = useState(null);

  useEffect(() => {
    if (!destination) return;

    const rawLat = prompt("Enter your latitude:");
    const rawLon = prompt("Enter your longitude:");
    if (!rawLat || !rawLon) return;

    const userLat = parseFloat(rawLat);
    const userLon = parseFloat(rawLon);
    if (isNaN(userLat) || isNaN(userLon)) return alert("Invalid coordinates!");

    const nodesCopy = { ...nodes, User: { lat: userLat, lon: userLon } };
    const adjacencyCopy = { ...adjacency };
    // nearest node
    let nearest = null,
      minDist = Infinity;
    for (const key in nodes) {
      const d = haversine(userLat, userLon, nodes[key].lat, nodes[key].lon);
      if (d < minDist) {
        minDist = d;
        nearest = key;
      }
    }
    adjacencyCopy.User = [nearest];
    adjacencyCopy[nearest] = adjacencyCopy[nearest] ? [...adjacencyCopy[nearest], "User"] : ["User"];

    const graph = buildGraph(adjacencyCopy, nodesCopy);
    const rawPath = astar(graph, nodesCopy, "User", destination);
    if (!rawPath.length) return alert("No path found.");

    setPathNodes(rawPath);
    setUserCoords({ lat: userLat, lon: userLon });

    setTimeout(() => {
      if (!mapRef.current) return;
      const latlngs = rawPath
        .map((p) => (p === "User" ? [userLat, userLon] : nodesCopy[p] ? [nodesCopy[p].lat, nodesCopy[p].lon] : null))
        .filter(Boolean);
      mapRef.current.fitBounds(latlngs, { padding: [60, 60] });
    }, 400);
  }, [destination]);

  return (
    <MapContainer
      bounds={[
        [10.8768, 77.0178],
        [10.8813, 77.0229],
      ]}
      maxBoundsViscosity={1.0}
      style={{ height: "100vh", width: "100%" }}
      zoom={17}
      whenCreated={(mapInstance) => (mapRef.current = mapInstance)}
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      {Object.entries(nodes).map(([name, coords]) => (
        <Marker key={name} position={[coords.lat, coords.lon]}>
          <Popup>{name}</Popup>
        </Marker>
      ))}

      {userCoords && (
        <Marker position={[userCoords.lat, userCoords.lon]} icon={redIcon}>
          <Popup>You are here</Popup>
        </Marker>
      )}

      {pathNodes.length > 0 && (
        <Polyline
          positions={pathNodes.map((p) => (p === "User" ? [userCoords.lat, userCoords.lon] : nodes[p] ? [nodes[p].lat, nodes[p].lon] : null)).filter(Boolean)}
          pathOptions={{ color: "red", weight: 5 }}
        />
      )}
    </MapContainer>
  );
}