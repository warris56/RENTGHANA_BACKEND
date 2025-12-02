// seed-properties.js - Script to add demo properties to database

require('dotenv').config();
const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    seedProperties();
  })
  .catch((error) => {
    console.log('❌ MongoDB connection error:', error);
    process.exit(1);
  });

// User Schema (needed to find landlord)
const userSchema = new mongoose.Schema({
  fullName: String,
  email: String,
  phone: String,
  password: String,
  userType: String,
  idNumber: String,
  accessKey: String,
  businessReg: String,
  address: String,
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Property Schema (same as in server.js)
const propertySchema = new mongoose.Schema({
  title: String,
  description: String,
  price: Number,
  location: String,
  city: String,
  bedrooms: Number,
  bathrooms: Number,
  propertyType: String,
  images: [String],
  amenities: [String],
  landlordId: mongoose.Schema.Types.ObjectId,
  isAvailable: Boolean,
  createdAt: { type: Date, default: Date.now }
});

const Property = mongoose.model('Property', propertySchema);

// Demo properties data
const demoProperties = [
  {
    title: "Luxury 3 Bedroom Apartment in East Legon",
    description: "Beautiful modern apartment with stunning city views. Fully furnished with high-end appliances and fixtures.",
    price: 3500,
    location: "East Legon, Accra",
    city: "accra",
    bedrooms: 3,
    bathrooms: 2,
    propertyType: "apartment",
    images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267"],
    amenities: ["Air Conditioning", "24/7 Security", "Swimming Pool", "Parking", "Generator"],
    isAvailable: true
  },
  {
    title: "Cozy 2 Bedroom House in Kumasi",
    description: "Charming house in a quiet neighborhood. Perfect for small families. Close to schools and markets.",
    price: 2000,
    location: "Adum, Kumasi",
    city: "kumasi",
    bedrooms: 2,
    bathrooms: 2,
    propertyType: "house",
    images: ["https://images.unsplash.com/photo-1568605114967-8130f3a36994"],
    amenities: ["Garden", "Parking", "Security", "Water Tank"],
    isAvailable: true
  },
  {
    title: "Modern Studio in Airport Residential",
    description: "Compact and efficient studio apartment. Ideal for young professionals. Close to airport and business district.",
    price: 1500,
    location: "Airport Residential, Accra",
    city: "accra",
    bedrooms: 1,
    bathrooms: 1,
    propertyType: "studio",
    images: ["https://images.unsplash.com/photo-1502672260066-6bc35f0d3a1b"],
    amenities: ["Air Conditioning", "WiFi", "Security", "Backup Generator"],
    isAvailable: true
  },
  {
    title: "Spacious 4 Bedroom Villa in Cantonments",
    description: "Luxurious villa with private pool and garden. Perfect for executives and diplomats.",
    price: 8000,
    location: "Cantonments, Accra",
    city: "accra",
    bedrooms: 4,
    bathrooms: 3,
    propertyType: "villa",
    images: ["https://images.unsplash.com/photo-1613490493576-7fde63acd811"],
    amenities: ["Private Pool", "Garden", "24/7 Security", "Parking", "Generator", "Staff Quarters"],
    isAvailable: true
  },
  {
    title: "Affordable 2 Bedroom Apartment",
    description: "Budget-friendly apartment in a safe neighborhood. Good transport links.",
    price: 1200,
    location: "Asokwa, Kumasi",
    city: "kumasi",
    bedrooms: 2,
    bathrooms: 1,
    propertyType: "apartment",
    images: ["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2"],
    amenities: ["Water Supply", "Security", "Parking"],
    isAvailable: true
  },
  {
    title: "Executive 3 Bedroom Townhouse",
    description: "Modern townhouse in gated community. Family-friendly with excellent facilities.",
    price: 4500,
    location: "Tema Community 25",
    city: "accra",
    bedrooms: 3,
    bathrooms: 2,
    propertyType: "house",
    images: ["https://images.unsplash.com/photo-1512917774080-9991f1c4c750"],
    amenities: ["Clubhouse", "Gym", "Swimming Pool", "Security", "Parking", "Playground"],
    isAvailable: true
  },
  {
    title: "Charming 1 Bedroom Flat",
    description: "Neat one bedroom apartment. Perfect for singles or couples.",
    price: 1800,
    location: "Bantama, Kumasi",
    city: "kumasi",
    bedrooms: 1,
    bathrooms: 1,
    propertyType: "apartment",
    images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267"],
    amenities: ["Security", "Water Supply", "Prepaid Meter"],
    isAvailable: true
  },
  {
    title: "Premium 5 Bedroom Mansion",
    description: "Stunning mansion with premium finishes. Multiple living areas, home office, and entertainment room.",
    price: 12000,
    location: "Ridge, Accra",
    city: "accra",
    bedrooms: 5,
    bathrooms: 4,
    propertyType: "house",
    images: ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9"],
    amenities: ["Private Pool", "Home Theater", "Gym", "Garden", "Staff Quarters", "Generator", "Security"],
    isAvailable: true
  },
  {
    title: "Modern Studio Loft",
    description: "Stylish loft apartment with high ceilings. Modern finishes throughout.",
    price: 2200,
    location: "Spintex, Accra",
    city: "accra",
    bedrooms: 1,
    bathrooms: 1,
    propertyType: "studio",
    images: ["https://images.unsplash.com/photo-1502672260066-6bc35f0d3a1b"],
    amenities: ["Air Conditioning", "WiFi Ready", "Security", "Parking"],
    isAvailable: true
  },
  {
    title: "Family 4 Bedroom Home",
    description: "Spacious family home with large backyard. Close to international schools.",
    price: 5500,
    location: "Nhyiaeso, Kumasi",
    city: "kumasi",
    bedrooms: 4,
    bathrooms: 3,
    propertyType: "house",
    images: ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c"],
    amenities: ["Large Garden", "Parking", "Security", "Water Tank", "Solar Panels"],
    isAvailable: true
  }
];

// Function to seed properties
async function seedProperties() {
  try {
    // First, get a landlord user ID
    const landlord = await User.findOne({ userType: 'landlord' });
    
    if (!landlord) {
      console.log('❌ No landlord found in database!');
      console.log('👉 Please register a landlord account first using the access key.');
      console.log('   Access keys: DEMO-KEY-12345, LANDLORD-2025-A1B2C3\n');
      process.exit(1);
    }
    
    console.log(`✅ Found landlord: ${landlord.fullName} (${landlord.email})`);
    
    // Delete existing demo properties (to avoid duplicates)
    await Property.deleteMany({});
    console.log('🗑️  Cleared existing properties');
    
    // Add landlordId to all properties
    const propertiesWithLandlord = demoProperties.map(prop => ({
      ...prop,
      landlordId: landlord._id
    }));
    
    // Insert properties
    const result = await Property.insertMany(propertiesWithLandlord);
    
    console.log(`\n✅ Successfully added ${result.length} properties to the database!`);
    console.log('\n📋 Properties added:');
    result.forEach((prop, index) => {
      console.log(`   ${index + 1}. ${prop.title} - GH₵${prop.price.toLocaleString()}/month`);
    });
    
    console.log('\n🎉 Database seeding completed successfully!');
    console.log('👉 You can now browse these properties in your app\n');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error seeding properties:', error);
    process.exit(1);
  }
}