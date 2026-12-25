import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './App.css';
import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';

const API = 'http://localhost:5000';

function App() {
  const [properties, setProperties] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedPrice, setSelectedPrice] = useState('');
  const [selectedBeds, setSelectedBeds] = useState('');
  const [sortOrder, setSortOrder] = useState('');
const [currentPage, setCurrentPage] = useState(1);
const propertiesPerPage = 6;
  const [showFilters, setShowFilters] = useState(false);
const [selectedPurpose, setSelectedPurpose] = useState('');
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [mapPosition, setMapPosition] = useState(null);
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [agentInquiries, setAgentInquiries] = useState([]);
  const [myListings, setMyListings] = useState([]);
  const [myInquiries, setMyInquiries] = useState([]);
const [inquiryReply, setInquiryReply] = useState({});
  const [propertyAmenities, setPropertyAmenities] = useState([]);
  const [propertyImages, setPropertyImages] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingPropertyId, setEditingPropertyId] = useState(null);
  const [existingImages, setExistingImages] = useState([]);
  const [showAuth, setShowAuth] = useState(false);
  const [welcomeStep, setWelcomeStep] = useState('welcome');
const [selectedLoginRole, setSelectedLoginRole] = useState('');
  const [authMode, setAuthMode] = useState('login');
  const [currentUser, setCurrentUser] = useState(null);
  const [favoriteProperties, setFavoriteProperties] = useState([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [compareIds, setCompareIds] = useState([]);
const [compareData, setCompareData] = useState([]);
const [showCompare, setShowCompare] = useState(false);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  // ROLE-BASED ACCESS
const userRole = String(currentUser?.role || '').toLowerCase();

const displayRole =
  userRole === 'user' || userRole === ''
    ? 'Buyer'
    : userRole.charAt(0).toUpperCase() + userRole.slice(1);

const canManageProperties =
  userRole === 'admin' || userRole === 'agent';

  const [authData, setAuthData] = useState({
    name: '',
    email: '',
    password: ''
  });

  const emptyProperty = {
    title: '',
    description: '',
    price: '',
    purpose: 'Sale',
    property_type: 'House',
    address: '',
    city_id: 1,
    bedrooms: '',
    bathrooms: '',
    area: ''
  };

  const [newProperty, setNewProperty] = useState(emptyProperty);
  const [areaUnit, setAreaUnit] = useState('Marla');
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const [imageLabels, setImageLabels] = useState([]);

  const amenitiesList = [
    'Water Supply', 'Electricity Connection', 'Gas Connection',
    'Electric Meter', 'Water Meter', 'Car Parking', 'Security / CCTV',
    'Boundary Wall', 'Water Tank', 'Internet Availability',
    'Solar System', 'Elevator'
  ];

  const getCoverImage = (type) => {
    if (type === 'Apartment') {
      return 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800';
    }

    if (type === 'Plot') {
      return 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800';
    }

    return 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800';
  };

  const formatProperty = (property) => ({
    id: property.id,
    type: property.property_type,
    price: `PKR ${Number(property.price).toLocaleString('en-PK')}`,
    location: property.address,
    title: property.title,
    image: getCoverImage(property.property_type),
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    area: property.area,
    area_unit: property.area_unit || 'Square Feet'
  });

  const loadProperties = async () => {
  const params = new URLSearchParams();

  if (selectedPurpose) params.append('purpose', selectedPurpose);
  if (searchTerm) params.append('location', searchTerm);
  if (selectedType) params.append('property_type', selectedType);
  if (selectedPrice) params.append('price', selectedPrice);
  if (selectedBeds) params.append('beds', selectedBeds);

  const response = await fetch(
    `${API}/properties?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error('Could not load properties.');
  }

  const data = await response.json();
  setProperties(data.map(formatProperty));
};

  // LOAD FAVORITES FOR LOGGED-IN USER
  const loadFavorites = async (userId) => {
   const response = await fetch(`${API}/favourites/${userId}`, {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('nestoraToken')}`
  }
});

    if (!response.ok) {
      throw new Error('Could not load favorites.');
    }

    const data = await response.json();
    setFavoriteProperties(data.map(formatProperty));
  };

  // ADD OR REMOVE A PROPERTY FROM FAVORITES
  const handleToggleFavorite = async (property, e) => {
    e.stopPropagation();

    if (!currentUser) {
      setAuthMode('login');
      setShowAuth(true);
      alert('Please login to save favorite properties.');
      return;
    }

    const isFavorite = favoriteProperties.some(
      item => String(item.id) === String(property.id)
    );

    try {
      let response;

      if (isFavorite) {
        response = await fetch(
          `${API}/favourites/${currentUser.id}/${property.id}`,
          { method: 'DELETE',
            headers: {
  'Authorization': `Bearer ${localStorage.getItem('nestoraToken')}`
},
           }
        );
      } else {
        response = await fetch(`${API}/favourites`, {
          method: 'POST',
          headers: {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${localStorage.getItem('nestoraToken')}`
},
          body: JSON.stringify({
            user_id: currentUser.id,
            property_id: property.id
          })
        });
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Could not update favorites.');
      }

      await loadFavorites(currentUser.id);
    } catch (error) {
      console.log('Favorites Error:', error);
      alert(error.message);
    }
  };
  // SEND PROPERTY INQUIRY
const handleSendInquiry = async () => {
  if (!currentUser) {
    alert('Please login first!');
    return;
  }

  if (!inquiryMessage.trim()) {
    alert('Please enter your inquiry message.');
    return;
  }

  try {
    const response = await fetch(`${API}/inquiries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('nestoraToken')}`
      },
      body: JSON.stringify({
        property_id: selectedProperty.id,
        message: inquiryMessage
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Inquiry failed.');
    }

    alert('Inquiry sent successfully!');
    setInquiryMessage('');
  } catch (error) {
    alert(error.message);
  }
};
// LOAD BUYER'S INQUIRIES
const loadMyInquiries = async () => {
  try {
    const response = await fetch(`${API}/inquiries/my`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('nestoraToken')}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Could not load your inquiries.');
    }

    setMyInquiries(data);
  } catch (error) {
    alert(error.message);
  }
};
// LOAD AGENT INQUIRIES
const loadAgentInquiries = async () => {
  try {
    const response = await fetch(`${API}/inquiries/agent`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('nestoraToken')}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Could not load inquiries.');
    }

    setAgentInquiries(data);
  } catch (error) {
    alert(error.message);
  }
};
// LOAD AGENT MY LISTINGS
const loadMyListings = async () => {
  try {
    const response = await fetch(`${API}/my-listings`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('nestoraToken')}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Could not load your listings.');
    }

    setMyListings(data);
  } catch (error) {
    alert(error.message);
  }
};


// REPLY TO BUYER INQUIRY
const handleReplyInquiry = async (inquiryId) => {
  const reply = inquiryReply[inquiryId];

  if (!reply || !reply.trim()) {
    alert('Please write a reply first.');
    return;
  }

  try {
    const response = await fetch(`${API}/inquiries/${inquiryId}/reply`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('nestoraToken')}`
      },
      body: JSON.stringify({ reply })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Could not send reply.');
    }

    alert('Reply sent successfully!');
    setInquiryReply(prev => ({ ...prev, [inquiryId]: '' }));
    loadAgentInquiries();
  } catch (error) {
    alert(error.message);
  }
};

  const openFavorites = () => {
    setShowFavorites(true);
    setMenuOpen(false);
    document.getElementById('properties')?.scrollIntoView({
      behavior: 'smooth'
    });
  };

  const filteredProperties = properties.filter((property) => {
    const matchesSearch =
      property.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.title.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType =
      selectedType === '' || property.type === selectedType;

    const propertyPrice = Number(
      String(property.price).replace(/[^\d]/g, '')
    );

    const matchesPrice =
      selectedPrice === '' ||
      (selectedPrice === 'under' && propertyPrice < 10000000) ||
      (selectedPrice === 'middle' && propertyPrice >= 10000000 && propertyPrice <= 50000000) ||
      (selectedPrice === 'above' && propertyPrice > 50000000);
      const matchesBeds =
  selectedBeds === '' ||
  (selectedBeds === '5'
    ? Number(property.bedrooms) >= 5
    : Number(property.bedrooms) === Number(selectedBeds));

   return matchesSearch && matchesType && matchesPrice && matchesBeds;
  });

  const displayedProperties = showFavorites
    ? filteredProperties.filter(property =>
        favoriteProperties.some(item => String(item.id) === String(property.id))
      )
    : filteredProperties;
const sortedProperties = [...displayedProperties].sort((a, b) => {
  const priceA = Number(String(a.price).replace(/[^\d]/g, ''));
  const priceB = Number(String(b.price).replace(/[^\d]/g, ''));

  if (sortOrder === 'low') return priceA - priceB;
  if (sortOrder === 'high') return priceB - priceA;

  return 0;
});

const totalPages = Math.ceil(sortedProperties.length / propertiesPerPage);

const paginatedProperties = sortedProperties.slice(
  (currentPage - 1) * propertiesPerPage,
  currentPage * propertiesPerPage
);
  useEffect(() => {
    if (selectedProperty && selectedProperty.id) {
      fetch(`${API}/properties/${selectedProperty.id}/amenities`)
        .then(response => response.json())
        .then(data => setPropertyAmenities(data))
        .catch(error => console.log('Amenities Error:', error));

      fetch(`${API}/properties/${selectedProperty.id}/images`)
        .then(response => response.json())
        .then(data => setPropertyImages(data))
        .catch(error => console.log('Images Error:', error));
    } else {
      setPropertyAmenities([]);
      setPropertyImages([]);
    }
  }, [selectedProperty]);
  // GET PROPERTY LOCATION FOR LEAFLET MAP
useEffect(() => {
  if (!selectedProperty) {
    setMapPosition(null);
    return;
  }

  const address = selectedProperty.location;

  fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`)
    .then(response => response.json())
    .then(data => {
      if (data.length > 0) {
        setMapPosition([
          Number(data[0].lat),
          Number(data[0].lon)
        ]);
      } else {
        setMapPosition(null);
      }
    })
    .catch(error => {
      console.log('Map Location Error:', error);
      setMapPosition(null);
    });
}, [selectedProperty]);

  const resetPropertyForm = () => {
    setNewProperty(emptyProperty);
    setAreaUnit('Marla');
    setSelectedAmenities([]);
    setSelectedImages([]);
    setImageLabels([]);
    setExistingImages([]);
    setEditingPropertyId(null);
  };

  // ADD PROPERTY
  const handleAddProperty = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/properties`, {
        method: 'POST',
        headers: {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${localStorage.getItem('nestoraToken')}`
},
        body: JSON.stringify({
          ...newProperty,
          area_unit: areaUnit
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Could not save property.');
      }

      if (selectedAmenities.length > 0) {
        const amenitiesResponse = await fetch(
          `${API}/properties/${data.id}/amenities`,
          {
            method: 'POST',
            headers: {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${localStorage.getItem('nestoraToken')}`
},
            body: JSON.stringify({ amenities: selectedAmenities })
          }
        );

        if (!amenitiesResponse.ok) {
          throw new Error('Property saved, but amenities could not be saved.');
        }
      }

      if (selectedImages.length > 0) {
        const formData = new FormData();

        selectedImages.forEach(image => formData.append('images', image));
        formData.append('labels', JSON.stringify(imageLabels));

        const imageResponse = await fetch(
          `${API}/properties/${data.id}/images`,
          {
           method: 'POST',
headers: {
  'Authorization': `Bearer ${localStorage.getItem('nestoraToken')}`
},
body: formData
          }
        );

        if (!imageResponse.ok) {
          throw new Error('Property saved, but images could not be uploaded.');
        }
      }

      await loadProperties();
      alert('Property added successfully!');
      setShowForm(false);
      resetPropertyForm();

    } catch (error) {
      console.log('Property Error:', error);
      alert(error.message);
    }
  };

  // EDIT PROPERTY
  const handleEditProperty = async (property, e) => {
    if (e) e.stopPropagation();

    try {
      const [propertyResponse, amenitiesResponse, imagesResponse] =
        await Promise.all([
          fetch(`${API}/properties/${property.id}`),
          fetch(`${API}/properties/${property.id}/amenities`),
          fetch(`${API}/properties/${property.id}/images`)
        ]);

      if (!propertyResponse.ok || !amenitiesResponse.ok || !imagesResponse.ok) {
        throw new Error('Could not load property information for editing.');
      }

      const propertyData = await propertyResponse.json();
      const amenitiesData = await amenitiesResponse.json();
      const imagesData = await imagesResponse.json();

      setNewProperty({
        title: propertyData.title || '',
        description: propertyData.description || '',
        price: propertyData.price || '',
        property_type: propertyData.property_type || 'House',
        address: propertyData.address || '',
        city_id: Number(propertyData.city_id) || 1,
        bedrooms: propertyData.bedrooms ?? '',
        bathrooms: propertyData.bathrooms ?? '',
        area: propertyData.area ?? ''
      });

      setSelectedAmenities(amenitiesData);
      setAreaUnit(propertyData.area_unit || 'Square Feet');
      setExistingImages(imagesData);
      setSelectedImages([]);
      setImageLabels([]);
      setEditingPropertyId(property.id);
      setSelectedProperty(null);
      setShowForm(true);

      document.getElementById('properties')?.scrollIntoView({
        behavior: 'smooth'
      });

    } catch (error) {
      console.log('Edit Error:', error);
      alert(error.message);
    }
  };

  // UPDATE PROPERTY
  const handleUpdateProperty = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/properties/${editingPropertyId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newProperty,
          area_unit: areaUnit
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || 'Could not update property.');
      }

      const amenitiesResponse = await fetch(
        `${API}/properties/${editingPropertyId}/amenities`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amenities: selectedAmenities })
        }
      );

      if (!amenitiesResponse.ok) {
        throw new Error('Property updated, but amenities could not be updated.');
      }

      if (selectedImages.length > 0) {
        const formData = new FormData();

        selectedImages.forEach(image => formData.append('images', image));
        formData.append('labels', JSON.stringify(imageLabels));

        const imageResponse = await fetch(
          `${API}/properties/${editingPropertyId}/images`,
          {
            method: 'POST',
            body: formData
          }
        );

        if (!imageResponse.ok) {
          throw new Error('Property updated, but new images could not be uploaded.');
        }
      }

      await loadProperties();
      alert('Property updated successfully!');
      setShowForm(false);
      resetPropertyForm();

    } catch (error) {
      console.log('Update Error:', error);
      alert(error.message);
    }
  };

  // REMOVE EXISTING IMAGE
  const handleRemoveExistingImage = async (imageId) => {
    const confirmRemove = window.confirm(
      'Remove this picture from the property?'
    );

    if (!confirmRemove) return;

    try {
      const response = await fetch(`${API}/property-images/${imageId}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Could not remove picture.');
      }

      setExistingImages(current =>
        current.filter(image => image.id !== imageId)
      );

      alert('Picture removed successfully!');

    } catch (error) {
      alert(error.message);
    }
  };

  // DELETE PROPERTY
  const handleDeleteProperty = async (propertyId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this property?'
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API}/properties/${propertyId}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Could not delete property.');
      }

      setProperties(current =>
        current.filter(property => property.id !== propertyId)
      );

      if (selectedProperty && selectedProperty.id === propertyId) {
        setSelectedProperty(null);
      }

      alert('Property deleted successfully!');

    } catch (error) {
      alert(error.message);
    }
  };

  // LOGIN / SIGNUP
  const handleAuth = async (e) => {
    e.preventDefault();

    const url = authMode === 'signup'
      ? `${API}/signup`
      : authMode === 'reset'
      ? `${API}/reset-password`
      : `${API}/login`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          authMode === 'reset'
            ? { email: authData.email, newPassword: authData.password }
            : authData
        )
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed.');
      }
      // VERIFY SELECTED LOGIN ROLE
if (authMode === 'login') {
  const actualRole = String(data.user?.role || 'user').toLowerCase();

  const expectedRole = selectedLoginRole.toLowerCase();

  const normalizedRole = actualRole === 'buyer'
    ? 'user'
    : actualRole;

  if (normalizedRole !== expectedRole) {
    throw new Error(
      `This account is not registered as ${expectedRole}. Please select your correct role.`
    );
  }
}

      if (authMode === 'reset') {
  setAuthMode('login');
} else {
  const loggedInUser = {
    ...data.user,
    role:
      String(data.user?.role || 'Buyer').toLowerCase() === 'user'
        ? 'Buyer'
        : (data.user?.role || 'Buyer')
  };

  setCurrentUser(loggedInUser);
  if (data.token) {
  localStorage.setItem('nestoraToken', data.token);
}
  setFavoriteProperties([]);

  try {
    await loadFavorites(loggedInUser.id);
  } catch (error) {
    console.log('Favorites Error:', error);
    setFavoriteProperties([]);
  }
}

      setShowAuth(false);
      setAuthData({ name: '', email: '', password: '' });
      alert(data.message);

    } catch (error) {
      alert(error.message);
    }
  };

const [dashboardData, setDashboardData] = useState(null);

const loadAdminDashboard = async () => {
  try {
    const response = await fetch(`${API}/admin/dashboard`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('nestoraToken')}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Dashboard loading failed');
    }

    setDashboardData(data);
  } catch (error) {
    alert(error.message);
  }
};

const toggleCompare = (propertyId) => {
  setCompareIds(prev => {
    if (prev.includes(propertyId)) {
      return prev.filter(id => id !== propertyId);
    }

    if (prev.length >= 3) {
      alert('You can compare maximum 3 properties.');
      return prev;
    }

    return [...prev, propertyId];
  });
};

const loadCompare = async () => {
  if (compareIds.length < 2) {
    alert('Please select at least 2 properties.');
    return;
  }

  try {
    const ids = compareIds.join(',');
    const response = await fetch(`${API}/properties/compare?ids=${ids}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Comparison failed.');
    }

    setCompareData(data);
    setShowCompare(true);
  } catch (error) {
    alert(error.message);
  }
};

  const openAddForm = () => {
    resetPropertyForm();
    setShowForm(true);
  };

  const closePropertyForm = () => {
    setShowForm(false);
    resetPropertyForm();
  };
  if (welcomeStep === 'welcome') {
  return (
    <div className="welcome-screen">
      <div className="welcome-content">
        <h1>⌂ Nestora</h1>
        <p>Smart Choice. Better Living.</p>
        <h2>Welcome to Nestora</h2>
        <p>Find your dream property with confidence.</p>

        <button onClick={() => setWelcomeStep('roles')}>
          Get Started
        </button>
      </div>
    </div>
  );
}
if (welcomeStep === 'roles') {
  return (
    <div className="welcome-screen">
      <div className="welcome-content">
        <h1>⌂ Nestora</h1>
        <h2>Select Your Role</h2>
        <p>Choose how you want to continue.</p>

        <button onClick={() => {
          setSelectedLoginRole('user');
          setWelcomeStep('login');
          setAuthMode('login');
          setShowAuth(true);
        }}>
          Continue as Buyer
        </button>

        <button onClick={() => {
          setSelectedLoginRole('agent');
          setWelcomeStep('login');
          setAuthMode('login');
          setShowAuth(true);
        }}>
          Continue as Agent
        </button>

        <button onClick={() => {
          setSelectedLoginRole('admin');
          setWelcomeStep('login');
          setAuthMode('login');
          setShowAuth(true);
        }}>
          Continue as Admin
        </button>

        <button onClick={() => setWelcomeStep('welcome')}>
          Back
        </button>
      </div>
    </div>
  );
}

 return (
  <Routes>
    <Route path="/" element={
      <div className="website">

      {/* NAVBAR */}
      <header className="navbar">
        <div className="logo">
          <span>⌂</span>
          <div>
            <h1>Nestora</h1>
            <p>Find Your Dream Property</p>
          </div>
        </div>
        <div className="project-title">
  Real Estate Property Listing Portal
</div>

        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <nav className={menuOpen ? 'nav-open' : 'nav-closed'}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#properties" onClick={() => {
            setShowFavorites(false);
            setMenuOpen(false);
          }}>Properties</a>
          <a href="#properties" onClick={e => {
            e.preventDefault();
            if (!currentUser) {
              setAuthMode('login');
              setShowAuth(true);
              setMenuOpen(false);
              alert('Please login to view your favorites.');
            } else {
              openFavorites();
            }
          }}>Favorites</a>
          {userRole === 'admin' && (
  <a
    href="#admin-dashboard"
    onClick={() => {
      setShowAdminDashboard(true);
      loadAdminDashboard();
      setShowFavorites(false);
      setMenuOpen(false);
    }}
  >
    Admin Dashboard
  </a>
)}
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>

         {currentUser ? (
  <div className="user-menu">
    <span>Welcome, {currentUser.name}</span>

    <button
      type="button"
      className="login-btn"
      onClick={() => {
        setCurrentUser(null);
        setFavoriteProperties([]);
        setShowFavorites(false);
        setMenuOpen(false);
        alert('You have logged out successfully!');
      }}
    >
      Logout
    </button>

    <button
      type="button"
      className="role-switch-btn"
      onClick={() => {
        localStorage.removeItem('nestoraToken');

        setCurrentUser(null);
        setFavoriteProperties([]);
        setShowFavorites(false);
        setMenuOpen(false);
        setSelectedLoginRole('');
        setWelcomeStep('roles');
        setShowAuth(false);
      }}
    >
      Back to Roles
    </button>
  </div>
          ) : (
            <button
              type="button"
             className="login-btn"
              onClick={() => {
                setAuthMode('login');
                setShowAuth(true);
                setMenuOpen(false);
              }}
            >
              Login
            </button>
          )}
        </nav>
      </header>

