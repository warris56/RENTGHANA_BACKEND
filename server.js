// Load environment variables
require('dotenv').config();

// Import required packages
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB successfully!'))
  .catch((error) => console.log('❌ MongoDB connection error:', error));

// ==================== SCHEMAS ====================

// User Schema
const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  userType: { type: String, enum: ['tenant', 'landlord'], required: true },
  idNumber: String,
  accessKey: String,
  businessReg: String,
  address: String,
  createdAt: { type: Date, default: Date.now }
});

// Property Schema
const propertySchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  location: { type: String, required: true },
  city: { type: String, required: true },
  bedrooms: { type: Number, required: true },
  bathrooms: { type: Number, required: true },
  propertyType: { type: String, enum: ['apartment', 'house', 'studio', 'villa'], required: true },
  images: [String],
  amenities: [String],
  landlordId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isAvailable: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

// Saved Property Schema
const savedPropertySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  propertyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  savedAt: { type: Date, default: Date.now }
});

// Application Schema
const applicationSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  propertyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  landlordId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  message: { type: String, required: true },
  documents: [String],
  moveInDate: { type: Date, required: true },
  employmentStatus: String,
  monthlyIncome: Number,
  landlordResponse: String,
  appliedAt: { type: Date, default: Date.now },
  respondedAt: Date
});

// Maintenance Schema
const maintenanceSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  propertyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  landlordId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, enum: ['plumbing', 'electrical', 'appliance', 'structural', 'other'], required: true },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  status: { type: String, enum: ['open', 'in-progress', 'completed', 'cancelled'], default: 'open' },
  images: [String],
  landlordNotes: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: Date,
  completedAt: Date
});

// Create Models
const User = mongoose.model('User', userSchema);
const Property = mongoose.model('Property', propertySchema);
const SavedProperty = mongoose.model('SavedProperty', savedPropertySchema);
const Application = mongoose.model('Application', applicationSchema);
const Maintenance = mongoose.model('Maintenance', maintenanceSchema);
// Document Schema
const documentSchema = new mongoose.Schema({
  fileName: { type: String, required: true },
  fileUrl: { type: String, required: true },
  fileType: { type: String, required: true },
  fileSize: { type: Number, required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  relatedTo: { type: String, enum: ['property', 'application', 'maintenance', 'lease', 'user'], required: true },
  relatedId: { type: mongoose.Schema.Types.ObjectId, required: true },
  category: { type: String, enum: ['lease', 'id', 'proof-of-income', 'other'], default: 'other' },
  description: String,
  isPrivate: { type: Boolean, default: true },
  uploadedAt: { type: Date, default: Date.now }
});

// Message Schema
const messageSchema = new mongoose.Schema({
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  propertyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
  subject: String,
  content: { type: String, required: true },
  attachments: [String],
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

// Notification Schema
const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['message', 'application', 'maintenance', 'document', 'general'], required: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  relatedId: { type: mongoose.Schema.Types.ObjectId },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

// Create Models
const Document = mongoose.model('Document', documentSchema);
const Message = mongoose.model('Message', messageSchema);
const Notification = mongoose.model('Notification', notificationSchema);

// Configure multer for file uploads
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|pdf|doc|docx|txt/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images, PDFs, and documents are allowed'));
    }
  }
});

// Serve uploaded files
app.use('/uploads', express.static(uploadsDir));

// ==================== ROUTES ====================

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'RentGhana Backend is running! 🏠' });
});

// ========== USER ROUTES ==========

