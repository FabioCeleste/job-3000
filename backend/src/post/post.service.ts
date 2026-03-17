import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostStatusDto } from './dto/update-post-status.dto';

@Injectable()
export class PostService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createPostDto: CreatePostDto) {
    const post = await this.prisma.post.create({
      data: {
        author: createPostDto.author,
        content: createPostDto.content,
        status: createPostDto.status || 'AWAITING_ANALYSIS',
        decisionReason: createPostDto.decisionReason,
        postId: createPostDto.postId,
        postUrl: createPostDto.postUrl,
      },
      include: {
        jobs: true,
      },
    });

    return post;
  }

  async findAll(where?: object) {
    const posts = await this.prisma.post.findMany({
      where,
      include: {
        jobs: true,
      },
    });

    return posts;
  }

  async findOne(id: number) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: {
        jobs: true,
      },
    });

    if (!post) {
      throw new NotFoundException(`Post com id ${id} não encontrado`);
    }

    return post;
  }

  async update(id: number, updatePostStatusDto: UpdatePostStatusDto) {
    const updatedPost = await this.prisma.post.update({
      where: { id },
      data: {
        status: updatePostStatusDto.status,
        decisionReason: updatePostStatusDto.decisionReason,
      },
      include: {
        jobs: true,
      },
    });

    if (!updatedPost) {
      throw new NotFoundException(`Post com id ${id} não encontrado`);
    }

    return updatedPost;
  }

  async remove(id: number) {
    await this.prisma.post.delete({
      where: { id },
    });

    return Promise.resolve();
  }

  async getByPostId(postId: string) {
    const post = await this.prisma.post.findUnique({
      where: { postId },
    });

    if (!post) {
      throw new NotFoundException(`Post com postId ${postId} não encontrado`);
    }

    return post;
  }

  async search(query: string) {
    const posts = await this.prisma.post.findMany({
      where: {
        content: {
          contains: query,
        },
      },
      include: {
        jobs: true,
      },
    });

    return posts;
  }

  countByStatus() {
    const statuses = ['AWAITING_ANALYSIS', 'APPROVED', 'REJECTED'];

    return Promise.all(
      statuses.map((status: any) =>
        this.prisma.post.count({
          where: { status },
        }),
      ),
    ).then((counts) => [
      { status: 'AWAITING_ANALYSIS', count: counts[0] },
      { status: 'APPROVED', count: counts[1] },
      { status: 'REJECTED', count: counts[2] },
    ]);
  }

  async getAuthorPosts(authorName: string) {
    return await this.prisma.post.findMany({
      where: { author: authorName },
      include: {
        jobs: true,
      },
    });
  }

  filterByStatus(posts: any[], status: string): any[] {
    return posts.filter((post) => post.status === status);
  }

  paginate(
    data: any[],
    pagination: { limit: number; page: number },
  ): {
    data: any[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  } {
    const { limit, page } = pagination;
    const total = data.length;
    const totalPages = Math.ceil(total / limit);
    const startIndex = page * limit;

    const paginatedData = data.slice(startIndex, startIndex + limit);

    return {
      data: paginatedData,
      page: page,
      limit: limit,
      total: total,
      totalPages: totalPages,
    };
  }
}