{/* ADMIN DASHBOARD */}
{showAdminDashboard && userRole === 'admin' && (
  <section className="admin-dashboard" id="admin-dashboard">
    <h2>Admin Dashboard</h2>
    <p>Welcome to Nestora Admin Panel</p>

    {dashboardData ? (
      <>
        <div className="dashboard-cards">
          <div className="dashboard-card">
            <h3>Total Properties</h3>
            <h2>{dashboardData.properties?.total_properties || 0}</h2>
          </div>

          <div className="dashboard-card">
            <h3>Pending Properties</h3>
            <h2>{dashboardData.properties?.pending_properties || 0}</h2>
          </div>

          <div className="dashboard-card">
            <h3>Approved Properties</h3>
            <h2>{dashboardData.properties?.approved_properties || 0}</h2>
          </div>

          <div className="dashboard-card">
            <h3>Rejected Properties</h3>
            <h2>{dashboardData.properties?.rejected_properties || 0}</h2>
          </div>

          <div className="dashboard-card">
            <h3>Total Users</h3>
            <h2>{dashboardData.total_users || 0}</h2>
          </div>
        </div>

        <h3>Properties by City</h3>
        {dashboardData.properties_by_city?.map((item, index) => (
          <p key={index}>
            City ID {item.city_id}: {item.total} properties
          </p>
        ))}

        <h3>Properties by Purpose</h3>
        {dashboardData.properties_by_purpose?.map((item, index) => (
          <p key={index}>
            {item.purpose}: {item.total} properties
          </p>
        ))}
      </>
    ) : (
      <p>Loading dashboard...</p>
    )}

    <button
      type="button"
      onClick={() => setShowAdminDashboard(false)}
    >
      Close Dashboard
    </button>
  </section>
)}


      {/* LOGIN / SIGNUP FORM */}
      {showAuth && (
        <div className="auth-overlay">
          <div className="auth-box">
            <button
  type="button"
  className="auth-close"
  onClick={() => {
    setShowAuth(false);
    setWelcomeStep('roles');
    setSelectedLoginRole('');
  }}
>
  ← Back
</button>

            <h2>
              {authMode === 'signup'
                ? 'Create Account'
                : authMode === 'reset'
                ? 'Reset Password'
                : 'Welcome Back'}
            </h2>

            <p>
              {authMode === 'signup'
                ? 'Join Nestora and find your dream property.'
                : authMode === 'reset'
                ? 'Enter your email and choose a new password.'
                : 'Login to your Nestora account.'}
            </p>

            <form onSubmit={handleAuth}>
              {authMode === 'signup' && (
                <input
                  type="text"
                  placeholder="Full Name"
                  value={authData.name}
                  onChange={e => setAuthData({
                    ...authData,
                    name: e.target.value
                  })}
                  required
                />
              )}

              <input
                type="email"
                placeholder="Email Address"
                value={authData.email}
                onChange={e => setAuthData({
                  ...authData,
                  email: e.target.value
                })}
                required
              />

              <input
                type="password"
                placeholder={
                  authMode === 'reset'
                    ? 'New Password (minimum 6 characters)'
                    : 'Password (minimum 6 characters)'
                }
                value={authData.password}
                onChange={e => setAuthData({
                  ...authData,
                  password: e.target.value
                })}
                minLength={6}
                required
              />

              <button type="submit" className="auth-submit">
                {authMode === 'signup'
                  ? 'Create Account'
                  : authMode === 'reset'
                  ? 'Update Password'
                  : 'Login'}
              </button>
            </form>

            {authMode === 'login' && (
              <button
                type="button"
                className="forgot-password"
                onClick={() => {
                  setAuthMode('reset');
                  setAuthData({ name: '', email: '', password: '' });
                }}
              >
                Forgot Password?
              </button>
            )}

            <p className="auth-switch">
              {authMode === 'reset'
                ? 'Remember your password?'
                : authMode === 'signup'
                ? 'Already have an account?'
                : "Don't have an account?"}

              <button
                type="button"
                onClick={() => {
                  setAuthMode(
                    authMode === 'signup' || authMode === 'reset'
                      ? 'login'
                      : 'signup'
                  );
                  setAuthData({ name: '', email: '', password: '' });
                }}
              >
                {authMode === 'reset' || authMode === 'signup'
                  ? 'Login'
                  : 'Sign Up'}
              </button>
            </p>
          </div>
        </div>
      )}

      {/* HERO SECTION */}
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
  {!showFilters ? (
    <button onClick={() => setShowFilters(true)}>
      ⚙ Filter Properties
    </button>
  ) : (
    <>
      <h3>What are you looking for?</h3>

      <select
        value={selectedPurpose}
        onChange={e => setSelectedPurpose(e.target.value)}
      >
        <option value="">Select Purpose</option>
        <option value="Sale">Buy</option>
        <option value="Rent">Rent</option>
      </select>

      {selectedPurpose && (
        <>
          <input
            type="text"
            placeholder="Search by location..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />

          <select
            value={selectedType}
            onChange={e => setSelectedType(e.target.value)}
          >
            <option value="">All Property Types</option>
            <option value="House">House</option>
            <option value="Apartment">Apartment</option>
            <option value="Plot">Plot</option>
          </select>
          <select
  value={newProperty.purpose}
  onChange={e => setNewProperty({
    ...newProperty,
    purpose: e.target.value
  })}
>
  <option value="Sale">For Sale</option>
  <option value="Rent">For Rent</option>
</select>

      <select
  value={selectedPrice}
  onChange={e => setSelectedPrice(e.target.value)}
>
  <option value="">All Price Ranges</option>
  <option value="under">Under 1 Crore</option>
  <option value="middle">1–5 Crore</option>
  <option value="above">Above 5 Crore</option>
</select>

<select
  value={selectedBeds}
  onChange={e => setSelectedBeds(e.target.value)}
>
  <option value="">Any Bedrooms</option>
  <option value="1">1 Bedroom</option>
  <option value="2">2 Bedrooms</option>
  <option value="3">3 Bedrooms</option>
  <option value="4">4 Bedrooms</option>
  <option value="5">5+ Bedrooms</option>
</select>

          <button onClick={loadProperties}>⌕ Search</button>
        </>
      )}

      <button onClick={() => {
        setShowFilters(false);
        setSelectedPurpose('');
        setSearchTerm('');
        setSelectedType('');
        setSelectedPrice('');
        setSelectedBeds('');
      }}>
        Close Filters
      </button>
    </>
  )}