// Register Tenant
app.post('/api/register/tenant', async (req, res) => {
  try {
    const { fullName, email, phone, idNumber, password } = req.body;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const newUser = new User({ fullName, email, phone, idNumber, password, userType: 'tenant' });
    await newUser.save();

    res.status(201).json({
      success: true,
      message: 'Tenant registered successfully!',
      user: { id: newUser._id, fullName: newUser.fullName, email: newUser.email, userType: newUser.userType }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
});

// Register Landlord
app.post('/api/register/landlord', async (req, res) => {
  try {
    const { accessKey, fullName, email, phone, businessReg, address, password } = req.body;

    const validKeys = ['LANDLORD-2025-A1B2C3', 'LANDLORD-2025-D4E5F6', 'DEMO-KEY-12345'];
    if (!validKeys.includes(accessKey)) {
      return res.status(400).json({ success: false, message: 'Invalid access key' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const newUser = new User({ fullName, email, phone, businessReg, address, accessKey, password, userType: 'landlord' });
    await newUser.save();

    res.status(201).json({
      success: true,
      message: 'Landlord registered successfully!',
      user: { id: newUser._id, fullName: newUser.fullName, email: newUser.email, userType: newUser.userType }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    
    if (!user || user.password !== password) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    res.json({
      success: true,
      message: 'Login successful!',
      user: { id: user._id, fullName: user.fullName, email: user.email, userType: user.userType }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// Get single user
app.get('/api/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching user' });
  }
});

// Update user profile
app.patch('/api/users/:id', async (req, res) => {
  try {
    const { fullName, phone, idNumber, currentPassword, newPassword } = req.body;
    
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // If changing password, verify current password
    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ success: false, message: 'Current password required' });
      }
      if (user.password !== currentPassword) {
        return res.status(401).json({ success: false, message: 'Current password is incorrect' });
      }
      user.password = newPassword;
    }

    // Update other fields
    if (fullName) user.fullName = fullName;
    if (phone) user.phone = phone;
    if (idNumber !== undefined) user.idNumber = idNumber;

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully!',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        idNumber: user.idNumber,
        userType: user.userType
      }
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ success: false, message: 'Error updating profile' });
  }
});

// ========== FORGOT PASSWORD ROUTES (SIMPLIFIED) ==========

// Verify email exists
app.post('/api/forgot-password/verify-email', async (req, res) => {
  try {
    const { email } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Email not found in our system' });
    }
    
    res.json({ 
      success: true, 
      message: 'Email verified'
    });
  } catch (error) {
    console.error('Error verifying email:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Reset password (no code verification needed)
app.post('/api/forgot-password/reset', async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    // Update password
    user.password = newPassword;
    await user.save();
    
    res.json({ success: true, message: 'Password reset successful' });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});


// ========== PROPERTY ROUTES ==========

// Get all properties
app.get('/api/properties', async (req, res) => {
  try {
    const properties = await Property.find({ isAvailable: true })
      .populate('landlordId', 'fullName email phone') // ← This should populate it
      .sort({ createdAt: -1 });
    res.json({ success: true, count: properties.length, properties });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching properties' });
  }
});

// Add new property
app.post('/api/properties', async (req, res) => {
  try {
    const { 
      title, description, price, location, city, 
      bedrooms, bathrooms, propertyType, amenities, landlordId 
    } = req.body;

    const property = new Property({
      title, 
      description, 
      price, 
      location, 
      city,
      bedrooms, 
      bathrooms, 
      propertyType,
      amenities: amenities || [],
      images: [], // ← START WITH EMPTY ARRAY, NOT DEFAULT IMAGE
      landlordId,
      isAvailable: true
    });

    await property.save();
    res.status(201).json({ success: true, message: 'Property added successfully!', property });
  } catch (error) {
    console.error('Error adding property:', error);
    res.status(500).json({ success: false, message: 'Error adding property' });
  }
});

// Get properties by landlord
app.get('/api/properties/landlord/:landlordId', async (req, res) => {
  try {
    const properties = await Property.find({ landlordId: req.params.landlordId })
      .sort({ createdAt: -1 });
    res.json({ success: true, count: properties.length, properties });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching properties' });
  }
});

// Delete property
app.delete('/api/properties/:propertyId', async (req, res) => {
  try {
    const propertyId = req.params.propertyId;
    
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }
    
    // Delete related data
    await SavedProperty.deleteMany({ propertyId: propertyId });
    const deletedApplications = await Application.deleteMany({ propertyId: propertyId });
    const deletedMaintenance = await Maintenance.deleteMany({ propertyId: propertyId });
    
    await Property.findByIdAndDelete(propertyId);
    
    res.json({ 
      success: true, 
      message: 'Property and all related data deleted successfully',
      deleted: {
        applications: deletedApplications.deletedCount,
        maintenance: deletedMaintenance.deletedCount
      }
    });
  } catch (error) {
    console.error('Error deleting property:', error);
    res.status(500).json({ success: false, message: 'Error deleting property' });
  }
});
// ========== PROPERTY ROUTES ==========

// Update property
app.put('/api/properties/:propertyId', async (req, res) => {
  try {
    const propertyId = req.params.propertyId;
    const updates = req.body;
    
    // Validate that the property exists
    const existingProperty = await Property.findById(propertyId);
    if (!existingProperty) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }
    
    // Update the property
    const updatedProperty = await Property.findByIdAndUpdate(
      propertyId,
      { $set: updates },
      { new: true, runValidators: true }
    );
    
    res.json({ 
      success: true, 
      message: 'Property updated successfully!',
      property: updatedProperty
    });
  } catch (error) {
    console.error('Error updating property:', error);
    res.status(500).json({ success: false, message: 'Error updating property' });
  }
});

// ========== SAVED PROPERTIES ROUTES ==========

// Save property
app.post('/api/saved-properties', async (req, res) => {
  try {
    const { userId, propertyId } = req.body;
    const existingSave = await SavedProperty.findOne({ userId, propertyId });
    if (existingSave) {
      return res.status(400).json({ success: false, message: 'Property already saved' });
    }

    const savedProperty = new SavedProperty({ userId, propertyId });
    await savedProperty.save();
    res.status(201).json({ success: true, message: 'Property saved successfully!', savedProperty });
  } catch (error) {
    console.error('Error saving property:', error);
    res.status(500).json({ success: false, message: 'Error saving property' });
  }
});

// Get saved properties
app.get('/api/saved-properties/:userId', async (req, res) => {
  try {
    const savedProperties = await SavedProperty.find({ userId: req.params.userId })
      .populate('propertyId')
      .sort({ savedAt: -1 });
    res.json({ success: true, count: savedProperties.length, savedProperties });
  } catch (error) {
    console.error('Error fetching saved properties:', error);
    res.status(500).json({ success: false, message: 'Error fetching saved properties' });
  }
});

// Remove saved property
app.delete('/api/saved-properties/:userId/:propertyId', async (req, res) => {
  try {
    const { userId, propertyId } = req.params;
    const result = await SavedProperty.findOneAndDelete({ userId, propertyId });
    if (!result) {
      return res.status(404).json({ success: false, message: 'Saved property not found' });
    }
    res.json({ success: true, message: 'Property removed from saved list' });
  } catch (error) {
    console.error('Error removing saved property:', error);
    res.status(500).json({ success: false, message: 'Error removing saved property' });
  }
});

// ========== APPLICATION ROUTES ==========

// Submit application
app.post('/api/applications', async (req, res) => {
  try {
    const { tenantId, propertyId, landlordId, message, moveInDate, employmentStatus, monthlyIncome } = req.body;

    const existingApp = await Application.findOne({ tenantId, propertyId, status: 'pending' });
    if (existingApp) {
      return res.status(400).json({ success: false, message: 'You already have a pending application for this property' });
    }

    const application = new Application({
      tenantId, propertyId, landlordId, message, moveInDate, employmentStatus, monthlyIncome, documents: []
    });
    await application.save();

    res.status(201).json({ success: true, message: 'Application submitted successfully!', application });
  } catch (error) {
    console.error('Error submitting application:', error);
    res.status(500).json({ success: false, message: 'Error submitting application' });
  }
});

// Get tenant applications
app.get('/api/applications/tenant/:tenantId', async (req, res) => {
  try {
    const applications = await Application.find({ tenantId: req.params.tenantId })
      .populate('propertyId')
      .populate('landlordId', 'fullName email phone')
      .sort({ appliedAt: -1 });
    res.json({ success: true, count: applications.length, applications });
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({ success: false, message: 'Error fetching applications' });
  }
});

// Get landlord applications
app.get('/api/applications/landlord/:landlordId', async (req, res) => {
  try {
    const applications = await Application.find({ landlordId: req.params.landlordId })
      .populate('propertyId')
      .populate('tenantId', 'fullName email phone')
      .sort({ appliedAt: -1 });
    
    res.json({ success: true, count: applications.length, applications });
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({ success: false, message: 'Error fetching applications' });
  }
});

// Update application
app.patch('/api/applications/:applicationId', async (req, res) => {
  try {
    const { status, landlordResponse } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.applicationId,
      { status, landlordResponse, respondedAt: new Date() },
      { new: true }
    ).populate('propertyId').populate('tenantId', 'fullName email');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }
    res.json({ success: true, message: `Application ${status} successfully`, application });
  } catch (error) {
    console.error('Error updating application:', error);
    res.status(500).json({ success: false, message: 'Error updating application' });
  }
});

