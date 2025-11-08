import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// Test route
app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running!', status: 'OK' });
});

// Site configuration for Video Editing Agency
const siteConfig = {
  siteName: "Praper Media Studio", 
  tagline: "Professional Video Editing & Production",
  logo: "/images/logo.png",
  description: "Transform your vision into stunning visual stories with our professional video editing and production services.",
  contact: {
    email: "hello@prapermedia.com",
    phone: "+1 (555) 123-4567",
    address: "123 Creative Street, Studio City, CA 90028"
  },
  social: {
    youtube: "https://youtube.com/@prapermedia",
    instagram: "https://instagram.com/prapermedia",
    tiktok: "https://tiktok.com/@prapermedia",
    vimeo: "https://vimeo.com/prapermedia"
  }
};


// Services offered
// Services offered
const services = [
  {
    id: 1,
    name: 'Professional Video Editing',
    slug: 'video-editing',
    icon: '🎬',  // ← Emoji, not SVG path!
    shortDescription: 'Transform raw footage into compelling stories',
    fullDescription: 'Our professional video editing service takes your raw footage and transforms it into a polished, engaging final product. We handle everything from basic cuts and transitions to complex color grading and audio enhancement.',
    startingPrice: '299',  // ← String, not number!
    deliveryTime: '3-5 days',
    features: [
      'Professional cutting and sequencing',
      'Color correction and grading',
      'Audio enhancement and mixing',
      'Motion graphics integration',
      'Multiple format delivery',
      '2 rounds of revisions included',
      'Fast turnaround available',
      'HD and 4K editing capability'
    ],
    process: [
      'Upload your raw footage securely',
      'Consultation on vision and goals',
      'Professional editing and enhancement',
      'Review and revision process',
      'Final delivery in preferred formats'
    ],
    examples: [
      'Corporate presentations',
      'Product demonstrations',
      'Event highlights',
      'Training videos'
    ]
  },
  {
    id: 2,
    name: 'Motion Graphics & Animation',
    slug: 'motion-graphics',
    icon: '✨',  // ← Emoji!
    shortDescription: 'Bring your ideas to life with stunning animations',
    fullDescription: 'Create eye-catching motion graphics and animations that elevate your content. From logo animations to complex infographic sequences, we make static designs come alive.',
    startingPrice: '499',  // ← String!
    deliveryTime: '5-7 days',
    features: [
      'Custom logo animations',
      'Infographic animations',
      'Text and title sequences',
      'Character animation',
      'Visual effects integration',
      'Brand-consistent design',
      'Multiple resolution outputs',
      'Source files included'
    ],
    process: [
      'Design concept development',
      'Storyboard and style frames',
      'Animation production',
      'Sound design integration',
      'Final rendering and delivery'
    ],
    examples: [
      'Explainer videos',
      'Brand presentations',
      'Social media content',
      'Website animations'
    ]
  },
  {
    id: 3,
    name: 'Social Media Content',
    slug: 'social-media',
    icon: '📱',  // ← Emoji!
    shortDescription: 'Optimized content for every platform',
    fullDescription: 'Create platform-specific content that drives engagement. We understand the unique requirements of each social platform and optimize your content accordingly.',
    startingPrice: '199',  // ← String!
    deliveryTime: '2-3 days',
    features: [
      'Platform-specific formatting',
      'Trending audio integration',
      'Hashtag and caption optimization',
      'Multiple aspect ratios',
      'Batch processing available',
      'Quick turnaround times',
      'Engagement-focused editing',
      'Brand consistency maintained'
    ],
    process: [
      'Content strategy consultation',
      'Platform requirement analysis',
      'Optimized editing and formatting',
      'A/B testing recommendations',
      'Scheduled delivery setup'
    ],
    examples: [
      'Instagram Reels',
      'TikTok videos',
      'YouTube Shorts',
      'LinkedIn posts'
    ]
  }
];


