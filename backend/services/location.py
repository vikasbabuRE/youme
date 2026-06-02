"""
MindCare AI - Location Service
Finds nearby mental health professionals using OpenStreetMap (Nominatim + Overpass API).
"""

import httpx
import math
from typing import Optional


NOMINATIM_URL = "https://nominatim.openstreetmap.org"
OVERPASS_URL = "https://overpass-api.de/api/interpreter"

# Custom headers required by Nominatim usage policy
HEADERS = {
    "User-Agent": "MindCareAI/1.0 (mental-health-screening-app)"
}


async def geocode_location(location_name: str) -> Optional[dict]:
    """
    Convert a location name to coordinates using Nominatim.

    Args:
        location_name: City name or address string.

    Returns:
        Dict with lat, lon, display_name or None if not found.
    """
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                f"{NOMINATIM_URL}/search",
                params={
                    "q": location_name,
                    "format": "json",
                    "limit": 1,
                },
                headers=HEADERS,
            )
            results = response.json()

            if results:
                return {
                    "lat": float(results[0]["lat"]),
                    "lon": float(results[0]["lon"]),
                    "display_name": results[0]["display_name"],
                }
    except Exception as e:
        print(f"Geocoding error: {e}")

    return None


def _haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance between two points in kilometers using Haversine formula."""
    R = 6371  # Earth's radius in kilometers

    lat1_rad = math.radians(lat1)
    lat2_rad = math.radians(lat2)
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)

    a = (math.sin(dlat / 2) ** 2 +
         math.cos(lat1_rad) * math.cos(lat2_rad) *
         math.sin(dlon / 2) ** 2)

    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c


async def find_nearby_professionals(
    lat: float, lon: float, radius_km: float = 10.0
) -> list:
    """
    Search for nearby mental health professionals using OpenStreetMap Overpass API.

    Args:
        lat: Latitude of the search center.
        lon: Longitude of the search center.
        radius_km: Search radius in kilometers.

    Returns:
        List of dicts with name, address, distance, lat, lon, map_link, type.
    """
    radius_m = int(radius_km * 1000)

    # Overpass QL query to find mental health facilities
    overpass_query = f"""
    [out:json][timeout:15];
    (
      node["healthcare"="psychotherapist"](around:{radius_m},{lat},{lon});
      node["healthcare:speciality"="psychiatry"](around:{radius_m},{lat},{lon});
      node["amenity"="doctors"]["healthcare:speciality"="psychiatry"](around:{radius_m},{lat},{lon});
      node["amenity"="clinic"]["healthcare:speciality"="psychiatry"](around:{radius_m},{lat},{lon});
      node["amenity"="hospital"](around:{radius_m},{lat},{lon});
      node["healthcare"="doctor"]["healthcare:speciality"="psychiatry"](around:{radius_m},{lat},{lon});
      node["healthcare"="centre"](around:{radius_m},{lat},{lon});
      node["healthcare"="counselling"](around:{radius_m},{lat},{lon});
      way["amenity"="hospital"](around:{radius_m},{lat},{lon});
      way["amenity"="clinic"]["healthcare:speciality"="psychiatry"](around:{radius_m},{lat},{lon});
      way["healthcare"="hospital"](around:{radius_m},{lat},{lon});
    );
    out center body;
    """

    results = []

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.post(
                OVERPASS_URL,
                data={"data": overpass_query},
                headers=HEADERS,
            )
            data = response.json()

            for element in data.get("elements", []):
                tags = element.get("tags", {})

                # Get coordinates (center for ways, direct for nodes)
                elem_lat = element.get("lat") or element.get("center", {}).get("lat")
                elem_lon = element.get("lon") or element.get("center", {}).get("lon")

                if not elem_lat or not elem_lon:
                    continue

                name = tags.get("name", tags.get("operator", "Mental Health Facility"))
                
                # Build address from available tags
                address_parts = []
                for key in ["addr:street", "addr:housenumber", "addr:city", "addr:postcode", "addr:district"]:
                    if key in tags:
                        address_parts.append(tags[key])
                address = ", ".join(address_parts) if address_parts else tags.get("addr:full", "Address not available")

                distance = _haversine_distance(lat, lon, elem_lat, elem_lon)

                # Determine facility type
                facility_type = "Mental Health Facility"
                if tags.get("healthcare") == "psychotherapist":
                    facility_type = "Psychotherapist"
                elif tags.get("healthcare") == "counselling":
                    facility_type = "Counselling Centre"
                elif "psychiatry" in str(tags.get("healthcare:speciality", "")):
                    facility_type = "Psychiatrist"
                elif tags.get("amenity") == "hospital":
                    facility_type = "Hospital"
                elif tags.get("amenity") == "clinic":
                    facility_type = "Clinic"
                elif tags.get("healthcare") == "centre":
                    facility_type = "Healthcare Centre"

                # Build OpenStreetMap link
                map_link = f"https://www.openstreetmap.org/?mlat={elem_lat}&mlon={elem_lon}#map=17/{elem_lat}/{elem_lon}"

                results.append({
                    "name": name,
                    "type": facility_type,
                    "address": address,
                    "distance_km": round(distance, 2),
                    "lat": elem_lat,
                    "lon": elem_lon,
                    "phone": tags.get("phone", tags.get("contact:phone", "")),
                    "website": tags.get("website", tags.get("contact:website", "")),
                    "map_link": map_link,
                    "opening_hours": tags.get("opening_hours", ""),
                })

    except Exception as e:
        print(f"Overpass API error: {e}")

    # Sort by distance
    results.sort(key=lambda x: x["distance_km"])

    # Limit to top 20 results
    return results[:20]
