# ☕ The Cozy Compass: An Open-Source Geospatial Cafe Finder 🗺️

A modern, interactive web application for coffee enthusiasts to efficiently discover and navigate to nearby cafes. This project prioritizes performance, geospatial accuracy, and a user-centric design using a lightweight, open-source stack.

## 🚀 Key Features and Benefits

| Feature                       | Description                                                                                           | Technical Implementation                                                                                      |
|-------------------------------|-------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------|
| **Accurate Proximity Sorting** | Cafes are sorted in the sidebar by distance from the user, providing actionable, real-time results.   | **Haversine Formula** (great-circle distance) in `src/utils/distance.ts`.                                    |
| **Professional Data Handling** | Markers cluster when zoomed out, improving map performance and decluttering the interface.            | **Leaflet.markercluster** plugin with custom styling.                                                        |
| **Intuitive User Experience**  | Clicking a cafe in the list pans the map (`flyTo`) and animates the marker.                          | React state management and custom **CSS keyframe animations**.                                               |
| **Smart Filtering & Ratings**  | Filter cafes by amenity tags (e.g., "Study-Friendly") and view mock star ratings.                    | Dynamic filtering logic for both component state and Leaflet marker layers.                                  |
| **Seamless Geolocation Fallback** | Handles browser geolocation permissions gracefully; defaults to a central city if denied.           | Robust `navigator.geolocation` handling with fallback logic.                                                 |

***

## ⚙️ Technical Architecture

### Stack

- **Framework:** React with TypeScript (Vite)
- **Mapping Library:** Leaflet.js
- **Map Data:** OpenStreetMap (OSM) Tiles
- **Geospatial Logic:** Custom JavaScript Haversine formula

### Project Structure




***

## 💻 Setup and Running Locally

### Prerequisites

- Node.js (LTS)
- npm or yarn

### Installation Steps

1. **Clone the Repository:**
    ```bash
    git clone https://github.com/Jagdish1123/nearby-cafes

    ```

2. **Install Dependencies:**
    ```bash
    npm install
    ```

3. **Start the Development Server:**
    ```bash
    npm run dev
    ```

4. **Access the Application:**
    Open the URL shown in your console (e.g., `http://localhost:5173/`).

***

## 🖼️ Application Interface

Responsive design ensures a seamless experience across desktop and mobile devices.

***

## 🔗 Getting Directions

The sidebar includes a "Directions" link that opens the cafe's coordinates in an external mapping application.

---
