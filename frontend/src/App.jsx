
import './App.css';

function App() {
  const properties = [
    {
      type: 'For Sale',
      price: 'PKR 25,000,000',
      location: 'DHA, Islamabad',
      title: 'Luxury Family House',
      image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800'
    },
    {
      type: 'For Rent',
      price: 'PKR 75,000/month',
      location: 'Bahria Town, Islamabad',
      title: 'Modern Apartment',
      image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800'
    },
    {
      type: 'For Sale',
      price: 'PKR 45,000,000',
      location: 'F-7, Islamabad',
      title: 'Beautiful Modern Villa',
      image: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800'
    }
  ];

  return (
    <div className="website">

      <header className="navbar">
        <div className="logo">
          <span>⌂</span>
          <div>
            <h1>Nestora</h1>
            <p>Find Your Dream Property</p>
          </div>
        </div>

        <nav>
          <a href="#home" className="active">Home</a>
          <a href="#properties">Properties</a>
          <a href="#about">About</a>
          <a href="#services">Services</a>
          <a href="#contact">Contact</a>
        </nav>

        <button className="login-btn">♟ Login</button>
      </header>

      <section className="hero" id="home">
        <div className="hero-content">
          <span className="tagline">Smart Choice. Better Living.</span>

          <h2>
            Find Your<br />
            <span>Dream</span> Property
          </h2>

          <p>
            Buy, Rent or Invest — with Nestora,<br />
            your trusted real estate partner.
          </p>

          <div className="search-box">
            <input type="text" placeholder="Search by location..." />

            <select>
              <option>Property Type</option>
              <option>House</option>
              <option>Apartment</option>
              <option>Plot</option>
            </select>

            <select>
              <option>Price Range</option>
              <option>Under 1 Crore</option>
              <option>1–5 Crore</option>
              <option>Above 5 Crore</option>
            </select>

            <button>⌕ Search</button>
          </div>
        </div>
      </section>

      <section className="featured" id="properties">
        <div className="section-heading">
          <span></span>
          <h2>Featured Properties</h2>
          <span></span>
          <button>View All →</button>
        </div>

        <div className="property-layout">
          <div className="property-grid">
            {properties.map((property, index) => (
              <div className="property-card" key={index}>
                <div className="property-image">
                  <img src={property.image} alt={property.title} />
                  <span className="property-type">{property.type}</span>
                  <button className="favorite">♡</button>
                  <strong className="price">{property.price}</strong>
                </div>

                <div className="property-info">
                  <h3>{property.title}</h3>
                  <p>📍 {property.location}</p>
                  <p>🛏 3 Bedrooms &nbsp; | &nbsp; 2 Bathrooms</p>
                </div>
              </div>
            ))}
          </div>

          <aside className="benefits" id="services">
            <div>
              <span>⌂</span>
              <section>
                <h3>Trusted Platform</h3>
                <p>Safe & Secure</p>
              </section>
            </div>

            <div>
              <span>☏</span>
              <section>
                <h3>24/7 Support</h3>
                <p>Always Here</p>
              </section>
            </div>

            <div>
              <span>♧</span>
              <section>
                <h3>Best Deals</h3>
                <p>At Great Prices</p>
              </section>
            </div>
          </aside>
        </div>
      </section>

      <footer id="contact">
        © 2026 Nestora. All Rights Reserved.
      </footer>

    </div>
  );
}

export default App;