// Portfolio/Work samples
const portfolio = [
  {
    id: 1,
    title: 'Tech Startup Product Launch',
    category: 'Corporate Videos',
    client: 'InnovateTech Inc.',
    thumbnail: '/images/portfolio/tech-startup-thumb.jpg',
    videoUrl: '/videos/video1.mp4',  // ← CHANGED THIS
    description: 'A compelling product launch video that generated 2M+ views and 300% increase in pre-orders.',
    services: ['Video Editing', 'Motion Graphics', 'Color Grading'],
    year: 2024,
    featured: true
  },
  {
    id: 2,
    title: 'Fashion Brand Campaign',
    category: 'Social Media Content',
    client: 'Luxe Fashion Co.',
    thumbnail: '/images/portfolio/fashion-campaign-thumb.jpg',
    videoUrl: '/videos/video2.mp4',  // ← CHANGED THIS
    description: 'Instagram campaign that reached 5M+ users and increased brand engagement by 450%.',
    services: ['Video Editing', 'Social Media Optimization'],
    year: 2024,
    featured: true
  },
  {
    id: 3,
    title: 'Restaurant Chain Commercial',
    category: 'Video Production',
    client: 'Gourmet Bites',
    thumbnail: '/images/portfolio/restaurant-commercial-thumb.jpg',
    videoUrl: '/videos/video3.mp4',  // ← CHANGED THIS
    description: 'TV commercial that led to 25% increase in foot traffic across 50+ locations.',
    services: ['Video Production', 'Motion Graphics', 'Audio Enhancement'],
    year: 2024,
    featured: true
  },
  {
    id: 4,
    title: 'Fitness Influencer Content',
    category: 'YouTube Content',
    client: 'FitLife with Sarah',
    thumbnail: '/images/portfolio/fitness-youtube-thumb.jpg',
    videoUrl: '/videos/video4.mp4',  // ← CHANGED THIS
    description: 'YouTube series that helped grow subscriber base from 10K to 500K in 6 months.',
    services: ['Video Editing', 'Thumbnail Design', 'Channel Branding'],
    year: 2023,
    featured: false
  },
  {
    id: 5,
    title: 'Educational Course Content',
    category: 'Corporate Videos',
    client: 'LearnTech Academy',
    thumbnail: '/images/portfolio/educational-course-thumb.jpg',
    videoUrl: '/videos/video5.mp4',  // ← CHANGED THIS
    description: 'Professional course videos with 98% student completion rate.',
    services: ['Video Editing', 'Motion Graphics', 'Captions'],
    year: 2023,
    featured: false
  },
  {
    id: 6,
    title: 'Music Video Production',
    category: 'Video Production',
    client: 'Rising Star Records',
    thumbnail: '/images/portfolio/music-video-thumb.jpg',
    videoUrl: '/videos/video6.mp4',  // ← CHANGED THIS
    description: 'Music video that garnered 10M+ views and topped streaming charts.',
    services: ['Video Production', 'Color Grading', 'Visual Effects'],
    year: 2023,
    featured: true
  }
];

// Team members
const team = [
  {
    id: 1,
    name: 'Alex Rodriguez',
    role: 'Creative Director & Lead Editor',
    avatar: '/images/team/alex-rodriguez.jpg',
    bio: 'Award-winning video editor with 10+ years experience working with Fortune 500 companies.',
    expertise: ['Video Editing', 'Color Grading', 'Creative Direction'],
    social: { instagram: '@alexedits', linkedin: '/in/alex-rodriguez-editor' }
  },
  {
    id: 2,
    name: 'Sarah Chen',
    role: 'Motion Graphics Artist',
    avatar: '/images/team/sarah-chen.jpg',
    bio: 'Specialized in 2D/3D animation and motion graphics for brands and entertainment.',
    expertise: ['Motion Graphics', '3D Animation', 'Visual Effects'],
    social: { instagram: '@sarahmotion', behance: '/sarahchen' }
  },
  {
    id: 3,
    name: 'Marcus Johnson',
    role: 'Video Producer & Cinematographer',
    avatar: '/images/team/marcus-johnson.jpg',
    bio: 'Cinematographer and producer with expertise in commercial and documentary filmmaking.',
    expertise: ['Video Production', 'Cinematography', 'Project Management'],
    social: { instagram: '@marcusfilms', vimeo: '/marcusjohnson' }
  }
];

