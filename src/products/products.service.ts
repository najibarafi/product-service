import { Injectable, NotFoundException, ConflictException, UnauthorizedException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { QueryProductDto } from './dto/query-product.dto';
import { plainToInstance } from 'class-transformer';

export interface Product {
  id: number;
  name: string;
  slug: string;
  category: string;
  price: number;
  stock: number;
  description?: string;
  createdAt: Date;
}

@Injectable()
export class ProductsService {
  private products: Product[] = [
    {
      id: 1,
      name: 'Laptop Gaming',
      slug: 'laptop-gaming',
      category: 'electronics',
      price: 15000000,
      stock: 10,
      description: 'Laptop gaming performa tinggi',
      createdAt: new Date(),
    },
  ];
  private nextId = 2;

  async findAll(query: QueryProductDto): Promise<ProductResponseDto[]> {
    let result = [...this.products];

    if (query.category) {
      result = result.filter((p) => p.category.toLowerCase() === query.category.toLowerCase());
    }
    if (query.minPrice !== undefined && !Number.isNaN(query.minPrice)) {
      result = result.filter((p) => p.price >= query.minPrice);
    }
    if (query.maxPrice !== undefined && !Number.isNaN(query.maxPrice)) {
      result = result.filter((p) => p.price <= query.maxPrice);
    }

    return result.map((p) =>
      plainToInstance(ProductResponseDto, p, { excludeExtraneousValues: true }),
    );
  }

  async findOne(id: number): Promise<ProductResponseDto> {
    const product = this.products.find((p) => p.id === id);
    if (!product) {
      throw new NotFoundException(`Produk dengan ID ${id} tidak ditemukan`);
    }
    return plainToInstance(ProductResponseDto, product, { excludeExtraneousValues: true });
  }

  async create(createProductDto: CreateProductDto, userId?: string): Promise<ProductResponseDto> {
    if (userId) {
      await this.validateUser(userId);
    }

    const slugExists = this.products.find((p) => p.slug === createProductDto.slug);
    if (slugExists) {
      throw new ConflictException('Slug produk sudah digunakan');
    }

    const product: Product = {
      id: this.nextId++,
      ...createProductDto,
      createdAt: new Date(),
    };
    this.products.push(product);
    return plainToInstance(ProductResponseDto, product, { excludeExtraneousValues: true });
  }

  async update(id: number, updateProductDto: UpdateProductDto): Promise<ProductResponseDto> {
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new NotFoundException(`Produk dengan ID ${id} tidak ditemukan`);
    }

    if (updateProductDto.slug) {
      const slugTaken = this.products.find((p) => p.slug === updateProductDto.slug && p.id !== id);
      if (slugTaken) {
        throw new ConflictException('Slug produk sudah digunakan');
      }
    }

    this.products[index] = { ...this.products[index], ...updateProductDto };
    return plainToInstance(ProductResponseDto, this.products[index], {
      excludeExtraneousValues: true,
    });
  }

  async remove(id: number): Promise<void> {
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new NotFoundException(`Produk dengan ID ${id} tidak ditemukan`);
    }
    this.products.splice(index, 1);
  }

  private async validateUser(userId: string): Promise<void> {
    const baseUrl = process.env.USER_SERVICE_URL || 'http://localhost:3001';
    try {
      const res = await fetch(`${baseUrl}/users/${userId}`);
      if (res.status === 404) {
        throw new UnauthorizedException('User pembuat produk tidak valid');
      }
      if (!res.ok) {
        throw new UnauthorizedException('Gagal memvalidasi user ke User Service');
      }
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('User Service tidak dapat dihubungi');
    }
  }
}
