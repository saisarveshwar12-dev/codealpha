import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Product from '../models/Product.js';

export const sampleProducts = [
  {
    name: 'NOVA Pulse ANC Headphones',
    description:
      'Studio-grade active noise cancelling wireless headphones featuring 40mm planar drivers, spatial audio calibration, and 45-hour battery life wrapped in anodized aluminum and memory foam.',
    price: 299.99,
    category: 'Audio',
    brand: 'NOVA Acoustics',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    stock: 24,
    featured: true,
    ratings: 4.9,
  },
  {
    name: 'NOVA Chrono S1 Smartwatch',
    description:
      'Sapphire crystal AMOLED display, dual-frequency GPS, continuous biometric telemetry, and 10-day battery endurance in a grade-5 titanium chassis.',
    price: 349.0,
    category: 'Wearables',
    brand: 'NOVA Labs',
    image:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    stock: 18,
    featured: true,
    ratings: 4.8,
  },
  {
    name: 'NOVA KeyPro 75 Mechanical Keyboard',
    description:
      'CNC-machined aluminum 75% wireless mechanical keyboard with hot-swappable tactile switches, gasket mount acoustics, and programmable per-key RGB.',
    price: 189.5,
    category: 'Computing',
    brand: 'NOVA Peripherals',
    image:
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
    stock: 30,
    featured: true,
    ratings: 4.7,
  },
  {
    name: 'NOVA AirBuds Studio',
    description:
      'Ultra-low latency true wireless earbuds with adaptive transparency, lossless Bluetooth 5.4 codec support, and a wireless Qi2 charging case.',
    price: 169.0,
    category: 'Audio',
    brand: 'NOVA Acoustics',
    image:
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80',
    stock: 42,
    featured: true,
    ratings: 4.6,
  },
  {
    name: 'NOVA Lumina Ambient Lamp',
    description:
      'Minimalist smart desk lamp with 16 million calibrated hues, circadian rhythm automation, and seamless Matter/Thread smart home integration.',
    price: 129.0,
    category: 'Smart Home',
    brand: 'NOVA Living',
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    stock: 15,
    featured: true,
    ratings: 4.8,
  },
  {
    name: 'NOVA Precision Wireless Mouse',
    description:
      'Ergonomic 58g carbon-composite wireless mouse with 26,000 DPI optical sensor, magnetic charging dock, and 8000Hz polling rate.',
    price: 119.99,
    category: 'Computing',
    brand: 'NOVA Peripherals',
    image:
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80',
    stock: 35,
    featured: true,
    ratings: 4.7,
  },
  {
    name: 'NOVA MagDock 3-in-1 Charger',
    description:
      'Machined slate aluminum magnetic charging station delivering 15W Qi2 fast charging for your phone, watch, and earbuds simultaneously.',
    price: 89.0,
    category: 'Accessories',
    brand: 'NOVA Power',
    image:
      'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80',
    stock: 50,
    featured: false,
    ratings: 4.5,
  },
  {
    name: 'NOVA EchoWave Smart Speaker',
    description:
      '360-degree omnidirectional acoustic array with room-sensing EQ, deep sub-bass waveguide, and dual far-field voice microphones.',
    price: 219.0,
    category: 'Smart Home',
    brand: 'NOVA Living',
    image:
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',
    stock: 20,
    featured: true,
    ratings: 4.6,
  },
  {
    name: 'NOVA Carbon Tech Sling',
    description:
      'Weatherproof ballistic nylon everyday carry sling with magnetic quick-release buckle, padded tablet sleeve, and RFID-shielded pocket.',
    price: 79.5,
    category: 'Accessories',
    brand: 'NOVA Carry',
    image:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
    stock: 28,
    featured: false,
    ratings: 4.7,
  },
  {
    name: 'NOVA UltraBook 14 Sleeve',
    description:
      'Precision-tailored vegan leather and microsuede laptop sleeve with magnetic closure and integrated stylus loop for 14-inch laptops.',
    price: 59.0,
    category: 'Accessories',
    brand: 'NOVA Carry',
    image:
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
    stock: 40,
    featured: false,
    ratings: 4.4,
  },
  {
    name: 'NOVA Aura Smart Ring',
    description:
      'Ultra-thin 2.4mm titanium health ring tracking sleep stages, HRV recovery, skin temperature, and daily readiness with 7-day battery.',
    price: 279.0,
    category: 'Wearables',
    brand: 'NOVA Labs',
    image:
      'https://images.unsplash.com/photo-1617043786394-f977fa12eddf?auto=format&fit=crop&w=900&q=80',
    stock: 14,
    featured: true,
    ratings: 4.8,
  },
  {
    name: 'NOVA Thunderbolt 4 Hub',
    description:
      '11-in-1 anodized aluminum workstation dock with dual 4K 60Hz display output, 96W host power delivery, and 2.5Gb Ethernet.',
    price: 199.0,
    category: 'Computing',
    brand: 'NOVA Peripherals',
    image:
      'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=900&q=80',
    stock: 22,
    featured: false,
    ratings: 4.6,
  },
  {
    name: 'NOVA CineBar Mini Soundbar',
    description:
      'Compact Dolby Atmos desktop and living-room soundbar with dual passive radiators and optical + HDMI eARC connectivity.',
    price: 249.0,
    category: 'Audio',
    brand: 'NOVA Acoustics',
    image:
      'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=80',
    stock: 12,
    featured: false,
    ratings: 4.5,
  },
  {
    name: 'NOVA ThermoSense Smart Mug',
    description:
      'App-controlled temperature-precision ceramic coated stainless mug that keeps your beverage at your exact preferred degree for 3 hours.',
    price: 109.0,
    category: 'Smart Home',
    brand: 'NOVA Living',
    image:
      'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80',
    stock: 19,
    featured: false,
    ratings: 4.6,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();
    await Product.deleteMany({});
    const inserted = await Product.insertMany(sampleProducts);
    console.log(`Seeded ${inserted.length} NOVA products successfully.`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedDatabase();
