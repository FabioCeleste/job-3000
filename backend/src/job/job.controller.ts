import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiBadRequestResponse,
  ApiBody,
} from '@nestjs/swagger';
import { JobService } from './job.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobStageDto, JobStage } from './dto/update-job-stage.dto';

@ApiTags('Jobs')
@Controller('jobs')
export class JobController {
  constructor(private readonly jobService: JobService) {}

  @Post()
  @ApiOperation({ summary: 'Create job' })
  @ApiCreatedResponse({ description: 'Job created successfully' })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  async create(@Body() createJobDto: CreateJobDto) {
    return this.jobService.create(createJobDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all jobs' })
  @ApiQuery({
    name: 'stage',
    required: false,
    enum: JobStage,
    description: 'Filter by stage (DRAFT, SENT, INTERVIEW_SCHEDULED, APPROVED)',
  })
  @ApiQuery({
    name: 'type',
    required: false,
    enum: ['EMAIL', 'LINK', 'PHONE'],
    description: 'Filter by type (EMAIL, LINK, PHONE)',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ['APPROVED', 'REJECTED'],
    description: 'Filter by post status (APPROVED, REJECTED)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    example: 10,
    description: 'Number of items per page',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    example: 1,
    description: 'Page number (starts at 1)',
  })
  @ApiOkResponse({ description: 'List of jobs with pagination' })
  async findAll(
    @Query('stage') stage,
    @Query('type') type,
    @Query('status') status,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
  ) {
    const filters = { stage, type, status };

    const pagination = {
      limit: limit ? parseInt(limit) : 10,
      page: page ? parseInt(page) : 1,
    };

    let result: any = await this.jobService.findAll(
      filters,
      pagination.limit,
      pagination.page - 1,
    );

    if (stage && pagination.limit) {
      result = await this.jobService.getJobsByStage(
        stage as JobStage,
        pagination.limit,
        pagination.page - 1,
      );
    }

    return result;
  }

  @Get('by-post/:postId')
  @ApiOperation({ summary: 'Get jobs by post ID' })
  @ApiParam({ name: 'postId', description: 'Post ID' })
  @ApiOkResponse({ description: 'List of jobs for the post' })
  @ApiNotFoundResponse({ description: 'Post not found or no jobs available' })
  async getByPostId(@Param('postId') postId: string) {
    return this.jobService.getJobsByPostId(parseInt(postId));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get job by ID' })
  @ApiParam({ name: 'id', description: 'Job ID' })
  @ApiOkResponse({ description: 'Job details' })
  @ApiNotFoundResponse({ description: 'Job not found' })
  async findOne(@Param('id') id: string) {
    return this.jobService.findOne(parseInt(id));
  }

  @Put(':id/stage')
  @ApiOperation({ summary: 'Update job stage (workflow)' })
  @ApiParam({ name: 'id', description: 'Job ID' })
  @ApiBody({ type: UpdateJobStageDto })
  @ApiOkResponse({ description: 'Job stage updated' })
  @ApiNotFoundResponse({ description: 'Job not found' })
  @ApiBadRequestResponse({ description: 'Invalid stage value' })
  async updateStage(@Param('id') id: string, @Body() dto: UpdateJobStageDto) {
    return this.jobService.updateStage(parseInt(id), dto.stage as JobStage);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update job (email, link, phone)' })
  @ApiParam({ name: 'id', description: 'Job ID' })
  @ApiBody({ type: CreateJobDto })
  @ApiOkResponse({ description: 'Job updated' })
  @ApiNotFoundResponse({ description: 'Job not found' })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  async update(@Param('id') id: string, @Body() createJobDto: CreateJobDto) {
    return this.jobService.update(parseInt(id), createJobDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete job' })
  @ApiParam({ name: 'id', description: 'Job ID to delete' })
  @ApiOkResponse({ description: 'Job deleted successfully' })
  @ApiNotFoundResponse({ description: 'Job not found' })
  async remove(@Param('id') id: string) {
    await this.jobService.remove(parseInt(id));
    return { message: `Job with ID ${id} deleted` };
  }
}