// Delete application
app.delete('/api/applications/:applicationId', async (req, res) => {
  try {
    const application = await Application.findByIdAndDelete(req.params.applicationId);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }
    res.json({ success: true, message: 'Application cancelled successfully' });
  } catch (error) {
    console.error('Error deleting application:', error);
    res.status(500).json({ success: false, message: 'Error deleting application' });
  }
});

// ========== MAINTENANCE ROUTES ==========

// Submit maintenance
app.post('/api/maintenance', async (req, res) => {
  try {
    const { tenantId, propertyId, landlordId, title, description, category, priority } = req.body;

    const maintenance = new Maintenance({
      tenantId, propertyId, landlordId, title, description, category, priority: priority || 'medium', images: []
    });
    await maintenance.save();

    res.status(201).json({ success: true, message: 'Maintenance request submitted successfully!', maintenance });
  } catch (error) {
    console.error('Error submitting maintenance:', error);
    res.status(500).json({ success: false, message: 'Error submitting maintenance request' });
  }
});

// Get tenant maintenance
app.get('/api/maintenance/tenant/:tenantId', async (req, res) => {
  try {
    const maintenanceRequests = await Maintenance.find({ tenantId: req.params.tenantId })
      .populate('propertyId')
      .populate('landlordId', 'fullName email phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: maintenanceRequests.length, maintenance: maintenanceRequests });
  } catch (error) {
    console.error('Error fetching maintenance:', error);
    res.status(500).json({ success: false, message: 'Error fetching maintenance requests' });
  }
});

// Get landlord maintenance
app.get('/api/maintenance/landlord/:landlordId', async (req, res) => {
  try {
    const maintenanceRequests = await Maintenance.find({ landlordId: req.params.landlordId })
      .populate('propertyId')
      .populate('tenantId', 'fullName email phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: maintenanceRequests.length, maintenance: maintenanceRequests });
  } catch (error) {
    console.error('Error fetching maintenance:', error);
    res.status(500).json({ success: false, message: 'Error fetching maintenance requests' });
  }
});

// Update maintenance
app.patch('/api/maintenance/:maintenanceId', async (req, res) => {
  try {
    const { status, landlordNotes } = req.body;
    const updateData = { status, updatedAt: new Date() };
    if (landlordNotes) updateData.landlordNotes = landlordNotes;
    if (status === 'completed') updateData.completedAt = new Date();

    const maintenance = await Maintenance.findByIdAndUpdate(
      req.params.maintenanceId, updateData, { new: true }
    ).populate('propertyId').populate('tenantId', 'fullName email');

    if (!maintenance) {
      return res.status(404).json({ success: false, message: 'Maintenance request not found' });
    }
    res.json({ success: true, message: 'Maintenance request updated successfully', maintenance });
  } catch (error) {
    console.error('Error updating maintenance:', error);
    res.status(500).json({ success: false, message: 'Error updating maintenance request' });
  }
});

// Delete maintenance
app.delete('/api/maintenance/:maintenanceId', async (req, res) => {
  try {
    const maintenance = await Maintenance.findByIdAndDelete(req.params.maintenanceId);
    if (!maintenance) {
      return res.status(404).json({ success: false, message: 'Maintenance request not found' });
    }
    res.json({ success: true, message: 'Maintenance request deleted successfully' });
  } catch (error) {
    console.error('Error deleting maintenance:', error);
    res.status(500).json({ success: false, message: 'Error deleting maintenance request' });
  }
});

// ========== DOCUMENT STORAGE ROUTES ==========

// Upload single document
app.post('/api/documents/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const { uploadedBy, relatedTo, relatedId, category, description } = req.body;
    
    const document = new Document({
      fileName: req.file.originalname,
      fileUrl: `/uploads/${req.file.filename}`,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      uploadedBy,
      relatedTo,
      relatedId,
      category: category || 'other',
      description
    });

    await document.save();

    // Create notification
    const notification = new Notification({
      userId: uploadedBy,
      type: 'document',
      title: 'Document Uploaded',
      content: `Document "${req.file.originalname}" uploaded successfully`,
      relatedId: document._id
    });
    await notification.save();

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully!',
      document: {
        id: document._id,
        fileName: document.fileName,
        fileUrl: document.fileUrl,
        fileType: document.fileType
      }
    });
  } catch (error) {
    console.error('Error uploading document:', error);
    res.status(500).json({ success: false, message: 'Error uploading document' });
  }
});