</div>

        </div>
      </section>

      {/* FEATURED PROPERTIES */}
      <section className="featured" id="properties">
        <div className="section-heading">
          <span></span>
          <h2>{showFavorites ? 'My Favorite Properties' : 'Featured Properties'}</h2>
          <span></span>
         {canManageProperties && (
  <button onClick={openAddForm}>+ Add Property</button>
)}
        </div>

        {/* ADD / EDIT PROPERTY FORM */}
        {showForm && canManageProperties && (
          <form
            className="property-form"
            onSubmit={editingPropertyId ? handleUpdateProperty : handleAddProperty}
          >
            <h2>
              {editingPropertyId ? 'Edit Property' : 'Add New Property'}
            </h2>

            <input
              type="text"
              placeholder="Property Title"
              value={newProperty.title}
              onChange={e => setNewProperty({
                ...newProperty,
                title: e.target.value
              })}
              required
            />

            <textarea
              placeholder="Property Description"
              value={newProperty.description}
              onChange={e => setNewProperty({
                ...newProperty,
                description: e.target.value
              })}
              required
            />

            <input
              type="number"
              placeholder="Price in PKR"
              value={newProperty.price}
              onChange={e => setNewProperty({
                ...newProperty,
                price: e.target.value
              })}
              required
            />

            <select
              value={newProperty.property_type}
              onChange={e => setNewProperty({
                ...newProperty,
                property_type: e.target.value
              })}
            >
              <option value="House">House</option>
              <option value="Apartment">Apartment</option>
              <option value="Plot">Plot</option>
            </select>
<select
  value={newProperty.purpose}
  onChange={e => setNewProperty({
    ...newProperty,
    purpose: e.target.value
  })}
>
  <option value="Sale">For Sale</option>
  <option value="Rent">For Rent</option>
</select>
            <input
              type="text"
              placeholder="Property Address"
              value={newProperty.address}
              onChange={e => setNewProperty({
                ...newProperty,
                address: e.target.value
              })}
              required
            />

            <select
              value={newProperty.city_id}
              onChange={e => setNewProperty({
                ...newProperty,
                city_id: Number(e.target.value)
              })}
            >
              <option value="1">Islamabad</option>
              <option value="2">Rawalpindi</option>
              <option value="3">Lahore</option>
              <option value="4">Karachi</option>
              <option value="5">Peshawar</option>
            </select>

            <input
              type="number"
              placeholder="Bedrooms"
              value={newProperty.bedrooms}
              onChange={e => setNewProperty({
                ...newProperty,
                bedrooms: e.target.value
              })}
              required
            />

            <input
              type="number"
              placeholder="Bathrooms"
              value={newProperty.bathrooms}
              onChange={e => setNewProperty({
                ...newProperty,
                bathrooms: e.target.value
              })}
              required
            />

            <div className="area-group">
              <input
                type="number"
                placeholder="Enter Area"
                value={newProperty.area}
                onChange={e => setNewProperty({
                  ...newProperty,
                  area: e.target.value
                })}
                required
              />

              <select
                value={areaUnit}
                onChange={e => setAreaUnit(e.target.value)}
              >
                <option value="Marla">Marla</option>
                <option value="Kanal">Kanal</option>
                <option value="Square Feet">Square Feet</option>
              </select>
            </div>

            {/* AMENITIES */}
            
<div className="amenities-group">
    <h3>Property Features & Amenities</h3>

    <div className="amenities-options">
        {amenitiesList.map((amenity, index) => (
            <label key={index} className="amenity-option">
                <input
                    type="checkbox"
                    checked={selectedAmenities.includes(amenity)}
                    onChange={(e) => {
                        if (e.target.checked) {
                            setSelectedAmenities([...selectedAmenities, amenity]);
                        } else {
                            setSelectedAmenities(
                                selectedAmenities.filter(item => item !== amenity)
                            );
                        }
                    }}
                />
                <span>{amenity}</span>
            </label>
        ))}
    </div>
</div>


            {/* EXISTING PROPERTY IMAGES */}
            {editingPropertyId && (
              <div className="image-upload">
                <h3>Existing Property Pictures</h3>

                {existingImages.length === 0 && (
                  <p>No existing pictures.</p>
                )}

                <div className="gallery-images">
                  {existingImages.map(image => (
                    <div className="gallery-image-item" key={image.id}>
                      <img
                        src={`${API}${image.image_url}`}
                        alt={image.image_label || 'Property'}
                      />

                      <p>{image.image_label || 'Property Image'}</p>

                      <button
                        type="button"
                        onClick={() => handleRemoveExistingImage(image.id)}
                      >
                        Remove Picture
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* IMAGE UPLOAD */}
            <div className="image-upload">
              <h3>
                {editingPropertyId
                  ? 'Add More Pictures'
                  : 'Property Images Gallery'}
              </h3>

              <p>
                Upload house, lounge, bedrooms, kitchen and other pictures.
              </p>

              <input
                type="file"
                accept="image/*"
                multiple
                onChange={e => {
                  const files = Array.from(e.target.files || []);
                  setSelectedImages(files);
                  setImageLabels(files.map(() => ''));
                }}
              />

              <p>{selectedImages.length} new images selected</p>

              {selectedImages.map((image, index) => (
                <div
                  className="image-label-row"
                  key={`${image.name}-${index}`}
                >
                  <p>{image.name}</p>

                  <input
                    type="text"
                    placeholder="Enter image label (e.g. Front View)"
                    value={imageLabels[index] || ''}
                    onChange={e => {
                      const updatedLabels = [...imageLabels];
                      updatedLabels[index] = e.target.value;
                      setImageLabels(updatedLabels);
                    }}
                  />
                </div>
              ))}
            </div>

            <button type="submit">
              {editingPropertyId ? 'Update Property' : 'Save Property'}
            </button>

            <button type="button" onClick={closePropertyForm}>
              Cancel
            </button>
          </form>
        )}
        <div className="sorting-box">
  <label>Sort By Price: </label>
  <select
    value={sortOrder}
    onChange={e => {
      setSortOrder(e.target.value);
      setCurrentPage(1);
    }}
  >
    <option value="">Default</option>
    <option value="low">Low to High</option>
    <option value="high">High to Low</option>
  </select>
</div>

        {/* PROPERTY CARDS */}
        <div className="property-layout">
          {compareIds.length > 0 && (
  <div className="compare-bar">
    <span>{compareIds.length} properties selected</span>
    <button type="button" onClick={loadCompare}>
      Compare Now
    </button>
    <button type="button" onClick={() => setCompareIds([])}>
      Clear
    </button>
  </div>
)}

{showCompare && (
  <section className="compare-results">
    <h2>Property Comparison</h2>

    <div className="compare-grid">
      {compareData.map(property => (
        <div className="compare-card" key={property.id}>
          <h3>{property.title}</h3>
          <p><strong>Price:</strong> {property.price}</p>
          <p><strong>Type:</strong> {property.property_type}</p>
          <p><strong>Location:</strong> {property.address}</p>
          <p><strong>Bedrooms:</strong> {property.bedrooms}</p>
          <p><strong>Bathrooms:</strong> {property.bathrooms}</p>
          <p><strong>Area:</strong> {property.area} {property.area_unit}</p>
          <p><strong>Purpose:</strong> {property.purpose}</p>
        </div>
      ))}
    </div>

    <button type="button" onClick={() => setShowCompare(false)}>
      Close Comparison
    </button>
  </section>
)}

          <div className="property-grid">
            {paginatedProperties.map(property => (
              <div
                className="property-card"
                key={property.id}
                onClick={() => setSelectedProperty(property)}
              >
                <div className="property-image">
                  <img src={property.image} alt={property.title} />

                  <span className="property-type">
                    {property.type}
                  </span>

                  <button
                    type="button"
                    className="favorite"
                    onClick={e => handleToggleFavorite(property, e)}
                    title={favoriteProperties.some(item => String(item.id) === String(property.id)) ? 'Remove from Favorites' : 'Add to Favorites'}
                  >
                    {favoriteProperties.some(item => String(item.id) === String(property.id)) ? '♥' : '♡'}
                  </button>

                  <strong className="price">
                    {property.price}
                  </strong>
                </div>

                <div className="property-info">
                  <h3>{property.title}</h3>
                  <p>📍 {property.location}</p>

                  <p>
                    🛏 {property.bedrooms} Bedrooms
                    &nbsp; | &nbsp;
                    {property.bathrooms} Bathrooms
                  </p>

                  <p>Area: {property.area} {property.area_unit}</p>
                  <button
  type="button"
  onClick={e => {
    e.stopPropagation();
    toggleCompare(property.id);
  }}
>
  {compareIds.includes(property.id)
    ? '✓ Selected'
    : 'Compare'}
</button>

                  {canManageProperties && (
  <>
    <button
      type="button"
      className="edit-button"
      onClick={e => handleEditProperty(property, e)}
    >
      Edit Property
    </button>

    <button
      type="button"
      className="delete-property-btn"
      onClick={e => {
        e.stopPropagation();
        handleDeleteProperty(property.id);
      }}
    >
      Delete Property
    </button>
  </>
)}
                </div>
              </div>
            ))}
          </div>
          {totalPages > 1 && (
  <div className="pagination">
    <button
      disabled={currentPage === 1}
      onClick={() => setCurrentPage(currentPage - 1)}
    >
      Previous
    </button>

    <span>
      Page {currentPage} of {totalPages}
    </span>

    <button
      disabled={currentPage === totalPages}
      onClick={() => setCurrentPage(currentPage + 1)}
    >
      Next
    </button>
  </div>
)}

          {displayedProperties.length === 0 && (
            <p>
              {showFavorites
                ? 'You have not added any favorite properties yet.'
                : 'No properties found. Try another location.'}
            </p>
          )}

          {/* PROPERTY DETAILS */}
          {selectedProperty && (
            <div className="property-details">
              <h2>Property Details</h2>
              <h3>{selectedProperty.title}</h3>

              <p>Price: {selectedProperty.price}</p>
              <p>Location: {selectedProperty.location}</p>

{mapPosition ? (
  <MapContainer
    center={mapPosition}
    zoom={15}
    style={{ height: '300px', width: '100%', marginTop: '15px' }}
  >
    <TileLayer
      attribution='&copy; OpenStreetMap contributors'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    />
    <Marker position={mapPosition}>
      <Popup>{selectedProperty.title}</Popup>
    </Marker>
  </MapContainer>
) : (
  <p>Loading property map...</p>
)}

              <p>Type: {selectedProperty.type}</p>
              <p>Bedrooms: {selectedProperty.bedrooms}</p>
              <p>Bathrooms: {selectedProperty.bathrooms}</p>
              <p>
                Area: {selectedProperty.area} {selectedProperty.area_unit}
              </p>

              {/* PROPERTY IMAGE GALLERY */}
              {propertyImages.length > 0 && (
                <div className="property-gallery">
                  <h3>Property Image Gallery</h3>

                  <div className="gallery-images">
                    {propertyImages.map((image, index) => (
                      <div
                        className="gallery-image-item"
                        key={image.id || index}
                      >
                        <img
                          src={`${API}${image.image_url}`}
                          alt={image.image_label || 'Property'}
                        />

                        <p>
                          {image.image_label || 'Property Image'}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PROPERTY AMENITIES */}
              {propertyAmenities.length > 0 && (
                <div className="property-amenities">
                  <h3>Available Features & Amenities</h3>

                  <ul>
                    {propertyAmenities.map((amenity, index) => (
                      <li key={index}>
                        <span>✓</span> {amenity}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
{/* SEND INQUIRY */}
<div className="inquiry-section">
  <h3>Send Inquiry</h3>

  <textarea
    value={inquiryMessage}
    onChange={(e) => setInquiryMessage(e.target.value)}
    placeholder="Write your message about this property..."
    rows="4"
  />

  <button onClick={handleSendInquiry}>
    Send Inquiry
  </button>
</div>

              <button onClick={() => setSelectedProperty(null)}>
                Close Details
              </button>
            </div>
          )}
        </div>
        {/* AGENT INQUIRIES INBOX */}
{currentUser &&
  ['agent', 'admin'].includes(String(currentUser.role).toLowerCase()) && (
    <section className="agent-inquiries">
      <h2>Inquiries Inbox</h2>

      <button onClick={loadAgentInquiries}>
        View Buyer Inquiries
      </button>

      {agentInquiries.length === 0 ? (
        <p>No inquiries loaded yet.</p>
      ) : (
        agentInquiries.map((inquiry) => (
          <div className="inquiry-card" key={inquiry.id}>
            <h3>{inquiry.property_title}</h3>
            <p><strong>Buyer:</strong> {inquiry.buyer_name}</p>
            <p><strong>Email:</strong> {inquiry.buyer_email}</p>
            <p><strong>Message:</strong> {inquiry.message}</p>
            <p><strong>Status:</strong> {inquiry.status}</p>

            {inquiry.reply && (
              <p><strong>Previous Reply:</strong> {inquiry.reply}</p>
            )}

            <textarea
              value={inquiryReply[inquiry.id] || ''}
              onChange={(e) =>
                setInquiryReply(prev => ({
                  ...prev,
                  [inquiry.id]: e.target.value
                }))
              }
              placeholder="Write your reply to buyer..."
              rows="3"
            />

            <button onClick={() => handleReplyInquiry(inquiry.id)}>
              Send Reply
            </button>
          </div>
        ))
      )}
    </section>
  )}
  {/* BUYER MY INQUIRIES */}
{currentUser && (
  <section className="buyer-inquiries">
    <h2>My Inquiries & Replies</h2>

    <button onClick={loadMyInquiries}>
      View My Inquiries
    </button>

    {myInquiries.map((inquiry) => (
      <div className="inquiry-card" key={inquiry.id}>
        <h3>{inquiry.property_title}</h3>

        <p><strong>My Message:</strong> {inquiry.message}</p>

        <p><strong>Status:</strong> {inquiry.status}</p>

        <div className="agent-reply">
          <strong>Agent's Reply:</strong>
          <p>{inquiry.reply || 'Waiting for agent response...'}</p>
        </div>
      </div>
    ))}
  </section>
)}
{/* AGENT MY LISTINGS */}
{currentUser &&
  ['agent', 'admin'].includes(String(currentUser.role).toLowerCase()) && (
    <section className="agent-inquiries">
      <h2>My Listings</h2>

      <button onClick={loadMyListings}>
        View My Listings
      </button>

      {myListings.length === 0 ? (
        <p>No listings loaded yet.</p>
      ) : (
        myListings.map((property) => (
          <div className="inquiry-card" key={property.id}>
            <h3>{property.title}</h3>
            <p><strong>Price:</strong> PKR {Number(property.price).toLocaleString()}</p>
            <p><strong>Type:</strong> {property.property_type}</p>
            <p><strong>Address:</strong> {property.address}</p>
            <p><strong>Property ID:</strong> {property.id}</p>
            <p>
  <strong>Status:</strong> {property.listing_status || 'Available'}
</p>

<select
  value={property.listing_status || 'Available'}
  onChange={async (e) => {
    const newStatus = e.target.value;

    try {
      const response = await fetch(`${API}/properties/${property.id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('nestoraToken')}`
        },
        body: JSON.stringify({ listing_status: newStatus })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Status update failed.');
      }

      setMyListings(prev =>
        prev.map(item =>
          item.id === property.id
            ? { ...item, listing_status: newStatus }
            : item
        )
      );

      alert('Property status updated!');
    } catch (error) {
      alert(error.message);
    }
  }}
>
  <option value="Available">Available</option>
  <option value="Sold">Sold</option>
  <option value="Rented">Rented</option>
</select>
          </div>
        ))
      )}
    </section>
  )}

        {/* SERVICES SECTION */}
        <section className="services" id="services">
          <div className="services-heading">
            <span>WHAT WE OFFER</span>
            <h2>Our Services</h2>
            <p>Everything you need to find your perfect property.</p>
          </div>

          <div className="services-container">
            <div className="service-card">
              <span>⌂</span>
              <h3>Property Buying</h3>
              <p>
                Explore different properties and find your dream home.
              </p>
            </div>

            <div className="service-card">
              <span>♧</span>
              <h3>Property Selling</h3>
              <p>
                List your property and connect with potential buyers.
              </p>
            </div>

            <div className="service-card">
              <span>☏</span>
              <h3>Customer Support</h3>
              <p>
                Get assistance whenever you need help using Nestora.
              </p>
            </div>
          </div>
        </section>
      </section>

      {/* ABOUT SECTION */}
      <section className="about" id="about">
        <div className="about-content">
          <span className="tagline">ABOUT NESTORA</span>

          <h2>
            Your Trusted Partner in Finding the Perfect Property
          </h2>

          <p>
            Nestora is a real estate platform designed to help people
            find their ideal properties. Whether you want to buy,
            rent or invest, we make property searching simple and easy.
          </p>

          <p>
            Our goal is to connect buyers and sellers through a
            user-friendly platform with useful property information.
          </p>
        </div>

        <div className="about-highlight">
          <h3>Why Choose Nestora?</h3>
          <p>Easy Property Search</p>
          <p>Multiple Property Options</p>
          <p>Detailed Property Information</p>
          <p>Simple User Experience</p>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section className="contact" id="contact">
        <div className="contact-heading">
          <span>GET IN TOUCH</span>
          <h2>Contact Us</h2>
          <p>Have questions? We would love to hear from you.</p>
        </div>

        <div className="contact-container">
          <div className="contact-info">
            <h3>Let's Talk About Properties</h3>

            <p>
              Our team is here to help you find your perfect property.
            </p>

            <div>
              <strong>Location</strong>
              <p>Islamabad, Pakistan</p>
            </div>

            <div>
              <strong>Email</strong>
              <p>info@nestora.com</p>
            </div>

            <div>
              <strong>Phone</strong>
              <p>+92 300 1234567</p>
            </div>
          </div>

          <form
            className="contact-form"
            onSubmit={e => {
              e.preventDefault();
              alert('Thank you! Your message has been received.');
              e.target.reset();
            }}
          >
            <input type="text" placeholder="Your Name" required />
            <input type="email" placeholder="Your Email" required />
            <input type="tel" placeholder="Phone Number" required />

            <textarea
              placeholder="Write your message..."
              rows="5"
              required
            ></textarea>

            <button type="submit">Send Message</button>
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        © 2026 Nestora. All Rights Reserved.
          </footer>
      </div>
    } />

    <Route
      path="*"
      element={
        <div className="website">
          <h1>404 - Page Not Found</h1>
          <a href="/">Go Home</a>
        </div>
      }
    />
  </Routes>
  );
}

export default App;