// Client testimonials
const testimonials = [
  {
    id: 1,
    name: 'Jennifer Walsh',
    company: 'TechFlow Solutions',
    position: 'Marketing Director',
    avatar: '/images/testimonials/jennifer-walsh.jpg',
    content: 'Praper Media Studio transformed our product demo videos completely. The quality and creativity exceeded our expectations, and our conversion rates increased by 40%.',
    rating: 5,
    projectType: 'Corporate Videos'
  },
  {
    id: 2,
    name: 'David Kim',
    company: 'Fitness Revolution',
    position: 'Content Creator',
    avatar: '/images/testimonials/david-kim.jpg',
    content: 'Working with this team has been game-changing for my YouTube channel. Their editing style perfectly captures my brand, and subscriber growth has been incredible.',
    rating: 5,
    projectType: 'YouTube Content'
  },
  {
    id: 3,
    name: 'Maria Garcia',
    company: 'Bloom Beauty',
    position: 'Brand Manager',
    avatar: '/images/testimonials/maria-garcia.jpg',
    content: 'The social media content they created for us went viral multiple times. Their understanding of platform algorithms and trends is unmatched.',
    rating: 5,
    projectType: 'Social Media Content'
  }
];

// API Routes
app.get('/api/config', (req, res) => {
  res.json({
    success: true,
    data: siteConfig
  });
});

app.get('/api/services', (req, res) => {
  res.json({
    success: true,
    data: services
  });
});

app.get('/api/services/:slug', (req, res) => {
  const service = services.find(s => s.slug === req.params.slug);
  if (!service) {
    return res.status(404).json({ success: false, message: 'Service not found' });
  }
  res.json({
    success: true,
    data: service
  });
});

app.get('/api/portfolio', (req, res) => {
  const { featured, category, limit } = req.query;
  let filteredPortfolio = [...portfolio];
  
  if (featured === 'true') {
    filteredPortfolio = filteredPortfolio.filter(item => item.featured);
  }
  
  if (category) {
    filteredPortfolio = filteredPortfolio.filter(item => 
      item.category.toLowerCase().includes(category.toLowerCase())
    );
  }
  
  if (limit) {
    filteredPortfolio = filteredPortfolio.slice(0, parseInt(limit));
  }
  
  res.json({
    success: true,
    data: filteredPortfolio
  });
});

app.get('/api/portfolio/:id', (req, res) => {
  const portfolioItem = portfolio.find(item => item.id === parseInt(req.params.id));
  if (!portfolioItem) {
    return res.status(404).json({ success: false, message: 'Portfolio item not found' });
  }
  
  // Get related work
  const relatedWork = portfolio
    .filter(item => item.id !== portfolioItem.id && item.category === portfolioItem.category)
    .slice(0, 3);
  
  res.json({
    success: true,
    data: { portfolioItem, relatedWork }
  });
});

app.get('/api/team', (req, res) => {
  res.json({
    success: true,
    data: team
  });
});

app.get('/api/testimonials', (req, res) => {
  res.json({
    success: true,
    data: testimonials
  });
});

// Contact form endpoint (add this around line 150-180)
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, company, service, budget, timeline, message } = req.body;

    // Validate required fields
    if (!name || !email || !message) {
      return res.status(400).json({ 
        success: false, 
        message: 'Name, email, and message are required' 
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide a valid email address' 
      });
    }

    // Here you would typically:
    // 1. Save to database
    // 2. Send email notification
    // 3. Add to CRM system
    
    // For now, just log and return success
    console.log('📧 New contact form submission:');
    console.log({
      name,
      email,
      company: company || 'Not provided',
      service: service || 'Not specified',
      budget: budget || 'Not specified',
      timeline: timeline || 'Not specified',
      message,
      timestamp: new Date().toISOString()
    });

    res.status(200).json({
      success: true,
      message: 'Thank you for contacting us! We\'ll get back to you within 24 hours.'
    });

  } catch (error) {
    console.error('Error processing contact form:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process your request. Please try again later.'
    });
  }
});

// Quote request endpoint
app.post('/api/quote', (req, res) => {
  const { name, email, service, projectType, description, budget, deadline } = req.body;
  
  console.log('Quote request:', { name, email, service, projectType, description, budget, deadline });
  
  res.json({
    success: true,
    message: 'Quote request received! Our team will prepare a detailed proposal and send it to you within 24 hours.'
  });
});

// Newsletter subscription
app.post('/api/newsletter', (req, res) => {
  const { email } = req.body;
  
  console.log('Newsletter subscription:', email);
  
  res.json({
    success: true,
    message: 'Successfully subscribed! You will receive video editing tips and industry insights.'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🎬 Video Editing Agency API ready`);
  console.log(`📱 Frontend: ${process.env.CLIENT_URL || 'http://localhost:3000'}`);
  console.log(`🔗 API Health: http://localhost:${PORT}/api/health`);
});

export default app;