// Get user documents
app.get('/api/documents/user/:userId', async (req, res) => {
  try {
    const documents = await Document.find({ uploadedBy: req.params.userId })
      .sort({ uploadedAt: -1 });
    res.json({ success: true, count: documents.length, documents });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching documents' });
  }
});

// Get documents by application
app.get('/api/documents/application/:applicationId', async (req, res) => {
  try {
    const documents = await Document.find({ 
      relatedTo: 'application', 
      relatedId: req.params.applicationId 
    })
    .populate('uploadedBy', 'fullName email')
    .sort({ uploadedAt: -1 });
    
    res.json({ success: true, count: documents.length, documents });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching documents' });
  }
});

// Delete document
app.delete('/api/documents/:documentId', async (req, res) => {
  try {
    const document = await Document.findById(req.params.documentId);
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    // Delete physical file
    const filePath = path.join(__dirname, document.fileUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Document.findByIdAndDelete(req.params.documentId);
    
    res.json({ success: true, message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Error deleting document:', error);
    res.status(500).json({ success: false, message: 'Error deleting document' });
  }
});

// Upload property images
app.post('/api/properties/:propertyId/upload-images', upload.array('images', 10), async (req, res) => {
  try {
    const propertyId = req.params.propertyId;
    
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }
    
    // Add new image URLs to property
    const newImages = req.files.map(file => `/uploads/${file.filename}`);
    property.images = [...property.images, ...newImages];
    await property.save();
    
    res.status(201).json({
      success: true,
      message: 'Images uploaded successfully!',
      images: newImages,
      totalImages: property.images.length
    });
  } catch (error) {
    console.error('Error uploading images:', error);
    res.status(500).json({ success: false, message: 'Error uploading images' });
  }
});

// ========== MESSAGING ROUTES ==========

// Send message
app.post('/api/messages', async (req, res) => {
  try {
    const { senderId, receiverId, propertyId, subject, content } = req.body;

    const message = new Message({
      senderId,
      receiverId,
      propertyId,
      subject,
      content
    });

    await message.save();

    // Create notification for receiver
    const sender = await User.findById(senderId).select('fullName');
    const notification = new Notification({
      userId: receiverId,
      type: 'message',
      title: 'New Message',
      content: `You have a new message from ${sender.fullName}`,
      relatedId: message._id
    });
    await notification.save();

    const populatedMessage = await Message.findById(message._id)
      .populate('senderId', 'fullName email')
      .populate('receiverId', 'fullName email');

    res.status(201).json({
      success: true,
      message: 'Message sent successfully!',
      messageData: populatedMessage
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ success: false, message: 'Error sending message' });
  }
});

// Get conversations
app.get('/api/messages/conversations/:userId', async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { senderId: req.params.userId },
        { receiverId: req.params.userId }
      ]
    })
    .populate('senderId', 'fullName email userType')
    .populate('receiverId', 'fullName email userType')
    .sort({ createdAt: -1 });

    // Group by conversation partner
    const conversationsMap = new Map();

    messages.forEach(msg => {
      const partnerId = msg.senderId._id.toString() === req.params.userId 
        ? msg.receiverId._id.toString() 
        : msg.senderId._id.toString();

      const partner = msg.senderId._id.toString() === req.params.userId 
        ? msg.receiverId 
        : msg.senderId;

      if (!conversationsMap.has(partnerId)) {
        conversationsMap.set(partnerId, {
          partnerId,
          partnerName: partner.fullName,
          partnerEmail: partner.email,
          partnerType: partner.userType,
          lastMessage: msg.content,
          lastMessageTime: msg.createdAt,
          unread: msg.receiverId._id.toString() === req.params.userId && !msg.read
        });
      }
    });

    const conversations = Array.from(conversationsMap.values())
      .sort((a, b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime));

    res.json({ success: true, count: conversations.length, conversations });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ success: false, message: 'Error fetching conversations' });
  }
});

