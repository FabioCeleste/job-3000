import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJobDto } from './dto/create-job.dto';
import { JobStage } from './dto/update-job-stage.dto';
import { Prisma } from 'generated/prisma/client';

@Injectable()
export class JobService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createJobDto: CreateJobDto) {
    const data: Prisma.JobUncheckedCreateInput = {
      postId: createJobDto.postId as number,
      type: createJobDto.type ?? 'LINK',
      email: createJobDto.email,
      link: createJobDto.link,
      number: createJobDto.number,
      stage: createJobDto.stage ?? JobStage.DRAFT,
    };

    return await this.prisma.job.create({
      data,
      include: { post: true },
    });
  }

  /**
   * Cria um registro JOB a partir de informações de contato extraídas por AI
   * @param postId - ID do post aprovado
   * @param type - Tipo de job (EMAIL, LINK, PHONE)
   * @param contactInfo - Dados de contato (email, link, phone)
   * @returns Job criado
   */
  async createJobFromContactInfo(
    postId: number,
    type: 'EMAIL' | 'LINK' | 'PHONE',
    contactInfo: { email?: string; link?: string; phone?: string },
  ): Promise<any> {
    const data: Prisma.JobUncheckedCreateInput = {
      postId,
      type,
      email: type === 'EMAIL' ? contactInfo.email : undefined,
      link: type === 'LINK' ? contactInfo.link : undefined,
      number: type === 'PHONE' ? contactInfo.phone : undefined,
      stage: JobStage.DRAFT,
    };

    return await this.prisma.job.create({
      data,
      include: { post: true },
    });
  }

  async findAll(where?: object, limit: number = 10, page: number = 0) {
    const skip = Math.max(0, page * limit);

    const [jobs] = await Promise.all([
      this.prisma.job.findMany({
        where,
        take: limit,
        skip,
        include: { post: true },
      }),
    ]);

    const total = (await this.prisma.job.count({ where })) as any;

    return {
      data: jobs,
      page: page + 1,
      limit,
      pageTotal: Math.ceil(total / limit),
      total,
    };
  }

  async findOne(id: number) {
    return (
      (await this.prisma.job.findUnique({
        where: { id },
        include: { post: true },
      })) || Promise.resolve()
    );
  }

  async update(id: number, createJobDto: CreateJobDto) {
    const existing = await this.prisma.job.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Job com id ${id} não encontrado`);
    }

    return this.prisma.job.update({
      where: { id },
      data: {
        type: createJobDto.type || 'LINK',
        email: createJobDto.email,
        link: createJobDto.link,
        number: createJobDto.number,
        stage: createJobDto.stage,
      },
      include: { post: true },
    });
  }

  async remove(id: number) {
    return (
      (await this.prisma.job.delete({ where: { id } })) || Promise.resolve()
    );
  }

  async updateStage(id: number, stage: JobStage) {
    const existing = await this.prisma.job.findUnique({ where: { id } });

    if (!existing) {
      throw new NotFoundException(`Job com id ${id} não encontrado`);
    }

    return this.prisma.job.update({
      where: { id },
      data: { stage },
      include: { post: true },
    });
  }

  async getJobsByPostId(postId: number) {
    const jobs = await this.prisma.job.findMany({
      where: { postId },
      include: { post: true },
    });

    if (!jobs.length) {
      throw new NotFoundException(
        `Nenhum job encontrado para postId ${postId}`,
      );
    }

    return jobs;
  }

  async getJobsByStage(stage: JobStage, limit: number = 10, page: number = 0) {
    const skip = Math.max(0, page * limit);

    const [jobs] = await Promise.all([
      this.prisma.job.findMany({
        where: { stage },
        take: limit,
        skip,
        include: { post: true },
      }),
    ]);

    const total = (await this.prisma.job.count({ where: { stage } })) as any;

    const totalPages = Math.ceil(total / limit);

    return {
      data: jobs,
      page,
      limit,
      total,
      totalPages,
    };
  }
}
