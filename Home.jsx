import React, { useState } from "react";
import "./Home.css";
import MapView from "./MapView";

function Home() {
  const locations = [
    { title: "Block A", category: "block", img: "https://placehold.co/300x200/333/fff?text=Block+A" },
    { title: "Block B", category: "block", img: "https://placehold.co/300x200/333/fff?text=Block+B" },
    { title: "Block C", category: "block", img: "https://placehold.co/300x200/333/fff?text=Block+C" },
    { title: "Block D", category: "block", img: "https://placehold.co/300x200/333/fff?text=Block+D" },
    { title: "Block E", category: "block", img: "https://placehold.co/300x200/333/fff?text=Block+E" },
    { title: "Block L", category: "block", img: "https://placehold.co/300x200/333/fff?text=Block+L" },
    { title: "Block M", category: "block", img: "https://placehold.co/300x200/333/fff?text=Block+M" },
    { title: "Academic Halls", category: "hall", img: "https://placehold.co/300x200/444/fff?text=Academic+Halls" },
    { title: "Seminar Hall", category: "hall", img: "https://placehold.co/300x200/444/fff?text=Seminar+Hall" },
    { title: "New Hall", category: "hall", img: "https://placehold.co/300x200/444/fff?text=New+Hall" },
    { title: "Ragavendra", category: "hall", img: "https://placehold.co/300x200/444/fff?text=Ragavendra" },
    { title: "Auditorium", category: "hall", img: "https://placehold.co/300x200/444/fff?text=Auditorium" },
    { title: "Volleyball Court", category: "sports", img: "https://placehold.co/300x200/335533/fff?text=Volleyball" },
    { title: "Kabaddi Ground", category: "sports", img: "https://placehold.co/300x200/335533/fff?text=Kabaddi" },
    { title: "Football Court", category: "sports", img: "https://placehold.co/300x200/335533/fff?text=Football" },
    { title: "Concrete and Highway", category: "lab", img: "https://placehold.co/300x200/444/fff?text=Concrete" },
    { title: "Surveying Lab", category: "lab", img: "https://placehold.co/300x200/444/fff?text=Surveying" },
    { title: "Fluid Lab", category: "lab", img: "https://placehold.co/300x200/444/fff?text=Fluid+Lab" },
    { title: "Thermal Lab 1", category: "lab", img: "https://placehold.co/300x200/444/fff?text=Thermal+1" },
    { title: "Thermal Lab 2", category: "lab", img: "https://placehold.co/300x200/444/fff?text=Thermal+2" },
    { title: "Civil Engineering Lab", category: "lab", img: "https://placehold.co/300x200/444/fff?text=Civil+Lab" },
    { title: "Dynamic of Machinery Lab", category: "lab", img: "https://placehold.co/300x200/444/fff?text=Dynamics" },
    { title: "Reynold Power Fabrication", category: "lab", img: "https://placehold.co/300x200/444/fff?text=Reynold" },
    { title: "Engineering Practical Lab", category: "lab", img: "https://placehold.co/300x200/444/fff?text=Eng+Practical" },
    { title: "Manufacturing Lab", category: "lab", img: "https://placehold.co/300x200/444/fff?text=Manufacturing" },
    { title: "Girls Hostel", category: "hostel", img: "https://placehold.co/300x200/553333/fff?text=Girls+Hostel" },
    { title: "Boys Hostel", category: "hostel", img: "https://placehold.co/300x200/333355/fff?text=Boys+Hostel" },
    { title: "Food Court", category: "other", img: "https://placehold.co/300x200/554433/fff?text=Food+Court" },
    { title: "Snacks Box", category: "other", img: "https://placehold.co/300x200/554433/fff?text=Snacks+Box" },
    { title: "Car Parking", category: "other", img: "https://placehold.co/300x200/444/fff?text=Car+Parking" },
  ];

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [destination, setDestination] = useState(null);

  const filteredCards = locations.filter(
    (loc) =>
      (filter === "all" || loc.category === filter) &&
      loc.title.toLowerCase().includes(search.toLowerCase())
  );

  const handleStart = () => {
    if (!selected) return alert("Please select a location first.");
    const destKey = selected.replace(/ /g, "");
    setDestination(destKey);
  };

  return (
    <>
      <header className="header">
        <div className="logo">CampusNav</div>
        <div className="search-container">
          <i className="fas fa-search search-icon"></i>
          <input
            type="text"
            className="search-input"
            placeholder="Search..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setFilter("all");
            }}
          />
        </div>
        <nav className="desktop-nav">
          <a href="#" className="d-nav-link active">Home</a>
          <a href="#" className="d-nav-link">Buildings</a>
          <a href="#" className="d-nav-link">Map</a>
        </nav>
      </header>

      <main className="main-container">
        <div className="filter-scroller">
          {["all", "block", "lab", "hall", "sports", "hostel", "other"].map((cat) => (
            <div
              key={cat}
              className={`chip ${filter === cat ? "active" : ""}`}
              onClick={() => {
                setFilter(cat);
                setSearch("");
                setSelected(null);
              }}
            >
              {cat.toUpperCase()}
            </div>
          ))}
        </div>

        <section className="map-section">
          <MapView destination={destination} />
        </section>

        <button className="start-btn" onClick={handleStart}>
          START
        </button>

        <div className="grid-layout">
          {filteredCards.map((item) => (
            <div
              key={item.title}
              className={`card ${selected === item.title ? "matched" : ""}`}
              onClick={() => setSelected(item.title)}
            >
              <img src={item.img} alt={item.title} />
              <div className="card-body">
                <div className="card-title">{item.title}</div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}

export default Home;
