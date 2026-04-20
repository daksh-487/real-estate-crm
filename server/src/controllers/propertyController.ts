import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';

// GET /api/properties
export const getProperties = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type, status, city, search, minPrice, maxPrice, minArea, maxArea, bedrooms } = req.query;
    const where: any = {};

    if (type) where.type = type as string;
    if (status) where.status = status as string;
    if (city) where.city = { contains: city as string, mode: 'insensitive' };
    if (bedrooms) where.bedrooms = parseInt(bedrooms as string);
    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { address: { contains: search as string, mode: 'insensitive' } },
        { city: { contains: search as string, mode: 'insensitive' } },
      ];
    }
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice as string);
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
    }
    if (minArea || maxArea) {
      where.area = {};
      if (minArea) where.area.gte = parseFloat(minArea as string);
      if (maxArea) where.area.lte = parseFloat(maxArea as string);
    }

    const properties = await prisma.property.findMany({
      where,
      include: {
        listedByAgent: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(properties);
  } catch (error) {
    next(error);
  }
};

// POST /api/properties
export const createProperty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const files = req.files as Express.Multer.File[];
    const imageUrls = files ? files.map((f) => `/uploads/${f.filename}`) : [];

    const {
      title, description, price, type, subtype, status,
      bedrooms, bathrooms, area, address, city, pincode,
      latitude, longitude, amenities, listedByAgentId,
    } = req.body;

    const property = await prisma.property.create({
      data: {
        title,
        description: description || null,
        price: parseFloat(price),
        type: type || 'RESIDENTIAL',
        subtype: subtype || 'APARTMENT',
        status: status || 'AVAILABLE',
        bedrooms: bedrooms ? parseInt(bedrooms) : null,
        bathrooms: bathrooms ? parseInt(bathrooms) : null,
        area: area ? parseFloat(area) : null,
        address,
        city: city || '',
        pincode: pincode || null,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        amenities: amenities ? (typeof amenities === 'string' ? JSON.parse(amenities) : amenities) : [],
        images: imageUrls,
        listedByAgentId: listedByAgentId || null,
      },
      include: {
        listedByAgent: { select: { id: true, name: true } },
      },
    });

    res.status(201).json(property);
  } catch (error) {
    next(error);
  }
};

// PUT /api/properties/:id
export const updateProperty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const data: any = { ...req.body };

    // Parse numeric fields if they come as strings
    if (data.price) data.price = parseFloat(data.price);
    if (data.bedrooms) data.bedrooms = parseInt(data.bedrooms);
    if (data.bathrooms) data.bathrooms = parseInt(data.bathrooms);
    if (data.area) data.area = parseFloat(data.area);
    if (data.latitude) data.latitude = parseFloat(data.latitude);
    if (data.longitude) data.longitude = parseFloat(data.longitude);
    if (data.amenities && typeof data.amenities === 'string') {
      data.amenities = JSON.parse(data.amenities);
    }

    const property = await prisma.property.update({
      where: { id },
      data,
      include: { listedByAgent: { select: { id: true, name: true } } },
    });

    res.json(property);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/properties/:id
export const deleteProperty = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    await prisma.property.delete({ where: { id } });
    res.json({ message: 'Property removed' });
  } catch (error) {
    next(error);
  }
};

// GET /api/properties/stats
export const getPropertyStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const total = await prisma.property.count();
    const available = await prisma.property.count({ where: { status: 'AVAILABLE' } });
    const sold = await prisma.property.count({ where: { status: 'SOLD' } });
    const rented = await prisma.property.count({ where: { status: 'RENTED' } });

    const avgPrice = await prisma.property.aggregate({ _avg: { price: true } });

    const byType = await prisma.property.groupBy({
      by: ['type'],
      _count: { type: true },
    });

    const typeCounts = byType.reduce((acc: any, curr: any) => {
      acc[curr.type] = curr._count.type;
      return acc;
    }, {});

    res.json({ total, available, sold, rented, avgPrice: avgPrice._avg.price || 0, typeCounts });
  } catch (error) {
    next(error);
  }
};