// Get messages between two users
app.get('/api/messages/:userId1/:userId2', async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { senderId: req.params.userId1, receiverId: req.params.userId2 },
        { senderId: req.params.userId2, receiverId: req.params.userId1 }
      ]
    })
    .populate('senderId', 'fullName email')
    .populate('receiverId', 'fullName email')
    .sort({ createdAt: 1 });

    // Mark as read
    await Message.updateMany(
      { senderId: req.params.userId2, receiverId: req.params.userId1, read: false },
      { $set: { read: true } }
    );

    res.json({ success: true, count: messages.length, messages });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching messages' });
  }
});

// Get unread message count
app.get('/api/messages/unread-count/:userId', async (req, res) => {
  try {
    const count = await Message.countDocuments({
      receiverId: req.params.userId,
      read: false
    });
    res.json({ success: true, count });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error counting messages' });
  }
});

// ========== NOTIFICATION ROUTES ==========

// Get user notifications
app.get('/api/notifications/:userId', async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.params.userId })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ success: true, count: notifications.length, notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching notifications' });
  }
});

// Get unread notification count
app.get('/api/notifications/unread-count/:userId', async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      userId: req.params.userId,
      read: false
    });
    res.json({ success: true, count });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error counting notifications' });
  }
});

// Mark notification as read
app.patch('/api/notifications/:notificationId/read', async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.notificationId, { read: true });
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating notification' });
  }
});

// Mark all notifications as read
app.patch('/api/notifications/mark-all-read/:userId', async (req, res) => {
  try {
    const result = await Notification.updateMany(
      { userId: req.params.userId, read: false },
      { $set: { read: true } }
    );
    res.json({ success: true, updatedCount: result.modifiedCount });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating notifications' });
  }
});

// Delete notification
app.delete('/api/notifications/:notificationId', async (req, res) => {
  try {
    await Notification.findByIdAndDelete(req.params.notificationId);
    res.json({ success: true, message: 'Notification deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting notification' });
  }
});

// Start Server
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});